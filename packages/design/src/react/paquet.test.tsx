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

/** Les Composants P1 de l'inventaire de Produit, rangs 1 à 7. */
const COMPOSANTS_P1 = [
  'Button',
  'TextField',
  'TextArea',
  'Select',
  'Checkbox',
  'RadioGroup',
  'CheckboxGroup',
  'Status',
  'Tag',
  'Dialog',
  'Panel',
  'ConfirmDialog',
  'Menu',
  'Tooltip',
  'Tabs',
  'TabLinks',
  'SegmentedControl',
  'StatusCounters',
  'Table',
  'Pagination',
  'DefinitionList',
  'Sidebar',
  'UserMenu',
  'PageHeader',
  'ThemeChoice',
  'Toaster',
  'Notice',
  'EmptyState',
  'Skeleton',
  'ProgressBar',
  'Card',
]
const RETIRES = ['Badge', 'Sheet', 'DropdownMenu', 'FilterBar', 'InfoBlock', 'StatusMessage']

describe('@katalyx/design/react, compilé par tsc', () => {
  let dist = ''
  let module: any
  // Compilé, puis importé une fois : sous une machine chargée, le premier import du module dépasse
  // à lui seul le délai d'un test.
  beforeAll(async () => {
    // Sous `node_modules` du paquet : le code compilé y résout React et Base UI.
    dist = mkdtempSync(join(PAQUET, 'node_modules/.cache-react-'))
    execFileSync(join(PAQUET, 'node_modules/.bin/tsc'), [
      '-p',
      join(PAQUET, 'tsconfig.build.json'),
      '--outDir',
      dist,
    ])
    module = await import(pathToFileURL(join(dist, 'react/index.js')).href)
  }, 120_000)
  afterAll(() => rmSync(dist, { recursive: true, force: true }))

  it('exporte les Composants P1, et aucun de ceux que l’ADR 0013 retire', async () => {
    for (const nom of COMPOSANTS_P1) expect(typeof module[nom], nom).toBe('function')
    for (const nom of RETIRES) expect(module[nom], nom).toBeUndefined()
  })

  it('exporte cn réglé sur les rôles et l’anneau de focus, sans "use client" (#50)', async () => {
    expect(module.cn('text-corps', 'text-texte')).toBe('text-corps text-texte')
    expect(module.cn('p-4 text-texte', 'p-2')).toBe('text-texte p-2')
    expect(module.focusRing).toContain('focus-visible:outline-focus')
    expect(readFileSync(join(dist, 'react/cn.js'), 'utf8')).not.toMatch(/^['"]use client['"];/)
  })

  it('exporte la mécanique du thème, appelable par le serveur (sans "use client")', async () => {
    expect(module.themeFromCookies('katalyx-theme=sombre')).toBe('sombre')
    expect(module.themeAttributes('sombre')).toEqual({ 'data-theme': 'sombre' })
    expect(readFileSync(join(dist, 'react/theme.js'), 'utf8')).not.toMatch(/^['"]use client['"];/)
    expect(typeof module.toast).toBe('function')
  })

  it('garde la directive "use client" des Composants interactifs, et ses types', () => {
    for (const fichier of [
      'Button.js',
      'Dialog.js',
      'Menu.js',
      'Tooltip.js',
      'Tabs.js',
      'Table.js',
      'Sidebar.js',
      'UserMenu.js',
      'ThemeChoice.js',
      'Toaster.js',
    ])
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

  it('met react, react-dom, sonner, Lucide et Tailwind en peer dependencies, et jamais Next', () => {
    expect(Object.keys(manifeste.peerDependencies).sort()).toEqual([
      'lucide-react',
      'react',
      'react-dom',
      'sonner',
      'tailwindcss',
    ])
    for (const champ of ['dependencies', 'peerDependencies', 'devDependencies'])
      expect(Object.keys(manifeste[champ] ?? {})).not.toContain('next')
    expect(Object.keys(manifeste.dependencies)).not.toContain('react')
  })
})
