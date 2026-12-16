// La construction du site des Planches, avant la suite des captures : une page qui monte une
// Planche dans un thème (`/?planche=bouton&theme=sombre[&scene=ouverte]`), bundlée par esbuild, et
// sa feuille compilée par Tailwind comme dans un Support (`planches.css`). Les polices sont servies
// depuis le paquet par le serveur des captures. Le site va dans `node_modules/.cache/planches/`.
// À côté, la page de démonstration des Modèles (`demonstration/`) : elle importe le paquet compilé
// par `tsc` (`@katalyx/design/react` → `dist/react`), et sa feuille n'a que les trois imports d'un
// Support, compilée depuis son dossier. Le parcours au lecteur d'écran (`parcours/`, `pnpm parcours`)
// est construit de la même façon.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build, type Plugin } from 'esbuild'
import { THEME_SCRIPT } from '../packages/design/src/react/theme.ts'
import { DEPOT, DOSSIER, planchesDuDepot } from './liste.ts'

export const SITE = join(DEPOT, 'node_modules/.cache/planches')

const PAGE = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>Planches</title>
    <link rel="stylesheet" href="/planches.css" />
  </head>
  <body>
    <div id="planche"></div>
    <script type="module" src="/planches.js"></script>
  </body>
</html>
`

const PAQUET = join(DEPOT, 'packages/design')

/** Une page montée comme dans un Support : le script du thème en tête de `<head>`, sans serveur. */
const pageDeSupport = (id: string, titre: string, temoin = '') => `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <script>${THEME_SCRIPT}</script>
    <title>${titre}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="/${id}.css" />
  </head>
  <body>
    <div id="${id}"></div>${temoin}
    <script type="module" src="/${id}.js"></script>
  </body>
</html>
`

/** Des classes de la palette de Tailwind, que le pont doit avoir retirées. */
const TEMOIN = `
    <span data-temoin="palette-par-defaut" class="bg-blue-500 p-10 text-lg rounded-lg shadow-md"></span>`

/** `@katalyx/design/react` résolu comme dans un Support : le JS compilé du paquet. */
const paquetCompile: Plugin = {
  name: 'paquet-compile',
  setup(constructeur) {
    constructeur.onResolve({ filter: /^@katalyx\/design\/react$/ }, () => ({
      path: join(PAQUET, 'dist/react/index.js'),
    }))
  },
}

/** L'entrée du bundle : chaque Planche importée, puis le montage de celle que l'URL demande. */
function entree(ids: string[]): string {
  const fichier = (nom: string) => JSON.stringify(join(DOSSIER, nom))
  return [
    ...ids.map((id, i) => `import p${i} from ${fichier(`${id}.planche.tsx`)}`),
    `import { monter } from ${fichier('montage.tsx')}`,
    `monter({ ${ids.map((id, i) => `${JSON.stringify(id)}: p${i}`).join(', ')} })`,
    '',
  ].join('\n')
}

export async function construire(): Promise<void> {
  rmSync(SITE, { recursive: true, force: true })
  mkdirSync(SITE, { recursive: true })
  const ids = planchesDuDepot()
  const fichierEntree = join(SITE, 'entree.tsx')
  writeFileSync(fichierEntree, entree(ids))
  writeFileSync(join(SITE, 'index.html'), PAGE)
  await build({
    entryPoints: [fichierEntree],
    outfile: join(SITE, 'planches.js'),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: true,
    logLevel: 'error',
  })
  execFileSync(
    join(DEPOT, 'node_modules/.bin/tailwindcss'),
    ['--input', join(DOSSIER, 'planches.css'), '--output', join(SITE, 'planches.css')],
    { cwd: DEPOT, stdio: 'pipe' },
  )
  await construireLesPagesDeSupport()
}

/** La démonstration des Modèles et le parcours au lecteur d'écran, avec le paquet compilé. */
async function construireLesPagesDeSupport(): Promise<void> {
  execFileSync(join(PAQUET, 'node_modules/.bin/tsc'), ['-p', join(PAQUET, 'tsconfig.build.json')], {
    stdio: 'pipe',
  })
  await construireUnePage('demonstration', 'Modèles de Produit', TEMOIN)
  await construireUnePage('parcours', 'Parcours au lecteur d’écran')
}

async function construireUnePage(id: string, titre: string, temoin?: string): Promise<void> {
  const dossier = join(DOSSIER, id)
  writeFileSync(join(SITE, `${id}.html`), pageDeSupport(id, titre, temoin))
  await build({
    entryPoints: [join(dossier, 'montage.tsx')],
    outfile: join(SITE, `${id}.js`),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: true,
    logLevel: 'error',
    plugins: [paquetCompile],
  })
  // Depuis le dossier de la page : Tailwind y trouve seul les sources du « Support ».
  execFileSync(
    join(DEPOT, 'node_modules/.bin/tailwindcss'),
    ['--input', `${id}.css`, '--output', join(SITE, `${id}.css`)],
    { cwd: dossier, stdio: 'pipe' },
  )
}
