// La construction du site des Planches, avant la suite des captures : une page qui monte une
// Planche dans un thème (`/?planche=bouton&theme=sombre[&scene=ouverte]`), bundlée par esbuild, et
// sa feuille compilée par Tailwind comme dans un Support (`planches.css`). Les polices sont servies
// depuis le paquet par le serveur des captures. Le site va dans `node_modules/.cache/planches/`.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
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
}
