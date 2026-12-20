// La construction des cadres Produit (spec #117), avant `next build` : une page statique qui monte
// une scène des Planches, un exemple de Modèle ou un bac à sable (`produit.tsx`), bundlée par
// esbuild, et sa feuille, celle d'un Support Produit, compilée par Tailwind (`produit.css`). Le
// tout va dans `public/cadres/produit/`, que Next recopie tel quel dans l'export : une racine à
// part, que la feuille Éditoriale des pages ne touche pas. Repris de `planches/construire.ts`.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import { planchesDuDepot } from '../../planches/liste.ts'

const SITE = join(import.meta.dirname, '..')
const DEPOT = join(SITE, '..')
const SORTIE = join(SITE, 'public/cadres/produit')
const DEMONSTRATION = join(DEPOT, 'planches/demonstration')
const BACS = join(SITE, 'bacs')

const PAGE = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Exemple Produit</title>
    <link rel="stylesheet" href="produit.css" />
  </head>
  <body>
    <div id="cadre"></div>
    <script type="module" src="produit.js"></script>
  </body>
</html>
`

const ids = (dossier: string, suffixe: string) =>
  readdirSync(dossier)
    .filter((f) => f.endsWith(suffixe))
    .map((f) => f.slice(0, -suffixe.length))
    .sort()

/** L'entrée du bundle : chaque Planche, chaque exemple de Modèle et chaque bac à sable, puis le montage. */
function entree(): string {
  const fichier = (chemin: string) => JSON.stringify(chemin)
  const groupe = (nom: string, liste: [string, string][], etoile: boolean) => [
    ...liste.map(
      ([, chemin], i) =>
        `import ${etoile ? `* as ${nom}${i}` : `${nom}${i}`} from ${fichier(chemin)}`,
    ),
    `const ${nom} = { ${liste.map(([id], i) => `${JSON.stringify(id)}: ${nom}${i}`).join(', ')} }`,
  ]
  return [
    ...groupe(
      'planches',
      planchesDuDepot().map((id) => [id, join(DEPOT, 'planches', `${id}.planche.tsx`)]),
      true,
    ),
    ...groupe(
      'modeles',
      ids(DEMONSTRATION, '.exemple.tsx').map((id) => [
        id,
        join(DEMONSTRATION, `${id}.exemple.tsx`),
      ]),
      true,
    ),
    ...groupe(
      'bacs',
      ids(BACS, '.tsx').map((id) => [id, join(BACS, `${id}.tsx`)]),
      false,
    ),
    `import { monter } from ${fichier(join(SITE, 'cadres/produit.tsx'))}`,
    'monter({ planches, modeles, bacs })',
    '',
  ].join('\n')
}

export async function construireLesCadres(): Promise<void> {
  rmSync(SORTIE, { recursive: true, force: true })
  mkdirSync(SORTIE, { recursive: true })
  const fichierEntree = join(SORTIE, 'entree.tsx')
  writeFileSync(fichierEntree, entree())
  writeFileSync(join(SORTIE, 'index.html'), PAGE)
  await build({
    entryPoints: [fichierEntree],
    outfile: join(SORTIE, 'produit.js'),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    // `@katalyx/design/react` des exemples de Modèle : les sources du paquet, comme les Planches,
    // pour qu'une seule copie des Composants soit montée.
    alias: { '@katalyx/design/react': join(DEPOT, 'packages/design/src/react/index.ts') },
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: true,
    logLevel: 'error',
  })
  rmSync(fichierEntree)
  execFileSync(
    join(DEPOT, 'node_modules/.bin/tailwindcss'),
    ['--input', join(SITE, 'cadres/produit.css'), '--output', join(SORTIE, 'produit.css')],
    { cwd: DEPOT, stdio: 'pipe' },
  )
  // La feuille appelle ses polices à côté d'elle (`./polices/…`).
  cpSync(join(DEPOT, 'packages/design/polices'), join(SORTIE, 'polices'), { recursive: true })
}

await construireLesCadres()
