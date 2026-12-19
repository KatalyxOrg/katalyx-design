// `pnpm site:verifier` (spec #117, récits 60 et 64) : l'étape du site dans `pnpm verifier`. Le site
// est un Support Éditorial web : il passe d'abord `design:check`. Puis elle construit le site de
// documentation (`next build`, puis l'index de Pagefind) depuis les Fiches du commit,
// puis vérifie le site construit avec Playwright et axe (`site/verification/`). Les filtres vont
// tels quels à Playwright (`recherche`). Le Chromium est celui de la version de Playwright épinglée,
// que la CI installe déjà pour `katalyx-doc`.
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const DEPOT = join(import.meta.dirname, '..')

function lancer(commande: string, args: string[]): void {
  const resultat = spawnSync(commande, args, { cwd: DEPOT, stdio: 'inherit' })
  if (resultat.error) {
    console.error(`site:verifier : ${resultat.error.message}`)
    process.exit(1)
  }
  if (resultat.status !== 0) process.exit(resultat.status ?? 1)
}

lancer('pnpm', ['--filter', 'katalyx-design-site', 'design:check'])
lancer('pnpm', ['--filter', 'katalyx-design-site', 'build'])
lancer('node', [
  'node_modules/@playwright/test/cli.js',
  'test',
  '--config',
  'site/verification/playwright.config.ts',
  ...process.argv.slice(2),
])
