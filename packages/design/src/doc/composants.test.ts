// Seam 4 de la spec #23, côté Composants (#28) : un document assemblé avec les classes `k-` reçoit
// de `katalyx-doc` la feuille des Composants, leur JavaScript d'interactivité et les logos, sans
// réseau. On juge le HTML livré tel qu'un lecteur l'ouvre : à l'écran, puis à l'impression, où
// l'interactivité se dégrade (récit 46, ADR 0016).
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Browser, chromium, type Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { rendre } from './rendre.ts'

const DELAI = 60_000

function documentDEssai(corps: string, { format = '', tete = '' } = {}) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-composants-'))
  const chemin = join(dossier, 'doc.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr"${format ? ` data-k-format="${format}"` : ''}>
<head>
<meta charset="utf-8">
<title>Essai des Composants</title>
${tete}
</head>
<body>
${corps}
</body>
</html>
`,
  )
  return { chemin, sortie: join(dossier, 'livrable') }
}

let navigateur: Browser
beforeAll(async () => {
  navigateur = await chromium.launch()
})
afterAll(async () => {
  await navigateur?.close()
})

/** Rend le document, puis ouvre le HTML livré dans le média voulu, sans aucun accès au réseau. */
async function ouvrir(corps: string, media: 'screen' | 'print', options = {}): Promise<Page> {
  const { chemin, sortie } = documentDEssai(corps, options)
  const rendu = await rendre(chemin, { sortie })
  expect(rendu.erreur).toBeUndefined()
  expect(rendu.verifications.filter((v) => v.etat === 'echec').flatMap((v) => v.fautes)).toEqual([])
  const page = await navigateur.newPage()
  await page.route(/^(?!file:)/, (route) => route.abort())
  await page.emulateMedia({ media })
  await page.goto(pathToFileURL(rendu.html ?? '').href)
  return page
}

const style = (page: Page, selecteur: string, propriete: string) =>
  page.$eval(selecteur, (e, p) => getComputedStyle(e).getPropertyValue(p), propriete)

describe('katalyx-doc : la feuille et le JavaScript des Composants', () => {
  it(
    'le HTML livré porte la feuille des Composants : le numéro de Section est un carré noir',
    async () => {
      const page = await ouvrir(
        `<section class="k-section" id="contexte">
  <h2 class="k-section__titre"><span class="k-section__numero">01</span> Le contexte</h2>
  <p>Un paragraphe.</p>
</section>`,
        'print',
      )
      expect(await style(page, '.k-section__numero', 'background-color')).toBe('rgb(22, 17, 16)')
      expect(await style(page, '.k-section__numero', 'color')).toBe('rgb(253, 252, 252)')
      expect(await page.$('script[data-katalyx]')).not.toBeNull()
      await page.close()
    },
    DELAI,
  )
})
