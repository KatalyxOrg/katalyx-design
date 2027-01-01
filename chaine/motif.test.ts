// Le X en images (#149, ADR 0023) : les deux fichiers du Motif qu'un site pose en `<img>`, tirés du
// symbole du logo par `pnpm design:tokens`.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { designTokens } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')
const SYMBOLE = readFileSync(join(DEPOT, 'assets/logos/symbole-noir.svg'), 'utf8')

/** Un dépôt d'essai : la vraie source des jetons, et le symbole donné. */
function essai(symbole = SYMBOLE): string {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
  cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
  mkdirSync(join(racine, 'assets/logos'), { recursive: true })
  writeFileSync(join(racine, 'assets/logos/symbole-noir.svg'), symbole)
  return racine
}

const formes = (svg: string) =>
  [...svg.matchAll(/<path fill="([^"]+)" d="([^"]+)"\/>/g)].map((m) => ({ fond: m[1], d: m[2] }))

describe('pnpm design:tokens : le X en images', () => {
  it.each([
    ['x-sur-clair.svg', '#161110'],
    ['x-sur-encre.svg', '#d3cec7'],
  ])('%s : les trois diagonales du symbole, sans ses disques', async (nom, grandes) => {
    const racine = essai()
    expect((await designTokens(racine)).fautes).toEqual([])
    const svg = readFileSync(join(racine, 'packages/design/motif', nom), 'utf8')
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 229 236">/)
    const lues = formes(svg)
    // Deux diagonales fines à l'orange, les grandes à l'encre sur un fond clair, au Pierre sur l'encre.
    expect(lues.map((f) => f.fond).sort()).toEqual([grandes, '#e85431', '#e85431'].sort())
    for (const { d } of lues) expect(SYMBOLE).toContain(` d="${d}"`)
    // Les disques du symbole, et eux seuls, n'y sont pas : ils se reconnaissent à leur centre.
    expect([...svg.matchAll(/<path\b/g)]).toHaveLength(3)
    expect(svg).not.toContain('M114.814 133.98')
  })

  it('refuse un symbole dont on ne retrouve pas les trois diagonales', async () => {
    const { fautes, ecrits } = await designTokens(
      essai(SYMBOLE.replaceAll('fill-rule="evenodd" ', '')),
    )
    expect(fautes.join('\n')).toContain('assets/logos/symbole-noir.svg : ')
    expect(ecrits).toEqual([])
  })
})
