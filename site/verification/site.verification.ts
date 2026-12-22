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
    // La page d'un exemple dans son cadre porte les liens du balisage montré (les ancres d'un
    // Sommaire d'exemple), qui ne mènent nulle part dans le site.
    (f) =>
      f.endsWith('.html') &&
      !f.startsWith('_next') &&
      !/^cadres[\\/](produit|editorial)[\\/][^\\/]+[\\/][^\\/]+[\\/][^\\/]+[\\/]index\.html$/.test(
        f,
      ),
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

  test('n’annonce rien avant la fin de la recherche, puis un seul message', async ({ page }) => {
    // L'index se fait attendre : la recherche ne doit pas dire « Aucune page trouvée » d'ici là.
    let liberer = () => {}
    const index = new Promise<void>((r) => {
      liberer = r
    })
    await page.route('**/pagefind/pagefind.js', async (route) => {
      await index
      await route.continue()
    })
    await page.goto('/')
    await page
      .getByRole('searchbox', { name: 'Rechercher dans le design system' })
      .fill('contraste')
    const recherche = page.getByRole('search')
    await expect(recherche.getByText('Recherche en cours')).toBeVisible()
    await expect(recherche.getByText('Aucune page trouvée.')).toHaveCount(0)
    await expect(page.getByRole('status').filter({ hasText: /trouvée/ })).toHaveCount(0)
    liberer()
    const statut = page.getByRole('status').filter({ hasText: /pages? trouvées?/ })
    await expect(statut).toHaveCount(1)
    await expect(statut).toHaveText(/^\d+ pages trouvées\.$/)
    // Le message n'est dit qu'une fois : le panneau ne le répète pas hors de son statut.
    await expect(recherche.getByText(/pages? trouvées?/)).toHaveCount(1)
  })

  test('marque les mots trouvés par une forme, dans les rôles, sans le jaune du navigateur', async ({
    page,
  }) => {
    await page.goto('/')
    const champ = page.getByRole('searchbox', { name: 'Rechercher dans le design system' })
    await champ.fill('contraste')
    const mot = page.getByRole('search').locator('mark').first()
    await expect(mot).toBeVisible()
    const style = await mot.evaluate((e) => {
      const s = getComputedStyle(e)
      const texte = getComputedStyle(document.body).color
      return {
        fond: s.backgroundColor,
        souligne: s.textDecorationLine,
        graisse: Number(s.fontWeight),
        couleur: s.color,
        texte,
      }
    })
    // Un fond transparent : alpha nul.
    expect(style.fond).toMatch(/, 0\)$/)
    expect(style.souligne).toContain('underline')
    expect(style.graisse).toBeGreaterThanOrEqual(600)
    expect(style.couleur).toBe(style.texte)
    // Le bouton d'effacement du navigateur, bleu, est retiré : Échap vide le champ.
    expect(
      await champ.evaluate((e) => getComputedStyle(e, '::-webkit-search-cancel-button').appearance),
    ).toBe('none')
  })

  test('les extraits ne collent pas deux mots de deux blocs', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('searchbox', { name: 'Rechercher dans le design system' }).fill('Floor')
    const extraits = page.getByRole('search').locator('li p')
    await expect(extraits.first()).toBeVisible()
    for (const texte of await extraits.allTextContents())
      expect(texte).not.toMatch(/(Floor|Reflex|Repère)Vérifié/)
  })
})

test.describe('l’écran étroit', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('les résultats de la recherche tiennent dans l’écran', async ({ page }) => {
    await page.goto('/socle/couleur/')
    const champ = page.getByRole('searchbox', { name: 'Rechercher dans le design system' })
    await champ.fill('contraste')
    const premier = page.getByRole('search').getByRole('listitem').first()
    await expect(premier).toBeVisible()
    const panneau = await page
      .getByRole('search')
      .locator('ul')
      .evaluate((ul) => {
        const r = (ul.parentElement as HTMLElement).getBoundingClientRect()
        return { gauche: r.left, droite: r.right }
      })
    expect(panneau.gauche).toBeGreaterThanOrEqual(0)
    expect(panneau.droite).toBeLessThanOrEqual(390)
  })

  test('les commandes de l’Accueil se lisent entières, et se copient', async ({ page }) => {
    await page.goto('/')
    const demarrer = page.locator('section[aria-labelledby="demarrer"]')
    const commandes = demarrer.locator('pre')
    await expect(commandes).toHaveCount(4)
    for (const pre of await commandes.all())
      expect(await pre.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
    await expect(
      demarrer.getByRole('button', { name: /^Copier\s:\sLes commandes\s:\s/ }),
    ).toHaveCount(4)
  })

  test('le bouton Copier est dans l’en-tête du bloc, jamais sur le code', async ({ page }) => {
    for (const [adresse, bloc] of [
      ['/', page.locator('section[aria-labelledby="demarrer"]')],
      ['/produit/bouton/', page.locator('figure[data-exemple="bouton:variantes"]')],
    ] as const) {
      await page.goto(adresse)
      const blocs = await bloc.locator('[data-bloc-a-copier]').all()
      expect(blocs.length, adresse).toBeGreaterThan(0)
      for (const b of blocs) {
        const [bouton, code] = await Promise.all([
          b.getByRole('button').boundingBox(),
          b.locator('pre').boundingBox(),
        ])
        expect(bouton && code && bouton.y + bouton.height <= code.y, adresse).toBe(true)
      }
    }
  })

  test('le pavé « Ce qui ne se négocie pas » ne laisse pas un mot seul sur sa ligne', async ({
    page,
  }) => {
    await page.goto('/produit/bouton/')
    const titre = page.getByRole('heading', { level: 2, name: 'Ce qui ne se négocie pas' })
    // Le nombre de mots de chaque ligne du titre, lu à la position de chaque mot.
    const parLigne = await titre.evaluate((e) => {
      const texte = e.firstChild as Text
      const r = document.createRange()
      const lignes = new Map<number, number>()
      let debut = (texte.textContent ?? '').search(/\S/)
      for (const mot of (texte.textContent ?? '').trim().split(/\s+/)) {
        r.setStart(texte, debut)
        r.setEnd(texte, debut + mot.length)
        const haut = Math.round(r.getBoundingClientRect().top)
        lignes.set(haut, (lignes.get(haut) ?? 0) + 1)
        debut += mot.length + 1
      }
      return [...lignes.values()]
    })
    if (parLigne.length > 1) expect(Math.min(...parLigne)).toBeGreaterThan(1)
  })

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

test.describe('le Bloc à copier', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('copie, puis dit « Copié » deux secondes', async ({ page }) => {
    await page.goto('/produit/bouton/')
    const exemple = page.locator('figure[data-exemple="bouton:variantes"]')
    const bouton = exemple.getByRole('button', { name: /^Copier\s:\s/ })
    await expect(bouton).toHaveText(/^Copier/)
    await bouton.click()
    await expect(exemple.getByRole('button', { name: /^Copié\s:\s/ })).toHaveText(/^Copié/)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('<Button')
    await expect(bouton).toHaveText(/^Copier/, { timeout: 4000 })
  })
})

test.describe('l’Accueil au plus large', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('son titre tient en deux lignes au plus', async ({ page }) => {
    await page.goto('/')
    const titre = page.getByRole('heading', { level: 1 })
    const lignes = await titre.evaluate((e) => {
      const hauteur = e.getBoundingClientRect().height
      return Math.round(hauteur / Number.parseFloat(getComputedStyle(e).lineHeight))
    })
    expect(lignes).toBeLessThanOrEqual(2)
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
    await expect(echelle.getByText(/^Cran \d+$/)).toHaveCount(14)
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

  test('le Mouvement ne joue qu’à la demande, par `transform` seulement', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/socle/mouvement/')
    const repere = page.locator('[data-visuel="mouvement"] li').first().locator('[data-repere]')
    const position = () => repere.evaluate((e) => e.getBoundingClientRect().left)
    const depart = await position()
    // `transition-hors-liste` : seuls `transform` et `opacity` s'animent.
    await expect(repere).toHaveCSS('transition-property', 'transform')
    await page.getByRole('button', { name: 'Jouer duree.rapide' }).click()
    await expect.poll(position).toBeGreaterThan(depart + 100)
    await expect(page.getByText('Le mouvement réduit est demandé')).toHaveCount(0)
  })

  test('le Mouvement est coupé en mouvement réduit', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/socle/mouvement/')
    await expect(page.getByText('Le mouvement réduit est demandé')).toBeVisible()
    const repere = page.locator('[data-visuel="mouvement"] li').first().locator('[data-repere]')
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

  test('le Logo : chaque échantillon garde sa zone de protection libre', async ({ page }) => {
    await page.goto('/socle/logo/')
    // 1,618 fois la hauteur du X : celle des capitales du logotype (144 des 240 unités de son
    // fichier) à 140 px de large, celle du symbole (236 sur 229) à 32 px.
    const zones = { logo: 1.618 * ((140 * 144) / 1091), symbole: 1.618 * ((32 * 236) / 229) }
    const echantillons = page.locator('[data-visuel="logo"] ul li')
    await expect(echantillons).toHaveCount(4)
    for (const li of await echantillons.all()) {
      const nom = (await li.locator('code').textContent()) ?? ''
      const zone = nom.includes('symbole') ? zones.symbole : zones.logo
      const img = li.locator('img')
      const marges = await img.evaluate((e) => {
        const i = e.getBoundingClientRect()
        const b = (e.parentElement as HTMLElement).getBoundingClientRect()
        return [i.top - b.top, b.bottom - i.bottom, i.left - b.left, b.right - i.right]
      })
      for (const m of marges) expect(m, nom).toBeGreaterThanOrEqual(zone - 0.5)
    }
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
