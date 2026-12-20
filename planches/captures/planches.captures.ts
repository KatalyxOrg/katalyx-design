// Les Planches (récits 91 et 92) : chaque Planche, en clair et en sombre, sa grille d'états puis
// chacun de ses états flottants, passe les assertions de rendu et axe (contraste compris, sur le vrai
// rendu), puis se compare à sa capture de référence. Les états `:hover`, `:focus-visible` et
// `:active` sont forcés par le protocole de Chromium sur les éléments marqués `data-forcer` : le
// code des Composants n'a aucune classe artificielle.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { DOSSIER, planchesDuDepot } from '../liste.ts'
import { forcerLesEtats } from './etats.ts'
import { constatsDeRendu } from './rendu.ts'

const THEMES = ['clair', 'sombre'] as const
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

/**
 * Ce qu'une Planche montre, lu dans son fichier : une grille (la propriété `Rendu` en raccourci,
 * `{ …, Rendu }`) et des états flottants, dont le nom s'écrit littéralement (`nom: 'ouverte'`).
 */
const PLANCHES = planchesDuDepot().map((id) => {
  const source = readFileSync(join(DOSSIER, `${id}.planche.tsx`), 'utf8')
  const exporte = /export default (\{[\s\S]*?\}) satisfies Planche/.exec(source)?.[1] ?? ''
  return {
    id,
    grille: /(^|[{,\s])Rendu\s*[,}]/.test(exporte),
    flottants: [...source.matchAll(/\bnom: '([a-z0-9-]+)'(?:[^}]*?\blargeur: (\d+))?/g)].map(
      (m) => ({
        nom: m[1] ?? '',
        largeur: m[2] ? Number(m[2]) : undefined,
      }),
    ),
  }
})

/** Ouvre une Planche, attend ses polices et sa mise en place, force ses états. */
async function ouvrir(page: Page, id: string, theme: string, scene?: string) {
  const parametres = new URLSearchParams({ planche: id, theme, ...(scene && { scene }) })
  await page.goto(`/?${parametres}`)
  const racine = page.locator(`[data-planche="${id}"]`)
  await expect(racine).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  // Ce qui flotte se place après le premier rendu (Base UI) : deux images.
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  )
  await forcerLesEtats(page)
  return racine
}

/** Les violations d'axe sur la page rendue, hors gardes de focus de Base UI. */
async function violationsAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ path: AXE })
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import('axe-core') }).axe
    const resultat = await axe.run(
      { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] } as never,
      { rules: { region: { enabled: false } } },
    )
    return resultat.violations.flatMap((v) =>
      v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${n.failureSummary ?? v.help}`),
    )
  })
}

test('le site montre exactement les Planches du dépôt', async ({ page }) => {
  expect(PLANCHES.length).toBeGreaterThan(0)
  await page.goto('/?planche=')
  const ids = await page.locator('#planche').getAttribute('data-planches')
  expect(ids?.split(' ').sort()).toEqual(PLANCHES.map((p) => p.id))
})

for (const { id, grille, flottants } of PLANCHES)
  for (const theme of THEMES) {
    if (grille)
      test(`Planche ${id}-${theme}`, async ({ page }) => {
        const racine = await ouvrir(page, id, theme)
        expect(await racine.evaluate(constatsDeRendu)).toEqual([])
        expect(await violationsAxe(page)).toEqual([])
        await expect(page).toHaveScreenshot(`${id}-${theme}.png`, { fullPage: true })
      })
    for (const { nom: scene, largeur } of flottants)
      test(`Planche ${id}-${scene}-${theme}`, async ({ page }) => {
        if (largeur) await page.setViewportSize({ width: largeur, height: 800 })
        const racine = await ouvrir(page, id, theme, scene)
        expect(await racine.evaluate(constatsDeRendu)).toEqual([])
        expect(await violationsAxe(page)).toEqual([])
        await expect(page).toHaveScreenshot(`${id}-${scene}-${theme}.png`)
      })
  }
