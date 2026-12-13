// Le contrat de l'export `@katalyx/design/react` (récits 78 à 80) : compilé par `tsc` comme au
// prepack, il garde ses directives `"use client"`, exporte les Composants des rangs publiés et
// aucun des éléments que l'ADR 0013 retire, et ne dépend jamais de Next.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const PAQUET = join(import.meta.dirname, '../..')
const manifeste = JSON.parse(readFileSync(join(PAQUET, 'package.json'), 'utf8'))

/** Les Composants des rangs 1 à 4 de l'inventaire de Produit. */
const RANGS_1_A_4 = [
  'Button',
  'TextField',
  'TextArea',
  'Select',
  'Checkbox',
  'Status',
  'Tag',
  'Dialog',
  'Panel',
  'ConfirmDialog',
  'Menu',
  'Tooltip',
]
const RETIRES = ['Badge', 'Sheet', 'DropdownMenu', 'FilterBar', 'InfoBlock', 'StatusMessage']

describe('@katalyx/design/react, compilé par tsc', () => {
  let dist = ''
  beforeAll(() => {
    // Sous `node_modules` du paquet : le code compilé y résout React et Base UI.
    dist = mkdtempSync(join(PAQUET, 'node_modules/.cache-react-'))
    execFileSync(join(PAQUET, 'node_modules/.bin/tsc'), [
      '-p',
      join(PAQUET, 'tsconfig.build.json'),
      '--outDir',
      dist,
    ])
  }, 60_000)
  afterAll(() => rmSync(dist, { recursive: true, force: true }))

  it('exporte les Composants des rangs 1 à 4, et aucun de ceux que l’ADR 0013 retire', async () => {
    const module = await import(pathToFileURL(join(dist, 'react/index.js')).href)
    for (const nom of RANGS_1_A_4) expect(typeof module[nom], nom).toBe('function')
    for (const nom of RETIRES) expect(module[nom], nom).toBeUndefined()
  })

  it('garde la directive "use client" des Composants interactifs, et ses types', () => {
    for (const fichier of ['Button.js', 'Dialog.js', 'Menu.js', 'Tooltip.js'])
      expect(readFileSync(join(dist, 'react', fichier), 'utf8')).toMatch(/^['"]use client['"];/)
    expect(readFileSync(join(dist, 'react/index.d.ts'), 'utf8')).toContain('ButtonProps')
  })
})

describe('le manifeste du paquet', () => {
  it('expose `react` par son JS compilé et ses types', () => {
    expect(manifeste.exports['./react']).toEqual({
      types: './dist/react/index.d.ts',
      default: './dist/react/index.js',
    })
  })

  it('met react, react-dom, sonner et Lucide en peer dependencies, et jamais Next', () => {
    expect(Object.keys(manifeste.peerDependencies).sort()).toEqual([
      'lucide-react',
      'react',
      'react-dom',
      'sonner',
    ])
    for (const champ of ['dependencies', 'peerDependencies', 'devDependencies'])
      expect(Object.keys(manifeste[champ] ?? {})).not.toContain('next')
    expect(Object.keys(manifeste.dependencies)).not.toContain('react')
  })
})
