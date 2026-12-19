import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// L'usine (la chaîne et ses scripts) est un projet ; chaque paquet de `packages/` en sera un autre.
// Les délais de 15 s sont passés par le script `test` : les projets n'héritent pas de cette config.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'usine',
          include: [
            'chaine/**/*.test.ts',
            'scripts/**/*.test.ts',
            'coherence/**/*.test.ts',
            'planches/**/*.test.ts',
          ],
        },
      },
      // Le site de documentation (spec #117) : le module de lecture de Fiche, sur des Fiches en
      // mémoire et sur toutes les vraies Fiches.
      {
        test: {
          name: 'site',
          include: ['site/lib/**/*.test.ts'],
        },
      },
      // La commande `katalyx-doc` : chaque test lance Chrome (Playwright) et poppler.
      // Les tests du paquet lancent de vrais processus (Biome, Chromium, tsc) : 5 s par défaut ne
      // tiennent pas sur une machine chargée.
      {
        test: {
          name: 'design',
          include: ['packages/design/src/**/*.test.ts'],
          testTimeout: 60_000,
        },
      },
      // Seam 3 : les Composants de `@katalyx/design/react`, rendus par Testing Library dans
      // happy-dom (qui a `<dialog>`, que jsdom n'a pas), avec axe et le clavier.
      {
        root: 'packages/design',
        test: {
          name: 'react',
          include: ['src/react/**/*.test.tsx'],
          environment: 'happy-dom',
          setupFiles: [
            fileURLToPath(new URL('packages/design/src/react/essai.tsx', import.meta.url)),
          ],
        },
      },
    ],
    passWithNoTests: true,
  },
})
