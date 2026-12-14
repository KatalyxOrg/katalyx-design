// Le rendu d'un document Éditorial (ADR 0010, 0014) : un HTML autonome en entrée ; en sortie, le
// HTML livré (feuille du paquet injectée, polices embarquées), son PDF, le nombre de pages et le
// résultat des douze vérifications Floor. Rien n'est écrit tant qu'une vérification échoue : le
// livrable précédent est conservé (récit 40), et la source n'est jamais modifiée.
//
// Deux passages dans Chrome, piloté par Playwright :
// 1. le document, polices servies par le routage, donne son titre, son format et les polices qu'il
//    emploie (à l'écran comme à l'impression) : seules celles-là sont embarquées dans le HTML livré ;
// 2. le HTML livré, sans aucun accès au réseau, est vérifié à l'écran puis en média `print`, puis
//    imprimé dans un fichier temporaire que poppler vérifie avant qu'il remplace le livrable.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type Browser, type CDPSession, chromium, type Page } from 'playwright-core'
import { type Composants, lireLesComposants, lireLesLogos, poserLesLogos } from './composants.ts'
import { feuille, injecter, POLICE_DU_PIED } from './feuille.ts'
import { MOTS_INTERDITS } from './mots-interdits.ts'
import { verifierLaPage } from './page.ts'
import {
  type Format,
  outilsManquants,
  TAILLES,
  verifierLeFormat,
  verifierLesPolicesDuPdf,
} from './pdf.ts'
import {
  FAMILLES,
  famillesEmployables,
  lireCouverture,
  nomsDesInstances,
  policesEmployees,
} from './polices.ts'
import { bilan, type Faute, type Verification } from './verifications.ts'

const PAQUET = join(import.meta.dirname, '..', '..')
const POLICES = join(PAQUET, 'polices')
/** L'origine fictive sous laquelle le document est servi : toute autre requête est refusée. */
const ORIGINE = 'https://katalyx-doc.invalid'
const DOCUMENT = `${ORIGINE}/document.html`
const DELAI_MS = 60_000

export interface Options {
  /** Le dossier du livrable ; par défaut `livrable/`, à côté de la source. */
  sortie?: string
}

export interface Rendu {
  /** Vrai si le HTML et le PDF ont été écrits. */
  ok: boolean
  /** Une entrée hors contrat ou un outil manquant : aucune vérification n'a pu se faire. */
  erreur?: string
  verifications: Verification[]
  pages?: number
  html?: string
  pdf?: string
}

const echec = (erreur: string): Rendu => ({ ok: false, erreur, verifications: bilan(new Map()) })

const VIEWPORTS: Record<Format, { width: number; height: number }> = {
  a4: { width: 794, height: 1123 },
  presentation: { width: 1280, height: 720 },
}

async function lancerChrome(): Promise<Browser | string> {
  try {
    return await chromium.launch()
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    if (!/Executable doesn't exist/i.test(message)) throw e
    const { version } = JSON.parse(
      readFileSync(fileURLToPath(import.meta.resolve('playwright-core/package.json')), 'utf8'),
    ) as { version: string }
    return `le Chromium de Playwright est introuvable : katalyx-doc imprime avec la version épinglée par le paquet. Installez-le : \`npx playwright-core@${version} install chromium-headless-shell\`.`
  }
}

/** Attend les polices, y compris celles que le passage en média `print` vient de demander. */
async function attendreLesPolices(page: Page) {
  await page.evaluate(async () => {
    document.body?.getBoundingClientRect()
    await document.fonts.ready
  })
}

/** Premier passage : titre, format et polices employées par le document. */
async function lireLeDocument(
  navigateur: Browser,
  html: string,
  editorial: string,
  { css: composants, js }: Composants,
  logo: (fichier: string) => string | undefined,
) {
  const page = await navigateur.newPage()
  page.setDefaultTimeout(DELAI_MS)
  const employees = new Set<string>()
  const css = feuille({
    editorial,
    format: 'a4',
    police: (f) => `${ORIGINE}/polices/${f}`,
    composants,
    logo,
  })
  const servi = injecter(html, css, js) ?? html
  await page.route('**/*', async (route) => {
    const url = route.request().url()
    if (url === DOCUMENT)
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: servi })
    const fichier = url.startsWith(`${ORIGINE}/polices/`) ? basename(url) : undefined
    if (fichier && existsSync(join(POLICES, fichier))) {
      employees.add(fichier)
      return route.fulfill({ contentType: 'font/ttf', body: readFileSync(join(POLICES, fichier)) })
    }
    return route.abort('blockedbyclient')
  })
  await page.goto(DOCUMENT, { waitUntil: 'load' })
  await attendreLesPolices(page)
  await page.emulateMedia({ media: 'print' })
  await attendreLesPolices(page)
  const lu = await page.evaluate(() => ({
    titre: document.title.trim(),
    format: document.documentElement.getAttribute('data-k-format'),
  }))
  await page.close()
  return { ...lu, employees }
}

/** Les vérifications dans la page et les polices employées, dans le média courant. */
async function jugerLeMedia(page: Page, cdp: CDPSession) {
  await attendreLesPolices(page)
  const dansLaPage = await page.evaluate(verifierLaPage, {
    familles: FAMILLES,
    couverture: lireCouverture(POLICES),
    mots: MOTS_INTERDITS,
  })
  const employees = await policesEmployees(
    cdp,
    new Set(dansLaPage.cheminsDesGlyphesAbsents),
    famillesEmployables(POLICES),
  )
  return { dansLaPage, employees }
}

const sansDoublon = (fautes: Faute[]) => [
  ...new Map(fautes.map((f) => [`${f.regle}\0${f.message}`, f])).values(),
]

export async function rendre(source: string, options: Options = {}): Promise<Rendu> {
  const chemin = resolve(source)
  if (!existsSync(chemin)) return echec(`le fichier ${source} n'existe pas`)
  const nom = basename(chemin, extname(chemin))
  const sortie = resolve(options.sortie ?? join(dirname(chemin), 'livrable'))
  const cibleHtml = join(sortie, `${nom}.html`)
  const ciblePdf = join(sortie, `${nom}.pdf`)
  if (cibleHtml === chemin)
    return echec(
      `le HTML livré remplacerait la source ${source} : choisissez un autre dossier de sortie`,
    )

  const manque = outilsManquants()
  if (manque) return echec(manque)

  const texte = readFileSync(chemin, 'utf8')
  const editorial = readFileSync(join(PAQUET, 'editorial.css'), 'utf8')
  if (injecter(texte, '') === undefined)
    return echec('le document n’a pas de <head> : katalyx-doc y injecte la feuille du paquet')
  const composants = lireLesComposants(PAQUET)
  const logos = lireLesLogos(PAQUET)
  const logo = (fichier: string) => logos.get(fichier.replace(/\.svg$/, ''))
  const { html, inconnus } = poserLesLogos(texte, logos)
  if (inconnus.length > 0)
    return echec(
      `logo inconnu : data-k-logo="${inconnus[0]}" (les logos du paquet sont ${[...logos.keys()].join(', ')})`,
    )

  const navigateur = await lancerChrome()
  if (typeof navigateur === 'string') return echec(navigateur)
  const temporaires: string[] = []
  try {
    const lu = await lireLeDocument(navigateur, html, editorial, composants, logo)
    if (lu.titre === '')
      return echec(
        'le document n’a pas de <title> : il donne le pied « titre · n / N » et le titre du PDF',
      )
    const format = (lu.format ?? 'a4') as Format
    if (!(format in TAILLES))
      return echec(
        `data-k-format="${lu.format}" inconnu : les formats sont ${Object.keys(TAILLES).join(' et ')}`,
      )

    // Le HTML livré : seules les polices employées, et celle du pied, sont embarquées.
    const dataUri = (f: string) =>
      `data:font/ttf;base64,${readFileSync(join(POLICES, f)).toString('base64')}`
    const css = feuille({
      editorial,
      format,
      titre: lu.titre,
      police: (f) => (lu.employees.has(f) || f === POLICE_DU_PIED ? dataUri(f) : null),
      composants: composants.css,
      logo,
    })
    const livre = injecter(html, css, composants.js) as string

    // Second passage : les vérifications dans la page, à l'écran puis en média `print`, sans réseau.
    const page = await navigateur.newPage({ viewport: VIEWPORTS[format] })
    page.setDefaultTimeout(DELAI_MS)
    const requetes: string[] = []
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url === DOCUMENT)
        return route.fulfill({ contentType: 'text/html; charset=utf-8', body: livre })
      requetes.push(url)
      return route.abort('blockedbyclient')
    })
    // Le HTML livré se lit à l'écran comme à l'impression : le document est jugé dans les deux
    // médias. Les requêtes s'accumulent ; les polices employées dans l'un ou l'autre comptent.
    await page.goto(DOCUMENT, { waitUntil: 'load' })
    await page.evaluate(async () => {
      const images = [...document.images]
      for (const image of images) image.loading = 'eager'
      await Promise.all(images.map((i) => i.decode().catch(() => undefined)))
      // La police du pied, que le texte n'emploie peut-être pas ; une source illisible relève de la 1.
      await document.fonts.load('400 8pt "Schibsted Grotesk"').catch(() => undefined)
    })
    const cdp = await page.context().newCDPSession(page)
    const ecran = await jugerLeMedia(page, cdp)
    await page.emulateMedia({ media: 'print' })
    const impression = await jugerLeMedia(page, cdp)

    const fautes = new Map<number, Faute[]>(
      Object.entries(impression.dansLaPage.fautes).map(([n, f]) => [Number(n), f]),
    )
    fautes.set(
      1,
      sansDoublon([
        ...(impression.dansLaPage.fautes[1] ?? []),
        ...impression.employees,
        ...(ecran.dansLaPage.fautes[1] ?? []),
        ...ecran.employees,
      ]),
    )
    fautes.set(
      5,
      [...new Set(requetes)].map((url) => ({
        regle: 'document-non-autonome',
        message: `${
          url.startsWith(`${ORIGINE}/`)
            ? `ressource relative « ${decodeURI(url.slice(ORIGINE.length + 1))} »`
            : `requête vers ${url}`
        } : le document doit tout contenir (image en data URI, SVG en ligne, aucune police ni feuille externe)`,
      })),
    )
    if ([...fautes.values()].some((f) => f.length > 0))
      return { ok: false, verifications: bilan(fautes) }

    // L'impression, dans un fichier temporaire du dossier de sortie, puis la vérification du PDF.
    mkdirSync(sortie, { recursive: true })
    const pdfTemporaire = join(sortie, `.${nom}.pdf.${process.pid}.tmp`)
    const htmlTemporaire = join(sortie, `.${nom}.html.${process.pid}.tmp`)
    temporaires.push(pdfTemporaire, htmlTemporaire)
    await page.pdf({
      path: pdfTemporaire,
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
      displayHeaderFooter: false,
    })
    fautes.set(7, verifierLesPolicesDuPdf(pdfTemporaire, nomsDesInstances(POLICES)))
    const { pages, fautes: format8 } = verifierLeFormat(pdfTemporaire, format)
    fautes.set(8, format8)
    const verifications = bilan(fautes)
    if (verifications.some((v) => v.etat === 'echec')) return { ok: false, verifications, pages }

    writeFileSync(htmlTemporaire, livre)
    renameSync(pdfTemporaire, ciblePdf)
    renameSync(htmlTemporaire, cibleHtml)
    return { ok: true, verifications, pages, html: cibleHtml, pdf: ciblePdf }
  } finally {
    for (const t of temporaires) rmSync(t, { force: true })
    await navigateur.close()
  }
}
