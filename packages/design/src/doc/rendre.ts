// Le rendu d'un document Éditorial (ADR 0010, 0014) : un HTML autonome en entrée ; en sortie, le
// HTML livré (feuille du paquet injectée, polices embarquées), son PDF, le nombre de pages et le
// résultat des treize vérifications Floor.
//
// `rendreEnMemoire` fait le rendu sans rien écrire hors de son propre dossier temporaire, retiré à
// la fin : l'export serveur (`index.ts`, #80) s'en sert tel quel. `rendre`, celui de la commande,
// lit la source et écrit le livrable : il n'est pas écrit tant qu'une vérification échoue, le
// précédent est conservé (récit 40), et un aperçu marqué « refusé » s'écrit dans `apercu-refuse/`,
// pour voir ce qui ne va pas (#39). La source n'est modifiée que par `corriger`.
//
// Deux passages dans Chrome, piloté par Playwright :
// 1. le document, polices servies par le routage, donne son titre, son format et les polices qu'il
//    emploie (à l'écran comme à l'impression) : seules celles-là sont embarquées dans le HTML livré ;
// 2. le HTML livré, sans aucun accès au réseau, est vérifié à l'écran puis en média `print`, puis
//    imprimé dans un fichier temporaire que poppler vérifie avant qu'il remplace le livrable.
import { randomUUID } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Browser, CDPSession, Page } from 'playwright-core'
import {
  type Composants,
  ETATS,
  lireLesComposants,
  lireLesIllustrations,
  lireLesLogos,
  PERSONNES_AU_PLUS,
  poserLesClaviers,
  poserLesIllustrations,
  poserLesLogos,
  poserLesMotifs,
  poserLesPersonnes,
  VARIANTES,
} from './composants.ts'
import { corrigerLesEspaces, DUREE, JALON, MILLIERS, UNITE } from './corriger.ts'
import { feuille, injecter, POLICE_DU_PIED } from './feuille.ts'
import { MOTS_INTERDITS } from './mots-interdits.ts'
import { lancerNavigateur, NavigateurIntrouvable } from './navigateur.ts'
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

// La feuille, les Composants, les polices et les logos se lisent à côté du code : `src/doc` et
// `dist/doc` sont à la même profondeur. Un serveur empaqueté (Next `standalone`) doit donc garder
// le paquet hors de son bundle et copier ces fichiers (README).
const PAQUET = join(import.meta.dirname, '..', '..')
const POLICES = join(PAQUET, 'polices')
/** L'origine fictive sous laquelle le document est servi : toute autre requête est refusée. */
const ORIGINE = 'https://katalyx-doc.invalid'
const DOCUMENT = `${ORIGINE}/document.html`
const DELAI_MS = 60_000
/** Le plafond de mots d'un titre de diapositive (vérification 13, #89). */
const MOTS_PAR_TITRE_DE_DIAPOSITIVE = 12
/** Le plafond de mots d'une diapositive (`diapo-dense`) : projetée, ou lue seule en PDF (#132). */
const MOTS_PAR_DIAPOSITIVE = { projection: 50, lecture: 150 }
type Densite = keyof typeof MOTS_PAR_DIAPOSITIVE
/** Les autres seuils des avertissements d'une présentation (#97, #125). */
const SEUILS_DES_AVERTISSEMENTS = {
  memeModeleALaSuite: 3,
  diapositivesParTableau: 3,
}

export interface Options {
  /** Le dossier du livrable ; par défaut `livrable/`, à côté de la source. */
  sortie?: string
  /** Pose d'abord dans la source les espaces insécables qui manquent. */
  corriger?: boolean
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
  /** Le rendu refusé, marqué comme tel, à regarder et jamais à livrer. */
  apercu?: { html: string; pdf: string }
  /** Les espaces insécables posées dans la source par `corriger`. */
  corrections?: number
  /** Les avertissements Reflex (densité et rythme des diapositives, #97) : ils ne bloquent rien. */
  avertissements: Faute[]
}

const echec = (erreur: string) => ({
  ok: false as const,
  erreur,
  verifications: bilan(new Map()),
  avertissements: [],
})

const VIEWPORTS: Record<Format, { width: number; height: number }> = {
  a4: { width: 794, height: 1123 },
  presentation: { width: 1280, height: 720 },
}

async function lancerChrome(): Promise<Browser | string> {
  try {
    return await lancerNavigateur()
  } catch (e) {
    if (e instanceof NavigateurIntrouvable) return e.message
    throw e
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
    densite: document.documentElement.getAttribute('data-k-densite'),
    /** L'élément qui porte une densité ailleurs que sur <html>, où elle n'aurait aucun effet. */
    densiteHorsRacine: document.querySelector(':not(:root)[data-k-densite]')?.localName,
    // Les diapositives que le compteur de la feuille numérote : enfants de <body>, affichées.
    diapositives: [...document.querySelectorAll('body > .k-page')].filter(
      (p) => getComputedStyle(p).display !== 'none',
    ).length,
  }))
  await page.close()
  return { ...lu, employees }
}

/** Les vérifications dans la page et les polices employées, dans le média courant. */
async function jugerLeMedia(page: Page, cdp: CDPSession, densite: Densite) {
  await attendreLesPolices(page)
  const dansLaPage = await page.evaluate(verifierLaPage, {
    familles: FAMILLES,
    couverture: lireCouverture(POLICES),
    mots: MOTS_INTERDITS,
    nombres: [MILLIERS, UNITE, DUREE],
    jalon: JALON,
    motsParTitre: MOTS_PAR_TITRE_DE_DIAPOSITIVE,
    seuils: { ...SEUILS_DES_AVERTISSEMENTS, motsParDiapositive: MOTS_PAR_DIAPOSITIVE[densite] },
  })
  const employees = await policesEmployees(
    cdp,
    new Set(dansLaPage.cheminsDesGlyphesAbsents),
    famillesEmployables(POLICES),
  )
  return { dansLaPage, employees }
}

/** Les aperçus refusés ont leur dossier : aucun nom de livrable ne peut tomber sur l'un d'eux. */
const DOSSIER_DES_APERCUS = 'apercu-refuse'

/** Le bandeau d'un aperçu refusé, répété sur chaque page du PDF (`position: fixed`). */
const BANDEAU = `<div data-k-apercu-refuse style="position: fixed; z-index: 2147483647; top: 0; left: 0; right: 0; padding: 4px 8px; background: var(--k-erreur); color: var(--k-fond); font: 700 12px/1.4 var(--k-police-texte); text-align: center">Aperçu refusé par katalyx-doc, à ne pas diffuser</div>`

const OPTIONS_DU_PDF = {
  preferCSSPageSize: true,
  printBackground: true,
  tagged: true,
  outline: true,
  displayHeaderFooter: false,
} as const

/** Le rendu fait en mémoire : rien n'est écrit hors du dossier temporaire du rendu. */
export type RenduEnMemoire =
  | {
      ok: true
      verifications: Verification[]
      avertissements: Faute[]
      pages: number
      html: string
      pdf: Uint8Array
    }
  | {
      ok: false
      erreur?: string
      verifications: Verification[]
      avertissements: Faute[]
      pages?: number
      /** Le rendu refusé, marqué comme tel, quand il a été demandé. */
      apercu?: { html: string; pdf: Uint8Array }
    }

/**
 * Rend un HTML autonome, avec les treize vérifications. Le PDF passe par un dossier temporaire
 * propre à l'appel (poppler lit un fichier), retiré à la fin : deux rendus simultanés ne se
 * croisent pas. `nom` nomme ce fichier ; `apercu` demande, en cas de refus, le rendu marqué.
 */
export async function rendreEnMemoire(
  texte: string,
  { nom, apercu: avecApercu = false }: { nom: string; apercu?: boolean },
): Promise<RenduEnMemoire> {
  const manque = outilsManquants()
  if (manque) return echec(manque)

  const editorial = readFileSync(join(PAQUET, 'editorial.css'), 'utf8')
  if (injecter(texte, '') === undefined)
    return echec('le document n’a pas de <head> : katalyx-doc y injecte la feuille du paquet')
  const composants = lireLesComposants(PAQUET)
  const logos = lireLesLogos(PAQUET)
  const logo = (fichier: string) => logos.get(fichier.replace(/\.svg$/, ''))
  const avecLogos = poserLesLogos(texte, logos)
  if (avecLogos.inconnus.length > 0)
    return echec(
      `logo inconnu : data-k-logo="${avecLogos.inconnus[0]}" (les logos du paquet sont ${[...logos.keys()].join(', ')})`,
    )
  const illustrations = lireLesIllustrations(PAQUET)
  const avecIllustrations = poserLesIllustrations(avecLogos.html, illustrations)
  if (avecIllustrations.inconnus.length > 0)
    return echec(
      `illustration inconnue : data-k-illustration="${avecIllustrations.inconnus[0]}" (les illustrations du paquet sont ${[...illustrations.keys()].join(', ')})`,
    )
  const avecPersonnes = poserLesPersonnes(avecIllustrations.html)
  if (avecPersonnes.inconnus.length > 0)
    return echec(
      `data-k-personnes="${avecPersonnes.inconnus[0]}" refusé : un nombre entier de 1 à ${PERSONNES_AU_PLUS}, posé sur un niveau du Schéma en deux flux (k-schema__niveau)`,
    )
  const avecMotifs = poserLesMotifs(avecPersonnes.html)
  if (avecMotifs.inconnus.length > 0)
    return echec(
      `motif inconnu : data-k-motif="${avecMotifs.inconnus[0]}" (les variantes du Motif sont ${VARIANTES.join(', ')})`,
    )
  const { html, inconnus } = poserLesClaviers(avecMotifs.html)
  if (inconnus.length > 0)
    return echec(
      `clavier inconnu : data-k-clavier="${inconnus[0]}" (les états du Clavier sont ${ETATS.join(', ')})`,
    )

  const navigateur = await lancerChrome()
  if (typeof navigateur === 'string') return echec(navigateur)
  let temporaire: string | undefined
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

    // La densité vaut pour toute une présentation, jamais diapositive par diapositive (ADR 0019).
    if (lu.densiteHorsRacine !== undefined)
      return echec(
        `data-k-densite sur <${lu.densiteHorsRacine}> : la densité vaut pour toute la présentation et se pose sur <html> (ADR 0019)`,
      )
    if (lu.densite !== null && lu.densite !== 'lecture')
      return echec(
        `data-k-densite="${lu.densite}" inconnu : la seule densité est lecture ; sans l’attribut, la présentation garde les tailles de la projection`,
      )
    if (lu.densite !== null && format !== 'presentation')
      return echec(
        `data-k-densite dans un document ${format} : la densité lecture est réservée aux présentations (data-k-format="presentation", ADR 0019)`,
      )
    const densite: Densite = lu.densite ?? 'projection'

    // Les illustrations, le Motif et le Clavier sont réservés aux présentations (ADR 0019, 0020).
    if (format !== 'presentation') {
      const marqueur = /<[a-z][^>]*\sdata-k-(illustration|motif|clavier)\b/i.exec(texte)?.[1]
      if (marqueur)
        return echec(
          `data-k-${marqueur} dans un document ${format} : les illustrations, le Motif et le Clavier sont réservés aux présentations (data-k-format="presentation", ADR 0019, 0020)`,
        )
    }

    // Le HTML livré : seules les polices employées, et celle du pied, sont embarquées.
    const dataUri = (f: string) =>
      `data:font/ttf;base64,${readFileSync(join(POLICES, f)).toString('base64')}`
    const css = feuille({
      editorial,
      format,
      titre: lu.titre,
      diapositives: lu.diapositives,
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
    const ecran = await jugerLeMedia(page, cdp, densite)
    await page.emulateMedia({ media: 'print' })
    const impression = await jugerLeMedia(page, cdp, densite)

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

    /** Le rendu refusé : le même document et son bandeau. */
    const leRenduRefuse = async () => {
      if (!avecApercu) return undefined
      await page.evaluate((bandeau) => {
        document.body.insertAdjacentHTML('beforeend', bandeau)
      }, BANDEAU)
      const pdf = new Uint8Array(await page.pdf(OPTIONS_DU_PDF))
      const fin = livre.toLowerCase().lastIndexOf('</body>')
      return {
        html: fin < 0 ? livre + BANDEAU : livre.slice(0, fin) + BANDEAU + livre.slice(fin),
        pdf,
      }
    }
    const { avertissements } = impression.dansLaPage
    if ([...fautes.values()].some((f) => f.length > 0))
      return {
        ok: false,
        verifications: bilan(fautes),
        avertissements,
        apercu: await leRenduRefuse(),
      }

    // L'impression, dans le dossier temporaire du rendu, puis la vérification du PDF.
    temporaire = mkdtempSync(join(tmpdir(), 'katalyx-doc-'))
    const fichier = join(temporaire, `${nom.replace(/[^\p{L}\p{N}._-]+/gu, '-') || 'document'}.pdf`)
    await page.pdf({ path: fichier, ...OPTIONS_DU_PDF })
    fautes.set(7, verifierLesPolicesDuPdf(fichier, nomsDesInstances(POLICES)))
    const { pages, fautes: format8 } = verifierLeFormat(fichier, format)
    fautes.set(8, format8)
    const verifications = bilan(fautes)
    if (verifications.some((v) => v.etat === 'echec'))
      return { ok: false, verifications, avertissements, pages, apercu: await leRenduRefuse() }
    return {
      ok: true,
      verifications,
      avertissements,
      pages,
      html: livre,
      pdf: new Uint8Array(readFileSync(fichier)),
    }
  } finally {
    if (temporaire) rmSync(temporaire, { recursive: true, force: true })
    await navigateur.close()
  }
}

/** Retire l'aperçu d'un refus passé, reconnu à son bandeau, et le dossier s'il ne reste rien. */
function retirerLApercu(apercu: { html: string; pdf: string }) {
  if (!existsSync(apercu.html)) return
  if (!readFileSync(apercu.html, 'utf8').includes('data-k-apercu-refuse')) return
  for (const f of [apercu.html, apercu.pdf]) rmSync(f, { force: true })
  const dossier = dirname(apercu.html)
  if (readdirSync(dossier).length === 0) rmdirSync(dossier)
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
  const apercu = {
    html: join(sortie, DOSSIER_DES_APERCUS, `${nom}.html`),
    pdf: join(sortie, DOSSIER_DES_APERCUS, `${nom}.pdf`),
  }
  if (cibleHtml === chemin)
    return echec(
      `le HTML livré remplacerait la source ${source} : choisissez un autre dossier de sortie`,
    )

  if (apercu.html === chemin)
    return echec(
      `l’aperçu d’un refus remplacerait la source ${source} : choisissez un autre dossier de sortie`,
    )

  const manque = outilsManquants()
  if (manque) return echec(manque)

  let texte = readFileSync(chemin, 'utf8')
  let corrections: number | undefined
  if (options.corriger) {
    const corrige = corrigerLesEspaces(texte)
    corrections = corrige.nombre
    texte = corrige.html
    if (corrections > 0) writeFileSync(chemin, texte)
  }

  const rendu = await rendreEnMemoire(texte, { nom, apercu: true })
  const { avertissements } = rendu
  if (!rendu.ok) {
    if (rendu.erreur !== undefined) return { ...echec(rendu.erreur), corrections }
    if (!rendu.apercu)
      return { ok: false, verifications: rendu.verifications, avertissements, corrections }
    mkdirSync(dirname(apercu.html), { recursive: true })
    writeFileSync(apercu.pdf, rendu.apercu.pdf)
    writeFileSync(apercu.html, rendu.apercu.html)
    return {
      ok: false,
      verifications: rendu.verifications,
      avertissements,
      ...(rendu.pages === undefined ? {} : { pages: rendu.pages }),
      apercu,
      corrections,
    }
  }

  // Le livrable remplace le précédent d'un coup : écrit à côté sous un nom unique, puis renommé.
  mkdirSync(sortie, { recursive: true })
  const suffixe = `${process.pid}.${randomUUID()}.tmp`
  const pdfTemporaire = join(sortie, `.${nom}.pdf.${suffixe}`)
  const htmlTemporaire = join(sortie, `.${nom}.html.${suffixe}`)
  try {
    writeFileSync(pdfTemporaire, rendu.pdf)
    writeFileSync(htmlTemporaire, rendu.html)
    renameSync(pdfTemporaire, ciblePdf)
    renameSync(htmlTemporaire, cibleHtml)
  } finally {
    for (const t of [pdfTemporaire, htmlTemporaire]) rmSync(t, { force: true })
  }
  // L'aperçu d'un refus précédent n'a plus lieu d'être.
  retirerLApercu(apercu)
  return {
    ok: true,
    verifications: rendu.verifications,
    avertissements,
    pages: rendu.pages,
    html: cibleHtml,
    pdf: ciblePdf,
    corrections,
  }
}
