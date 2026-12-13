import { defineConfig } from 'vitest/config'

// L'usine (la chaîne et ses scripts) est un projet ; chaque paquet de `packages/` en sera un autre.
// Les délais de 15 s sont passés par le script `test` : les projets n'héritent pas de cette config.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'usine',
          include: ['chaine/**/*.test.ts', 'scripts/**/*.test.ts', 'coherence/**/*.test.ts'],
        },
      },
      // La commande `katalyx-doc` : chaque test lance Chrome (Playwright) et poppler.
      { test: { name: 'design', include: ['packages/design/src/**/*.test.ts'] } },
      // Seam 3 : les Composants de `@katalyx/design/react`, rendus par Testing Library dans
      // happy-dom (qui a `<dialog>`, que jsdom n'a pas), avec axe et le clavier.
      {
        root: 'packages/design',
        test: {
          name: 'react',
          include: ['src/react/**/*.test.tsx'],
          environment: 'happy-dom',
          setupFiles: ['src/react/essai.tsx'],
        },
      },
    ],
    passWithNoTests: true,
  },
})
