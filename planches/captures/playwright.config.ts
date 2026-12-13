// La suite des captures des Planches (récits 91 et 92) : chaque Planche, en clair et en sombre,
// passe les assertions de rendu et axe, puis se compare à sa capture de référence. Elle tourne dans
// l'image Docker officielle de Playwright, à la version épinglée du dépôt, par `pnpm planches` : le
// poste et la CI y rendent les mêmes pixels. Les fichiers s'appellent `*.captures.ts`, que Vitest
// ne prend pas. Repris de Kather.
import { defineConfig, devices } from '@playwright/test'
import { PORT } from './serveur.ts'

export default defineConfig({
  testDir: '.',
  testMatch: '*.captures.ts',
  // Les traces et les diffs d'un échec, hors du dépôt suivi.
  outputDir: '../../node_modules/.cache/planches-resultats',
  snapshotPathTemplate: '{testDir}/references/{arg}{ext}',
  globalSetup: './serveur.ts',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  timeout: 30_000,
  expect: {
    // Tolérance serrée : l'environnement est figé.
    toHaveScreenshot: { threshold: 0.2, maxDiffPixels: 0, animations: 'disabled', caret: 'hide' },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
})
