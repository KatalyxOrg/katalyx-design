// La page de démonstration (récits 68 à 74 et 90) : les exemples des trois Modèles, montés comme
// dans un Support, prouvent que `tailwind.css` seul suffit (pont, `@source`, namespaces vidés), que
// la bascule de thème passe par les variables, sans flash et sans recharger la feuille, et que
// l'impression reste en clair. Chaque exemple passe aussi les assertions de rendu, axe et sa capture.
import { createRequire } from 'node:module'
import { expect, type Page, test } from '@playwright/test'
import { constatsDeRendu } from './rendu.ts'

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const THEMES = ['clair', 'sombre'] as const

/** Les exemples capturés : le Modèle, sa variante, et le nom de la capture. */
const EXEMPLES = [
  { modele: 'enveloppe', variante: '', nom: 'enveloppe' },
  { modele: 'liste-et-sa-fiche', variante: 'toujours-ouverte', nom: 'liste-et-sa-fiche' },
  { modele: 'liste-et-sa-fiche', variante: 'modale', nom: 'liste-et-sa-fiche-modale' },
  { modele: 'ecran-d-acces', variante: '', nom: 'ecran-d-acces' },
  { modele: 'ecran-d-acces', variante: 'erreur', nom: 'ecran-d-acces-erreur' },
]

async function ouvrir(page: Page, modele: string, options: { variante?: string; theme?: string }) {
  const parametres = new URLSearchParams({ modele })
  if (options.variante) parametres.set('variante', options.variante)
  if (options.theme) parametres.set('theme', options.theme)
  await page.goto(`/demonstration.html?${parametres}`)
  const racine = page.locator(`[data-modele="${modele}"]`)
  await expect(racine).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  )
  return racine
}

async function violationsAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const resultat = await axe.run({
      include: [document.body],
      exclude: [['[data-temoin]']],
    } as never)
    return resultat.violations.flatMap((v) =>
      v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${n.failureSummary ?? v.help}`),
    )
  })
}

/** La couleur qu'un élément témoin prend pour une valeur CSS, résolue par le navigateur. */
const couleurDe = (page: Page, valeur: string) =>
  page.evaluate((v) => {
    const sonde = document.createElement('div')
    sonde.style.backgroundColor = v
    document.body.append(sonde)
    const couleur = getComputedStyle(sonde).backgroundColor
    sonde.remove()
    return couleur
  }, valeur)

const fondDeLaPage = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test.describe('tailwind.css seul suffit', () => {
  test('la palette et les échelles par défaut de Tailwind ne produisent rien', async ({ page }) => {
    await ouvrir(page, 'enveloppe', { theme: 'clair' })
    const temoin = await page.locator('[data-temoin="palette-par-defaut"]').evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.backgroundColor, s.paddingTop, s.fontSize, s.borderTopLeftRadius, s.boxShadow]
    })
    expect(temoin).toEqual(['rgba(0, 0, 0, 0)', '0px', '16px', '0px', 'none'])
  })

  test('les classes des Composants compilés sont trouvées par le @source du pont', async ({
    page,
  }) => {
    await ouvrir(page, 'enveloppe', { theme: 'clair' })
    const barre = await page
      .locator('[data-k-barre]')
      .evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).width])
    expect(barre).toEqual([await couleurDe(page, 'var(--k-aplat)'), '240px'])
    const titre = await page
      .getByRole('heading', { level: 1 })
      .evaluate((el) => getComputedStyle(el).letterSpacing)
    // `tracking-titre` : le crénage sans unité multiplié par 1em, au pont (-0.02 × 28 px).
    expect(titre).toBe('-0.56px')
  })
})

test.describe('le Choix du thème', () => {
  test('bascule par les variables, sans recharger la feuille, et le choix tient au rechargement', async ({
    page,
  }) => {
    await ouvrir(page, 'enveloppe', {})
    const feuilles = await page.evaluate(() => document.styleSheets.length)
    expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(
      false,
    )
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#f8f5f4'))

    await page.getByRole('radio', { name: 'Sombre' }).click()
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('sombre')
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#251f1d'))
    expect(await page.evaluate(() => document.styleSheets.length)).toBe(feuilles)
    expect((await page.context().cookies()).find((c) => c.name === 'katalyx-theme')?.value).toBe(
      'sombre',
    )

    // Le script de tête pose l'attribut avant le premier rendu : la page arrive déjà sombre.
    await page.goto('/demonstration.html')
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('sombre')
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#251f1d'))
  })

  test('Système suit prefers-color-scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await ouvrir(page, 'enveloppe', {})
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#251f1d'))
    await page.getByRole('radio', { name: 'Clair' }).click()
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#f8f5f4'))
    await page.getByRole('radio', { name: 'Système' }).click()
    expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(
      false,
    )
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#251f1d'))
  })

  test('l’impression reste en clair, quel que soit le choix', async ({ page }) => {
    await ouvrir(page, 'enveloppe', { theme: 'sombre' })
    await page.emulateMedia({ media: 'print' })
    expect(await fondDeLaPage(page)).toBe(await couleurDe(page, '#f8f5f4'))
  })
})

test.describe('l’Enveloppe sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('la Barre latérale s’ouvre en Panneau modal', async ({ page }) => {
    await ouvrir(page, 'enveloppe', { theme: 'clair' })
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeHidden()
    await page.getByRole('button', { name: 'Ouvrir la navigation' }).click()
    const panneau = page.getByRole('dialog', { name: 'Navigation principale' })
    await expect(panneau).toBeVisible()
    await expect(panneau.getByRole('link', { name: 'Préférences' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(await violationsAxe(page)).toEqual([])
    await expect(page).toHaveScreenshot('enveloppe-mobile-clair.png')
    await page.keyboard.press('Escape')
    await expect(panneau).toBeHidden()
  })
})

for (const { modele, variante, nom } of EXEMPLES)
  for (const theme of THEMES)
    test(`Modèle ${nom}-${theme}`, async ({ page }) => {
      const racine = await ouvrir(page, modele, { variante, theme })
      expect(await racine.evaluate(constatsDeRendu)).toEqual([])
      expect(await violationsAxe(page)).toEqual([])
      await expect(page).toHaveScreenshot(`${nom}-${theme}.png`)
    })
