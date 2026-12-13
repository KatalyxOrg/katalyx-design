import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { commandeDocker, versionDePlaywright } from './docker.ts'

const DEPOT = join(import.meta.dirname, '../..')
const version = (chemin: string) => JSON.parse(readFileSync(join(DEPOT, chemin), 'utf8')).version

describe('pnpm planches dans Docker', () => {
  it('épingle l’image officielle de Playwright à la version installée, celle de katalyx-doc', () => {
    const installee = version('node_modules/@playwright/test/package.json')
    expect(versionDePlaywright()).toBe(installee)
    expect(installee).toBe(version('packages/design/node_modules/playwright-core/package.json'))
    expect(commandeDocker({ version: '1.66.0', depot: '/d', uid: 1000, gid: 1000 })).toContain(
      'mcr.microsoft.com/playwright:v1.66.0-noble',
    )
  })

  it('refuse une version qui n’est pas exacte', () => {
    expect(() => versionDePlaywright({ '@playwright/test': '^1.66.0' })).toThrow(/version exacte/)
  })

  it('monte le dépôt au même chemin, sous l’utilisateur courant, sans régénérer', () => {
    const args = commandeDocker({ version: '1.66.0', depot: '/depot', uid: 1000, gid: 1001 })
    expect(args.slice(0, 2)).toEqual(['run', '--rm'])
    expect(args).toContain('/depot:/depot')
    expect(args.join(' ')).toContain('--user 1000:1001')
    expect(args.join(' ')).toContain('--workdir /depot')
    expect(args.join(' ')).not.toContain('--update-snapshots')
  })

  it('passe --maj et les filtres à Playwright', () => {
    const args = commandeDocker({
      version: '1.66.0',
      depot: '/depot',
      uid: 1000,
      gid: 1000,
      miseAJour: true,
      filtres: ['bouton'],
    })
    expect(args.slice(-2)).toEqual(['--update-snapshots=changed', 'bouton'])
  })
})
