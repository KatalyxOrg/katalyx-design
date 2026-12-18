// Les versions du logo selon le thème (#100) : `k-si-clair` et `k-si-sombre` de `produit.css`,
// jugées dans Chromium sur la feuille livrée, pour chaque façon dont Produit choisit son thème :
// préférence du système, `data-theme` sur `<html>`, bloc au thème forcé, impression.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Browser, chromium } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const FEUILLE = readFileSync(
  join(import.meta.dirname, '../packages/design/produit.css'),
  'utf8',
).replace(/@font-face \{[^}]*\}/g, '')

let navigateur: Browser
beforeAll(async () => {
  navigateur = await chromium.launch()
})
afterAll(async () => {
  await navigateur?.close()
})

/** Les versions visibles des deux logos posés dans `corps`, dans le thème et le média voulus. */
async function visibles(
  attribut: string,
  corps: string,
  media: { colorScheme: 'light' | 'dark'; media?: 'screen' | 'print' },
): Promise<string[]> {
  const page = await navigateur.newPage()
  try {
    await page.emulateMedia({ media: 'screen', ...media })
    await page.setContent(
      `<!doctype html><html lang="fr"${attribut}><head><style>${FEUILLE}</style></head><body>${corps}</body></html>`,
    )
    return await page.$$eval('img', (images) =>
      images.filter((i) => getComputedStyle(i).display !== 'none').map((i) => i.alt),
    )
  } finally {
    await page.close()
  }
}

const LOGOS = '<img class="k-si-clair" alt="noir"><img class="k-si-sombre" alt="blanc">'

describe('le logo selon le thème (#100)', () => {
  it('suit la préférence du système quand aucun thème n’est choisi', async () => {
    expect(await visibles('', LOGOS, { colorScheme: 'light' })).toEqual(['noir'])
    expect(await visibles('', LOGOS, { colorScheme: 'dark' })).toEqual(['blanc'])
  })

  it('suit le Choix du thème posé sur <html>, contre la préférence du système', async () => {
    expect(await visibles(' data-theme="sombre"', LOGOS, { colorScheme: 'light' })).toEqual([
      'blanc',
    ])
    expect(await visibles(' data-theme="clair"', LOGOS, { colorScheme: 'dark' })).toEqual(['noir'])
  })

  it('suit le bloc au thème forcé le plus proche', async () => {
    const dansUnBloc = (theme: string) => `<div data-theme="${theme}">${LOGOS}</div>`
    expect(
      await visibles(' data-theme="sombre"', dansUnBloc('clair'), { colorScheme: 'dark' }),
    ).toEqual(['noir'])
    expect(await visibles('', dansUnBloc('sombre'), { colorScheme: 'light' })).toEqual(['blanc'])
    // Un bloc clair dans un bloc sombre, dans une page claire.
    expect(
      await visibles(
        ' data-theme="clair"',
        `<div data-theme="sombre"><div data-theme="clair">${LOGOS}</div></div>`,
        { colorScheme: 'light' },
      ),
    ).toEqual(['noir'])
  })

  it('imprime la version noire, quel que soit le thème', async () => {
    expect(
      await visibles(' data-theme="sombre"', LOGOS, { colorScheme: 'dark', media: 'print' }),
    ).toEqual(['noir'])
    expect(
      await visibles('', `<div data-theme="sombre">${LOGOS}</div>`, {
        colorScheme: 'dark',
        media: 'print',
      }),
    ).toEqual(['noir'])
  })

  it('une classe de Tailwind, dans sa couche, ne rouvre pas la version de l’autre thème', async () => {
    const corps = `<style>@layer utilities { .block { display: block } }</style><img class="k-si-clair block" alt="noir"><img class="k-si-sombre block" alt="blanc">`
    expect(await visibles(' data-theme="sombre"', corps, { colorScheme: 'light' })).toEqual([
      'blanc',
    ])
  })

  it('garde son affichage ordinaire quand il est visible', async () => {
    const page = await navigateur.newPage()
    await page.setContent(
      `<!doctype html><html lang="fr" data-theme="clair"><head><style>${FEUILLE}</style></head><body>${LOGOS}<div style="display:flex">${LOGOS}</div></body></html>`,
    )
    const affichages = await page.$$eval('img.k-si-clair', (images) =>
      images.map((i) => getComputedStyle(i).display),
    )
    await page.close()
    expect(affichages).toEqual(['inline', 'block'])
  })
})
