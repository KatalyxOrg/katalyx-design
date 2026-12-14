// La suite des captures dans l'image Docker officielle de Playwright, épinglée à la version du
// dépôt : le dépôt est monté au même chemin, pour que les liens de `node_modules` tiennent, et les
// références sont écrites sous l'utilisateur courant. Repris de Kather.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const DEPOT = join(import.meta.dirname, '../..')
export const CONFIG = 'planches/captures/playwright.config.ts'

/**
 * La version de `@playwright/test` déclarée à la racine, exacte : c'est l'étiquette de l'image. Elle
 * doit être celle de `playwright-core` du paquet (la commande `katalyx-doc`), pour un seul Chromium.
 */
export function versionDePlaywright(
  dependances: Record<string, string> = JSON.parse(
    readFileSync(join(DEPOT, 'package.json'), 'utf8'),
  ).devDependencies,
): string {
  const version = dependances['@playwright/test'] ?? ''
  if (!/^\d+\.\d+\.\d+$/.test(version))
    throw new Error(
      `@playwright/test doit avoir une version exacte à la racine pour épingler l'image Docker, pas « ${version} »`,
    )
  return version
}

export interface OptionsDocker {
  version: string
  depot: string
  uid: number
  gid: number
  /** `--maj` : régénère les références qui ont changé au lieu de les comparer. */
  miseAJour?: boolean
  /** Filtres de fichiers ou de titres passés tels quels à Playwright. */
  filtres?: string[]
}

/** Les arguments de `docker` qui lancent la suite. */
export function commandeDocker({
  version,
  depot,
  uid,
  gid,
  miseAJour = false,
  filtres = [],
}: OptionsDocker): string[] {
  return [
    'run',
    '--rm',
    '--init',
    // Chromium partage sa mémoire entre processus : la valeur conseillée par Playwright.
    '--ipc=host',
    '--user',
    `${uid}:${gid}`,
    '--env',
    'HOME=/tmp',
    '--volume',
    `${depot}:${depot}`,
    '--workdir',
    depot,
    `mcr.microsoft.com/playwright:v${version}-noble`,
    'node',
    'node_modules/@playwright/test/cli.js',
    'test',
    '--config',
    CONFIG,
    // Avec sa valeur : seule, l'option prendrait le premier filtre pour un mode.
    ...(miseAJour ? ['--update-snapshots=changed'] : []),
    ...filtres,
  ]
}
