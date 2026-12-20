// La construction des cadres des exemples (spec #117), avant `next build`. Next recopie tel quel
// `public/cadres/` dans l'export : deux racines à part, que la feuille Éditoriale des pages ne
// touche pas.
//
// - Le cadre Produit (`public/cadres/produit/`) : une page statique qui monte une scène des
//   Planches, un exemple de Modèle ou un bac à sable (`produit.tsx`), bundlée par esbuild, et sa
//   feuille, celle d'un Support Produit, compilée par Tailwind (`produit.css`). Repris de
//   `planches/construire.ts`.
// - Le cadre Éditorial (`public/cadres/editorial/`) : une page statique qui monte un fragment de
//   `site/fragments/` (`editorial.ts`), avec la feuille que `katalyx-doc` injecte dans un document,
//   lue dans chaque rendu (`ecran.css`, `a4.css`, `diapo.css`), et le JavaScript des Composants. À
//   côté, le document d'exemple de chaque Forme, avec la même feuille (`formes/<forme>.html`).
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import {
  lireLesComposants,
  lireLesLogos,
  poserLesLogos,
} from '../../packages/design/src/doc/composants.ts'
import { feuille, injecter } from '../../packages/design/src/doc/feuille.ts'
import { planchesDuDepot } from '../../planches/liste.ts'
import { feuilleDuRendu, lireFragments, type Rendu } from '../lib/fragments.ts'

const SITE = join(import.meta.dirname, '..')
const DEPOT = join(SITE, '..')
const SORTIE = join(SITE, 'public/cadres/produit')
const DEMONSTRATION = join(DEPOT, 'planches/demonstration')
const BACS = join(SITE, 'bacs')
const PAQUET = join(DEPOT, 'packages/design')
const EDITORIAL = join(SITE, 'public/cadres/editorial')
const FRAGMENTS = join(SITE, 'fragments')
const FORMES = join(DEPOT, 'skills/katalyx-doc/formes')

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

const PAGE_EDITORIALE = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Exemple Éditorial</title>
  </head>
  <body>
    <div id="cadre"></div>
    <script type="module" src="editorial.js"></script>
  </body>
</html>
`

const FICHIERS_DES_RENDUS: Record<Rendu, string> = { écran: 'ecran', A4: 'a4', diapo: 'diapo' }

export async function construireLeCadreEditorial(): Promise<void> {
  rmSync(EDITORIAL, { recursive: true, force: true })
  mkdirSync(join(EDITORIAL, 'formes'), { recursive: true })
  const editorial = readFileSync(join(PAQUET, 'editorial.css'), 'utf8')
  const composants = lireLesComposants(PAQUET)
  const logos = lireLesLogos(PAQUET)
  const logo = (fichier: string) => logos.get(fichier.replace(/\.svg$/, ''))
  const supplement = readFileSync(join(SITE, 'cadres/editorial.css'), 'utf8')

  // Une feuille par rendu : celle d'un document A4 pour l'écran et l'A4, d'une présentation pour la
  // diapositive ; les polices servies à côté (`polices/`).
  for (const [rendu, fichier] of Object.entries(FICHIERS_DES_RENDUS) as [Rendu, string][]) {
    const css = feuille({
      editorial,
      format: rendu === 'diapo' ? 'presentation' : 'a4',
      police: (f) => `polices/${f}`,
      composants: composants.css,
      logo,
    })
    writeFileSync(join(EDITORIAL, `${fichier}.css`), `${feuilleDuRendu(css, rendu)}\n${supplement}`)
  }
  writeFileSync(join(EDITORIAL, 'interactivite.js'), composants.js)
  writeFileSync(join(EDITORIAL, 'index.html'), PAGE_EDITORIALE)
  cpSync(join(PAQUET, 'polices'), join(EDITORIAL, 'polices'), { recursive: true })
  cpSync(join(FRAGMENTS, 'images'), join(EDITORIAL, 'images'), { recursive: true })

  const fragments = Object.fromEntries(
    ids(FRAGMENTS, '.html').map((id) => [
      id,
      Object.fromEntries(
        lireFragments(readFileSync(join(FRAGMENTS, `${id}.html`), 'utf8')).map((f) => [
          f.nom,
          f.code,
        ]),
      ),
    ]),
  )
  const fichierEntree = join(EDITORIAL, 'entree.ts')
  writeFileSync(
    fichierEntree,
    `import { monter } from ${JSON.stringify(join(SITE, 'cadres/editorial.ts'))}\nmonter(${JSON.stringify(fragments)}, ${JSON.stringify(Object.fromEntries(logos))})\n`,
  )
  await build({
    entryPoints: [fichierEntree],
    outfile: join(EDITORIAL, 'editorial.js'),
    bundle: true,
    format: 'esm',
    minify: true,
    logLevel: 'error',
  })
  rmSync(fichierEntree)

  // Le document d'exemple de chaque Forme, tel que `katalyx-doc` le donne à l'écran (sans ses
  // polices embarquées : celles du cadre servent).
  for (const forme of readdirSync(FORMES).sort()) {
    const source = join(FORMES, forme, 'exemple.html')
    if (!existsSync(source)) continue
    const { html } = poserLesLogos(readFileSync(source, 'utf8'), logos)
    const presentation = /<html[^>]*data-k-format="presentation"/.test(html)
    const css = feuille({
      editorial,
      format: presentation ? 'presentation' : 'a4',
      police: (f) => `../polices/${f}`,
      composants: composants.css,
      logo,
    })
    writeFileSync(
      join(EDITORIAL, 'formes', `${forme}.html`),
      injecter(html, css, composants.js) ?? html,
    )
  }
}

await construireLesCadres()
await construireLeCadreEditorial()
