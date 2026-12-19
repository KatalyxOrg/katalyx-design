// Les exemples Produit du site construit (spec #117, récits 35 à 44, 59 et 61) : chaque exemple
// qu'une Fiche cite se charge sans erreur dans son cadre, en clair et en sombre, et axe n'y trouve
// rien ; la page montre l'exemple à sa place, avec sa bascule et son code ; le bac à sable suit le
// Contrat d'API ; les jetons consommés mènent à leur Fondation.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { fiches, lireDoc } from '../../coherence/doc.ts'
import { lireFiche } from '../lib/fiche.ts'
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

/** Les bacs à sable du site : un par fichier de `site/bacs/`, hors le contrat `bac.ts`. */
const BACS = doc
  .lister('site/bacs')
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.slice(0, -'.tsx'.length))

/** Ouvre un cadre et attend sa scène, ses polices et ce qui flotte, en relevant les erreurs. */
async function ouvrirLeCadre(page: Page, composant: string, scene: string, theme: string) {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') erreurs.push(m.text())
  })
  await page.goto(`/cadres/produit/?${new URLSearchParams({ composant, scene, theme })}`)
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

  test('le cadre prend la hauteur de son exemple', async ({ page }) => {
    await page.goto('/produit/bouton/')
    const cadre = page.locator('figure[data-exemple="bouton:tailles"] iframe')
    await expect
      .poll(async () => {
        const [hauteur, contenu] = await Promise.all([
          cadre.evaluate((el) => el.getBoundingClientRect().height),
          cadre.evaluate(
            (el) => (el as HTMLIFrameElement).contentDocument?.documentElement.scrollHeight ?? 0,
          ),
        ])
        return Math.abs(hauteur - contenu)
      })
      .toBeLessThanOrEqual(2)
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
    const cadre = bac.frameLocator('iframe[title="Bac à sable : Button"]')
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
})
