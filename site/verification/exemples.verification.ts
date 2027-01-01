// Les exemples du site construit (spec #117, récits 35 à 48, 59 et 61) : chaque exemple qu'une
// Fiche cite se charge sans erreur dans son cadre, en clair et en sombre pour Produit, dans chaque
// rendu déclaré pour Éditorial, et axe n'y trouve rien ; la page montre l'exemple à sa place, avec
// sa bascule et son code ; le bac à sable suit le Contrat d'API ; les jetons consommés mènent à
// leur Fondation ; une page Éditoriale renvoie au document d'exemple des Formes qui l'emploient.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { fiches, lireDoc } from '../../coherence/doc.ts'
import { lireFiche } from '../lib/fiche.ts'
import {
  fichierDeFragments,
  ILLUSTRATIONS,
  lireFragments,
  type Rendu,
  rendusDe,
} from '../lib/fragments.ts'
import { SORTIE } from './serveur.ts'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const THEMES = ['clair', 'sombre'] as const

const doc = lireDoc(join(SORTIE, '../..'))
const pages = fiches(doc).map((f) => lireFiche(f.chemin, f.contenu))

/** Chaque exemple cité par une Fiche de Produit, une fois. */
const CITES = [
  ...new Set(
    pages
      .filter((p) => p.partie === 'produit')
      .flatMap((p) => p.rubriques.flatMap((r) => r.blocs))
      .flatMap((b) => (b.type === 'exemple' ? [`${b.composant}:${b.scene}`] : [])),
  ),
]

/** Chaque fragment cité par une Fiche d'Éditorial, dans chaque rendu qu'il montre. */
const RENDUS: Record<Rendu, string> = { écran: 'ecran', A4: 'a4', diapo: 'diapo', web: 'web' }
const CITES_EDITORIAUX = pages
  .filter((p) => p.partie === 'editorial')
  .flatMap((p) =>
    p.rubriques
      .flatMap((r) => r.blocs)
      .flatMap((b) => {
        if (b.type !== 'exemple' || ILLUSTRATIONS[b.composant]?.includes(b.scene)) return []
        const fragment = lireFragments(doc.lire(fichierDeFragments(b.composant)) ?? '').find(
          (f) => f.nom === b.scene,
        )
        return rendusDe(p.rendus, fragment?.rendus).map((r) => ({
          composant: b.composant,
          scene: b.scene,
          rendu: RENDUS[r],
        }))
      }),
  )

/** Les bacs à sable du site : un par fichier de `site/bacs/`, hors le contrat `bac.ts`. */
const BACS = doc
  .lister('site/bacs')
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.slice(0, -'.tsx'.length))

/** Ouvre un cadre et attend sa scène, ses polices et ce qui flotte, en relevant les erreurs. */
async function ouvrirLeCadre(
  page: Page,
  composant: string,
  scene: string,
  reglage: string,
  cadre: 'produit' | 'editorial' = 'produit',
) {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') erreurs.push(m.text())
  })
  page.on('requestfailed', (r) => erreurs.push(`${r.url()} : ${r.failure()?.errorText}`))
  page.on('response', (r) => {
    if (r.status() >= 400) erreurs.push(`${r.url()} : ${r.status()}`)
  })
  await page.goto(`/cadres/${cadre}/${composant}/${scene}/${reglage}/`)
  await expect(page.locator(`[data-scene="${composant}:${scene}"]`)).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  )
  return erreurs
}

async function violationsAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const resultat = await axe.run(
      { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] } as never,
      // Un exemple est un fragment d'écran : il n'a ni `h1` ni repères de page.
      { rules: { region: { enabled: false }, 'page-has-heading-one': { enabled: false } } },
    )
    return resultat.violations.flatMap((v) =>
      v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${n.failureSummary ?? v.help}`),
    )
  })
}

test.describe('chaque exemple cité se charge sans erreur, et axe n’y trouve rien', () => {
  test('les Fiches de Produit citent des exemples', () => {
    expect(CITES.length).toBeGreaterThan(30)
  })
  for (const cite of CITES)
    for (const theme of THEMES)
      test(`${cite} en ${theme}`, async ({ page }) => {
        const [composant = '', scene = ''] = cite.split(':')
        const erreurs = await ouvrirLeCadre(page, composant, scene, theme)
        expect(await page.evaluate(() => document.body.dataset.theme)).toBe(theme)
        expect(erreurs).toEqual([])
        expect(await violationsAxe(page)).toEqual([])
      })
  for (const composant of BACS)
    for (const theme of THEMES)
      test(`le bac à sable de ${composant} en ${theme}`, async ({ page }) => {
        const erreurs = await ouvrirLeCadre(page, composant, 'bac-a-sable', theme)
        expect(erreurs).toEqual([])
        expect(await violationsAxe(page)).toEqual([])
      })
  for (const composant of BACS)
    test(`la page de ${composant} porte son bac à sable en tête`, async ({ page }) => {
      await page.goto(`/produit/${composant}/`)
      const bac = page.getByRole('region', { name: 'Bac à sable' })
      await expect(bac.locator('iframe')).toBeVisible()
      await expect(bac.locator('pre')).toContainText("from '@katalyx/design/react'")
    })
})

test.describe('chaque exemple Éditorial cité se charge sans erreur, dans chacun de ses rendus', () => {
  test('les Fiches d’Éditorial citent des fragments', () => {
    expect(CITES_EDITORIAUX.length).toBeGreaterThan(40)
  })
  // La largeur d'un exemple dans la colonne de lecture : une page A4 ou une diapositive s'y réduit. Un
  // exemple web se juge des deux côtés du seuil de l'écran étroit, jusqu'au plus étroit (#149).
  const LARGEURS = (rendu: string) => (rendu === 'web' ? [1280, 360] : [720])
  const CAS = CITES_EDITORIAUX.flatMap((c) =>
    LARGEURS(c.rendu).map((largeur) => ({ ...c, largeur })),
  )
  for (const { composant, scene, rendu, largeur } of CAS)
    test(`${composant}:${scene} en ${rendu}, à ${largeur} px`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 600 })
      const erreurs = await ouvrirLeCadre(page, composant, scene, rendu, 'editorial')
      expect(await page.evaluate(() => document.documentElement.dataset.rendu)).toBe(rendu)
      // La feuille du rendu est appliquée : la police du texte est Schibsted Grotesk.
      expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain(
        'Schibsted Grotesk',
      )
      // Une page fixe tient dans la largeur du cadre.
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        ),
      ).toBe(true)
      expect(erreurs).toEqual([])
      expect(await violationsAxe(page)).toEqual([])
    })
})

// Le défaut vu deux fois sur le prototype (#149) : le X passait sous un lien ou une ligne de texte.
// Chaque texte d'un exemple qui porte le X se photographie avec lui, puis sans lui : la même image dit
// qu'un fond uni ou un bloc opaque les sépare. Le bord d'un bloc, lissé par le navigateur, est écarté.
test.describe('le X d’une page web ne passe sous aucun texte', () => {
  const PORTENT_LE_X = CITES_EDITORIAUX.filter(
    (c) =>
      c.rendu === 'web' &&
      lireFragments(doc.lire(fichierDeFragments(c.composant)) ?? '')
        .find((f) => f.nom === c.scene)
        ?.code.includes('motif/x-sur-'),
  )
  test('des exemples le portent', () => {
    expect(PORTENT_LE_X.length).toBeGreaterThan(1)
  })
  for (const { composant, scene } of PORTENT_LE_X)
    for (const width of [360, 768, 900, 1024, 1280, 1920])
      test(`${composant}:${scene}, à ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await ouvrirLeCadre(page, composant, scene, 'web', 'editorial')
        const textes = await page.locator('h1, h2, h3, p, a, figcaption, dt, dd').all()
        const photographier = async () => {
          const vues = []
          for (const texte of textes) {
            const b = await texte.boundingBox()
            if (!b) continue
            const clip = { x: b.x + 2, y: b.y + 2, width: b.width - 4, height: b.height - 4 }
            const image = await page.screenshot({ fullPage: true, clip })
            vues.push(`${await texte.innerText()} : ${image.toString('base64')}`)
          }
          return vues
        }
        const avec = await photographier()
        await page.addStyleTag({ content: 'img[src*="motif/"] { visibility: hidden }' })
        const sans = await photographier()
        expect(avec.filter((v, i) => v !== sans[i]).map((v) => v.split(' : ')[0])).toEqual([])
      })
})

test('l’anneau de focus d’une page web est orange sur le papier, à l’encre sur l’orange', async ({
  page,
}) => {
  await ouvrirLeCadre(page, 'ouverture-de-page', 'offre', 'web', 'editorial')
  const anneau = async (lien: number) => {
    await page.keyboard.press('Tab')
    const cible = page.locator('a').nth(lien)
    await expect(cible).toBeFocused()
    return cible.evaluate((e) => {
      const s = getComputedStyle(e)
      const role = (nom: string) => {
        const t = document.createElement('i')
        t.style.color = `var(--k-${nom})`
        document.body.append(t)
        const couleur = getComputedStyle(t).color
        t.remove()
        return couleur
      }
      return {
        trace: `${s.outlineStyle} ${s.outlineWidth}`,
        role: ['accent', 'texte'].find((r) => role(r) === s.outlineColor),
      }
    })
  }
  expect(await anneau(0)).toEqual({ trace: 'solid 2px', role: 'accent' })
  expect((await anneau(1)).role).toBe('accent')
  // L'action du Billet, sur l'orange.
  expect(await anneau(2)).toEqual({ trace: 'solid 2px', role: 'texte' })
})

test.describe('la page d’un Composant ou d’un Modèle Éditorial', () => {
  test('montre chaque fragment après le texte de sa rubrique, avec son balisage exact', async ({
    page,
  }) => {
    await page.goto('/editorial/encadre/')
    const variantes = page.locator('section[aria-labelledby="variantes"]')
    const exemple = variantes.locator('figure[data-exemple="encadre:attention"]')
    await expect(exemple.locator('iframe')).toHaveAttribute(
      'title',
      'Exemple : Sa variante « attention »',
    )
    const balisage = exemple.locator('pre')
    await expect(balisage).toHaveText(
      [
        '<aside class="k-encadre k-encadre--attention">',
        '  <p class="k-encadre__titre">À vérifier avant l\'envoi</p>',
        '  <p>Le prix suppose cinq participants au plus.</p>',
        '</aside>',
      ].join('\n'),
    )
    await expect(exemple.getByRole('button', { name: 'Copier' })).toBeVisible()
    const cadre = exemple.frameLocator('iframe')
    await expect(cadre.locator('aside.k-encadre--attention')).toContainText('À vérifier')
  })

  test('bascule entre les rendus que la Fiche déclare, sans le web', async ({ page }) => {
    await page.goto('/editorial/encadre/')
    const exemple = page.locator('figure[data-exemple="encadre:simple"]')
    const rendus = exemple.getByRole('group', { name: 'Rendu de l’exemple' })
    await expect(rendus.getByRole('button')).toHaveText(['Écran', 'A4'])
    await expect(rendus.getByRole('button', { name: 'Écran' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await rendus.getByRole('button', { name: 'A4' }).click()
    await expect(rendus.getByRole('button', { name: 'A4' })).toHaveAttribute('aria-pressed', 'true')
    const racine = exemple.frameLocator('iframe').locator('html')
    await expect(racine).toHaveAttribute('data-rendu', 'a4')

    await page.goto('/editorial/aplat/')
    const aplat = page.locator('figure[data-exemple="aplat:simple"]')
    await expect(
      aplat.getByRole('group', { name: 'Rendu de l’exemple' }).getByRole('button'),
    ).toHaveText(['Écran', 'A4', 'Diapositive'])
    await aplat.getByRole('button', { name: 'Diapositive' }).click()
    await expect(aplat.frameLocator('iframe').locator('html')).toHaveAttribute(
      'data-k-format',
      'presentation',
    )
  })

  test('un exemple web bascule entre l’écran large et l’écran étroit', async ({ page }) => {
    await page.goto('/editorial/bandeau/')
    const exemple = page.locator('figure[data-exemple="bandeau:web"]')
    const largeurs = exemple.getByRole('group', { name: 'Largeur de l’exemple' })
    await expect(largeurs.getByRole('button')).toHaveText(['Écran large', 'Écran étroit'])
    const largeur = () =>
      exemple
        .frameLocator('iframe')
        .locator('html')
        .evaluate((e) => e.ownerDocument.defaultView?.innerWidth)
    await expect.poll(largeur).toBe(1280)
    await largeurs.getByRole('button', { name: 'Écran étroit' }).click()
    await expect.poll(largeur).toBe(375)
    await expect(exemple.locator('pre')).toContainText('-skew-x-pente')
  })

  test('un Modèle de diapositive se montre en diapositive seulement, en pleine page', async ({
    page,
  }) => {
    await page.goto('/editorial/diapositive-en-aplat/')
    const exemple = page.locator('figure[data-exemple="diapositive-en-aplat:etapes"]')
    await expect(exemple.getByRole('group', { name: 'Rendu de l’exemple' })).toHaveCount(0)
    await expect(exemple.getByText(/^Rendu\s: Diapositive$/)).toBeVisible()
    await expect(exemple.frameLocator('iframe').locator('section.k-page')).toBeVisible()
    await expect(
      exemple.getByRole('link', { name: 'Ouvrir l’exemple en pleine page' }),
    ).toHaveAttribute('href', /\/diapo\/$/)
  })

  test('renvoie au document d’exemple de chaque Forme qui l’emploie', async ({ page }) => {
    await page.goto('/editorial/premiere-page/')
    const memo = page.getByRole('link', { name: /^mémo d.analyse$/ })
    await expect(memo).toHaveAttribute('href', '/cadres/editorial/formes/memo-d-analyse.html')
    await page.goto('/editorial/encadre/')
    await expect(page.getByRole('link', { name: /^mémo d.analyse$/ })).toBeVisible()
    const erreurs: string[] = []
    page.on('pageerror', (e) => erreurs.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) erreurs.push(`${r.url()} : ${r.status()}`)
    })
    await page.goto('/cadres/editorial/formes/memo-d-analyse.html')
    await expect(page.locator('[data-k-modele="premiere-page"]')).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain(
      'Schibsted Grotesk',
    )
    expect(erreurs).toEqual([])
  })

  test('l’Ouverture de page, qui ne vit que sur le web, montre l’Accueil qui l’emploie', async ({
    page,
  }) => {
    await page.goto('/editorial/ouverture-de-page/')
    const illustration = page.locator('figure[data-illustration="/"]')
    await expect(illustration.locator('iframe')).toHaveAttribute('inert', '')
    await expect(illustration.frameLocator('iframe').locator('h1')).toBeVisible()
    await expect(illustration.getByRole('link', { name: 'Ouvrir l’Accueil' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})

test.describe('la page d’un Composant Produit', () => {
  test('montre chaque exemple fixe après le texte de sa rubrique, avec son code exact', async ({
    page,
  }) => {
    await page.goto('/produit/bouton/')
    const variantes = page.locator('section[aria-labelledby="variantes"]')
    const exemple = variantes.locator('figure[data-exemple="bouton:variantes"]')
    await expect(exemple.locator('iframe')).toHaveAttribute('title', /^Exemple : /)
    const code = exemple.locator('pre')
    await expect(code).toContainText("import { Button } from '@katalyx/design/react'")
    await expect(code).toContainText('<Button variant="ghost">Répondre</Button>')
    await expect(exemple.getByRole('button', { name: 'Copier' })).toBeVisible()
    // Le vrai Composant, interactif, dans son cadre.
    const cadre = exemple.frameLocator('iframe')
    await expect(cadre.getByRole('button', { name: 'Répondre' })).toBeVisible()
  })

  test('chaque exemple bascule entre Clair et Sombre', async ({ page }) => {
    await page.goto('/produit/bouton/')
    const exemple = page.locator('figure[data-exemple="bouton:etats"]')
    const sombre = exemple.getByRole('button', { name: 'Sombre' })
    await expect(sombre).toHaveAttribute('aria-pressed', 'false')
    await sombre.click()
    await expect(sombre).toHaveAttribute('aria-pressed', 'true')
    await expect(exemple.getByRole('button', { name: 'Clair' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await expect(exemple.frameLocator('iframe').locator('body')).toHaveAttribute(
      'data-theme',
      'sombre',
    )
  })

  test('le cadre prend la hauteur de son exemple, sans barre de défilement', async ({ page }) => {
    for (const [adresse, exemple] of [
      ['/produit/bouton/', 'figure[data-exemple="bouton:tailles"]'],
      ['/produit/bouton/', 'section[aria-labelledby$="-titre"]'],
      ['/produit/enveloppe/', 'figure[data-exemple^="enveloppe:"]'],
      ['/editorial/encadre/', 'figure[data-exemple="encadre:attention"]'],
    ] as const) {
      await page.goto(adresse)
      const cadre = page.locator(`${exemple} iframe`).first()
      await expect(cadre).toBeVisible()
      // La zone utile de l'iframe, sans sa bordure, contient tout le document du cadre.
      await expect
        .poll(
          () =>
            cadre.evaluate((el) => {
              const doc = (el as HTMLIFrameElement).contentDocument?.documentElement
              return doc ? doc.scrollHeight - doc.clientHeight : -1
            }),
          { message: `${adresse} ${exemple}` },
        )
        .toBe(0)
    }
  })

  test('ce qui s’ouvre agrandit son cadre : une Fenêtre se montre entière', async ({ page }) => {
    await page.goto('/produit/fenetre/')
    const exemple = page.locator('figure[data-exemple="fenetre:nouveau-lead"]')
    const iframe = exemple.locator('iframe')
    const avant = await iframe.evaluate((el) => el.getBoundingClientRect().height)
    await exemple.frameLocator('iframe').getByRole('button', { name: 'Nouveau lead' }).click()
    const fenetre = exemple.frameLocator('iframe').getByRole('dialog', { name: 'Nouveau lead' })
    await expect(fenetre.getByRole('button', { name: 'Créer le lead' })).toBeInViewport()
    await expect
      .poll(() => iframe.evaluate((el) => el.getBoundingClientRect().height))
      .toBeGreaterThan(avant + 150)
    await expect(fenetre.getByLabel('Source')).toBeInViewport()
  })

  test('le bac à sable suit le Contrat d’API, et son code n’écrit que ce qui s’écarte du défaut', async ({
    page,
  }) => {
    await page.goto('/produit/bouton/')
    const bac = page.getByRole('region', { name: 'Bac à sable' })
    const code = bac.locator('pre')
    const cadre = bac.frameLocator('iframe[title="Bac à sable : Bouton"]')
    await expect(code).toContainText('<Button variant="primary">Enregistrer</Button>')
    await expect(cadre.getByRole('button', { name: 'Enregistrer' })).toBeVisible()

    // Une union de littéraux devient un choix ; le défaut ne s'écrit pas.
    await bac.getByRole('group', { name: 'variant' }).getByLabel('secondary').check()
    await expect(code).toContainText('<Button>Enregistrer</Button>')
    // Un booléen devient une case ; l'élément d'une prop, une case déclarée par le bac.
    await bac.getByLabel('loading', { exact: true }).check()
    await bac.getByLabel('Icône (icon)').check()
    await expect(code).toContainText("import { Plus } from 'lucide-react'")
    await expect(code).toContainText('<Button loading icon={<Plus />}>Enregistrer</Button>')
    await expect(cadre.getByRole('button', { name: 'Enregistrer' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    // Une `string` devient un champ.
    await bac.getByLabel('Libellé').fill('Créer le lead')
    await expect(cadre.getByRole('button', { name: 'Créer le lead' })).toBeVisible()
    await expect(bac.getByLabel('Code : bac à sable de Bouton')).toBeVisible()
    // Un libellé que JSX lirait autrement s'écrit en chaîne.
    await bac.getByLabel('Libellé').fill('Supprimer {nom}')
    await expect(code).toContainText("{'Supprimer {nom}'}</Button>")
  })

  test('les jetons consommés mènent à leur Fondation', async ({ page }) => {
    await page.goto('/produit/bouton/')
    const jetons = page.locator('section[aria-labelledby="jetons-consommés"]')
    await expect(jetons.getByRole('link', { name: 'accent', exact: true })).toHaveAttribute(
      'href',
      '/socle/couleur/',
    )
    await expect(jetons.getByRole('link', { name: 'rayon', exact: true })).toHaveAttribute(
      'href',
      '/socle/rayon/',
    )
    await expect(
      jetons.getByRole('link', { name: 'hauteur-controle', exact: true }),
    ).toHaveAttribute('href', '/socle/espacement/')
  })
})

test.describe('les Modèles Produit', () => {
  for (const modele of ['enveloppe', 'liste-et-sa-fiche', 'ecran-d-acces'])
    test(`${modele} est montré assemblé, dans sa rubrique Exemple`, async ({ page }) => {
      await page.goto(`/produit/${modele}/`)
      const exemple = page.locator(
        `section[aria-labelledby="exemple"] figure[data-exemple^="${modele}:"]`,
      )
      await expect(exemple.first().locator('iframe')).toBeVisible()
      await expect(
        exemple.first().getByRole('link', { name: 'Ouvrir l’exemple en pleine page' }),
      ).toBeVisible()
    })

  test('un Modèle se montre dans sa disposition de grand écran, réduit à la colonne', async ({
    page,
  }) => {
    await page.goto('/produit/enveloppe/')
    const cadre = page.locator('figure[data-exemple^="enveloppe:"] iframe').first()
    await expect(cadre).toBeVisible()
    // Au-dessus de `lg` (64 rem), l'Enveloppe pose sa Barre latérale et cache son menu burger.
    expect(
      await cadre.evaluate((el) => (el as HTMLIFrameElement).contentWindow?.innerWidth ?? 0),
    ).toBeGreaterThanOrEqual(1024)
    // Réduit à la colonne : la page ne défile pas en largeur.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true)
  })
})

test.describe('sans JavaScript, chaque exemple reste visible', () => {
  test.use({ javaScriptEnabled: false })

  test('le cadre Produit porte le rendu de sa scène, dans son Thème', async ({ page }) => {
    await page.goto('/cadres/produit/bouton/variantes/sombre/')
    await expect(page.getByRole('button', { name: 'Répondre' })).toBeVisible()
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'sombre')
    await page.goto('/cadres/produit/bouton/bac-a-sable/clair/')
    await expect(page.getByRole('button', { name: 'Enregistrer' })).toBeVisible()
  })

  test('le cadre Éditorial porte son fragment, avec la feuille de son rendu', async ({ page }) => {
    await page.goto('/cadres/editorial/encadre/attention/a4/')
    await expect(page.locator('aside.k-encadre--attention')).toContainText('À vérifier')
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain(
      'Schibsted Grotesk',
    )
    await expect(page.locator('html')).toHaveAttribute('data-rendu', 'a4')
  })

  test('la page d’un Composant montre ses exemples', async ({ page }) => {
    await page.goto('/produit/bouton/')
    const exemple = page.locator('figure[data-exemple="bouton:variantes"]')
    await expect(
      exemple.frameLocator('iframe').getByRole('button', { name: 'Répondre' }),
    ).toBeVisible()
    await page.goto('/editorial/encadre/')
    const encadre = page.locator('figure[data-exemple="encadre:attention"]')
    await expect(encadre.frameLocator('iframe').locator('aside')).toContainText('À vérifier')
  })
})
