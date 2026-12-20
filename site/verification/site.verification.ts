// Le site construit (seam 3 de la spec #117, récit 60) : ce qu'une personne trouve en l'ouvrant.
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, posix, relative } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { lireDoc } from '../../coherence/doc.ts'
import { inventaire } from '../lib/fiche.ts'
import { fichierDe, SORTIE } from './serveur.ts'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

/**
 * Les pages types : l'Accueil, les pages écrites à la main, et une Fondation, un Composant et un
 * Modèle de chaque partie.
 */
const PAGES_TYPES = [
  '/',
  '/bien-demarrer/',
  '/bien-demarrer/ecran-de-saas/',
  '/principes/',
  '/contribuer/',
  '/contribuer/niveaux/',
  '/nouveautes/',
  '/socle/',
  '/glossaire/',
  '/socle/couleur/',
  '/editorial/aplat/',
  '/editorial/premiere-page/',
  '/produit/bouton/',
  '/produit/enveloppe/',
]

async function violationsAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const resultat = await axe.run(document)
    return resultat.violations.flatMap((v) =>
      v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${n.failureSummary ?? v.help}`),
    )
  })
}

test.describe('chaque Fiche a sa page', () => {
  const entrees = inventaire(lireDoc(join(SORTIE, '../..')))

  test('une page par Fiche de l’inventaire, à son nom ; aucune pour un élément à venir', () => {
    const fiches = entrees.filter((e) => e.adresse)
    expect(fiches.length).toBeGreaterThan(60)
    for (const e of fiches) {
      const fichier = fichierDe(e.adresse ?? '')
      expect(fichier, `${e.adresse} n’a pas de page`).toBeDefined()
      const html = readFileSync(fichier ?? '', 'utf8')
        .replace(/&#x27;/g, "'")
        .replace(/&amp;/g, '&')
      expect(html, e.adresse).toContain(`>${e.nom}</h1>`)
    }
    for (const e of entrees.filter((e) => !e.adresse))
      expect(fichierDe(`/${e.partie}/${e.slug}/`), `${e.nom} est à venir`).toBeUndefined()
  })

  test('la page d’une Fiche porte l’arbre, « Sur cette page », la sorte et ses rubriques', async ({
    page,
  }) => {
    await page.goto('/produit/bouton/')
    await expect(page.getByRole('heading', { level: 1, name: 'Bouton' })).toBeVisible()
    await expect(page.getByText('Produit, composant')).toBeVisible()
    const arbre = page.getByRole('navigation', { name: 'Toutes les Fiches' })
    await expect(arbre.getByRole('link', { name: 'Bouton' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(arbre.getByText('À venir').first()).toBeAttached()
    const sommaire = page.getByRole('navigation', { name: 'Sur cette page' })
    await expect(sommaire.getByRole('link', { name: 'Ce qui ne se négocie pas' })).toBeVisible()
    await expect(sommaire.getByRole('link', { name: "Contrat d'API" })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Usage' })).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Lire la Fiche source sur GitHub' }),
    ).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\/KatalyxOrg\/katalyx-design\/blob\/v[\d.]+(-rc\.\d+)?\/docs\/design-system\/produit\/composants\/bouton\.md$/,
    )
  })

  test('la barre de tête dit la version du paquet', async ({ page }) => {
    const { version } = JSON.parse(
      readFileSync(join(SORTIE, '../../packages/design/package.json'), 'utf8'),
    ) as { version: string }
    await page.goto('/')
    await expect(page.getByRole('banner').getByText(`v${version}`)).toBeVisible()
  })
})

test('aucun lien interne n’est mort, ancre comprise', () => {
  const pages = readdirSync(SORTIE, { recursive: true, encoding: 'utf8' }).filter(
    (f) => f.endsWith('.html') && !f.startsWith('_next'),
  )
  const ids = new Map<string, Set<string>>()
  const idsDe = (fichier: string) => {
    let connus = ids.get(fichier)
    if (!connus) {
      const html = readFileSync(fichier, 'utf8')
      connus = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] ?? ''))
      ids.set(fichier, connus)
    }
    return connus
  }
  const morts: string[] = []
  for (const fichier of pages) {
    const html = readFileSync(join(SORTIE, fichier), 'utf8')
    const ici = `/${posix.dirname(fichier.split('\\').join('/'))}/`.replace(/^\/\.\/$/, '/')
    for (const [, brut = ''] of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
      const href = brut.replace(/&amp;/g, '&')
      if (/^[a-z][a-z+.-]*:/i.test(href)) continue
      const i = href.indexOf('#')
      // Une requête (`?composant=…`) ne change pas le fichier servi.
      const chemin = (i < 0 ? href : href.slice(0, i)).replace(/\?.*$/, '')
      const ancre = i < 0 ? '' : decodeURIComponent(href.slice(i + 1))
      const cible = chemin === '' ? join(SORTIE, fichier) : fichierDe(posix.resolve(ici, chemin))
      if (!cible) morts.push(`${fichier} : ${href} ne mène à aucune page`)
      else if (ancre && !idsDe(cible).has(ancre))
        morts.push(`${fichier} : ${href}, l’ancre n’existe pas dans ${relative(SORTIE, cible)}`)
    }
  }
  expect(morts).toEqual([])
})

test.describe('axe ne trouve rien sur les pages types', () => {
  for (const adresse of PAGES_TYPES)
    test(adresse, async ({ page }) => {
      await page.goto(adresse)
      expect(await violationsAxe(page)).toEqual([])
    })
})

test.describe('la recherche', () => {
  test('trouve une Fiche par son nom, sans service extérieur', async ({ page }) => {
    const exterieures: string[] = []
    page.on('request', (r) => {
      if (!r.url().startsWith('http://127.0.0.1')) exterieures.push(r.url())
    })
    await page.goto('/')
    await page.getByRole('searchbox', { name: 'Rechercher dans le design system' }).fill('Bouton')
    const resultat = page.getByRole('search').getByRole('link', { name: 'Bouton', exact: true })
    await expect(resultat).toHaveAttribute('href', '/produit/bouton/')
    await resultat.click()
    await expect(page).toHaveURL(/\/produit\/bouton\/$/)
    expect(exterieures).toEqual([])
  })
})

test.describe('l’écran étroit', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('l’arbre passe dans un menu, « Sur cette page » disparaît', async ({ page }) => {
    await page.goto('/socle/couleur/')
    await expect(page.getByRole('navigation', { name: 'Sur cette page' })).toBeHidden()
    const arbre = page.getByRole('navigation', { name: 'Toutes les Fiches' })
    await expect(arbre).toBeHidden()
    await page.getByText('Toutes les Fiches', { exact: true }).click()
    await expect(arbre.getByRole('link', { name: 'Couleur' })).toBeVisible()
    expect(await violationsAxe(page)).toEqual([])
  })
})

test.describe('les visuels des Fondations, générés depuis les jetons', () => {
  test('la Couleur : un nuancier par rampe, les paires rendues, à la place de leur tableau', async ({
    page,
  }) => {
    await page.goto('/socle/couleur/')
    await expect(page.locator('[data-visuel="nuancier"]')).toHaveCount(4)
    await expect(page.locator('[data-famille^="couleur-"] table')).toHaveCount(0)
    const neutres = page.locator('[data-famille="couleur-neutres"]')
    await expect(neutres.getByText('couleur.neutre.950', { exact: true })).toBeVisible()
    // La valeur écrite sous l'échantillon est celle qui le peint.
    const premier = neutres.locator('li').first()
    const valeur = (await premier.locator('p').nth(1).textContent()) ?? ''
    const peinte = await premier.locator('div').evaluate((e) => getComputedStyle(e).backgroundColor)
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(valeur.slice(i, i + 2), 16))
    expect(peinte.match(/\d+/g)?.map(Number)).toEqual([r, g, b])
    const paires = page.locator('[data-visuel="paires"]')
    await expect(paires.locator('li').first()).toContainText('18,28:1')
    await expect(paires.getByText('Ne tient pas son seuil de 4,5:1').first()).toBeVisible()
  })

  test('le vérificateur de contraste calcule le ratio et dit si la paire est déclarée', async ({
    page,
  }) => {
    await page.goto('/socle/couleur/')
    const verificateur = page.getByRole('region', { name: 'Vérifier une paire' })
    await verificateur.getByLabel('Texte').selectOption('couleur.orange.aplat')
    await verificateur.getByLabel('Fond').selectOption('couleur.neutre.0')
    await expect(verificateur).toContainText('3,57:1')
    await expect(verificateur).toContainText('paire déclarée')
    await verificateur.getByLabel('Fond').selectOption('couleur.erreur.clair')
    await expect(verificateur).toContainText('Paire non déclarée')
  })

  test('la Typographie : l’échelle dans les trois polices, par rendu, avec les tailles fluides', async ({
    page,
  }) => {
    await page.goto('/socle/typographie/')
    const echelle = page.locator('[data-visuel="echelle"]')
    await expect(echelle.getByText(/^Cran \d+$/)).toHaveCount(12)
    await expect(echelle.getByText('Diapositive :').first()).toBeVisible()
    const mono = echelle.getByRole('button', { name: 'JetBrains Mono' })
    await mono.click()
    await expect(mono).toHaveAttribute('aria-pressed', 'true')
    await expect(echelle.getByText('Les tailles fluides du web')).toBeVisible()
    // Un rôle fluide suit la fenêtre : plus étroit, plus petit.
    const titre = echelle.locator('[style*="--k-taille-titre-1-web"]')
    const large = await titre.evaluate((e) => getComputedStyle(e).fontSize)
    await page.setViewportSize({ width: 400, height: 800 })
    expect(await titre.evaluate((e) => getComputedStyle(e).fontSize)).not.toBe(large)
  })

  test('l’Espacement, le Rayon, l’Élévation et les Icônes sont rendus', async ({ page }) => {
    for (const [adresse, visuels] of [
      ['/socle/espacement/', ['reglette', 'reglette']],
      ['/socle/rayon/', ['rayons']],
      ['/socle/elevation/', ['elevation']],
      ['/socle/icones/', ['icones']],
    ] as const) {
      await page.goto(adresse)
      const rendus = await page
        .locator('[data-visuel]')
        .evaluateAll((l) => l.map((e) => e.getAttribute('data-visuel')))
      expect(rendus, adresse).toEqual(visuels)
    }
    await expect(page.locator('[data-visuel="icones"] svg')).toHaveCount(9)
  })

  test('le Mouvement ne joue qu’à la demande', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/socle/mouvement/')
    const repere = page.locator('[data-visuel="mouvement"] li').first().locator('.absolute')
    await expect(repere).toHaveCSS('left', '0px')
    await page.getByRole('button', { name: 'Jouer duree.rapide' }).click()
    await expect(repere).not.toHaveCSS('left', '0px')
    await expect(page.getByText('Le mouvement réduit est demandé')).toHaveCount(0)
  })

  test('le Mouvement est coupé en mouvement réduit', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/socle/mouvement/')
    await expect(page.getByText('Le mouvement réduit est demandé')).toBeVisible()
    const repere = page.locator('[data-visuel="mouvement"] li').first().locator('.absolute')
    await expect(repere).toHaveCSS('transition-property', 'none')
  })

  test('le Logo : ses fichiers sur leurs fonds, à leur largeur minimale, et sa zone', async ({
    page,
  }) => {
    await page.goto('/socle/logo/')
    const visuel = page.locator('[data-visuel="logo"]')
    await expect(visuel.getByRole('img', { name: 'Katalyx' })).toHaveCount(4)
    await expect(visuel.getByRole('img', { name: 'Katalyx' }).first()).toHaveAttribute(
      'width',
      '140',
    )
    await expect(visuel.getByText('La zone de protection')).toBeVisible()
  })

  for (const adresse of [
    '/socle/typographie/',
    '/socle/espacement/',
    '/socle/rayon/',
    '/socle/elevation/',
    '/socle/mouvement/',
    '/socle/logo/',
    '/socle/icones/',
    '/socle/accessibilite/',
  ])
    test(`axe ne trouve rien sur ${adresse}`, async ({ page }) => {
      await page.goto(adresse)
      expect(await violationsAxe(page)).toEqual([])
    })
})
