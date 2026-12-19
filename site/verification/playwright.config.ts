// La vérification du site construit (seam 3 de la spec #117), lancée par `pnpm site:verifier`
// après `next build` et Pagefind : chaque Fiche a sa page, aucun lien interne n'est mort, axe ne
// trouve rien sur les pages types, la recherche trouve une Fiche. Pas de capture : le rendu se
// compare dans les Planches, pas ici. Les fichiers s'appellent `*.verification.ts`, que Vitest ne
// prend pas.
import { defineConfig, devices } from '@playwright/test'
import { PORT } from './serveur.ts'

export default defineConfig({
  testDir: '.',
  testMatch: '*.verification.ts',
  outputDir: '../../node_modules/.cache/site-resultats',
  globalSetup: './serveur.ts',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  timeout: 30_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
})
