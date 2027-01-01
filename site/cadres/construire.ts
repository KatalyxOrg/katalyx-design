// La construction des cadres des exemples (spec #117), avant `next build`. Next recopie tel quel
// `public/cadres/` dans l'export : deux racines à part, que la feuille Éditoriale des pages ne
// touche pas. Chaque exemple y a sa page, `<cadre>/<composant>/<scène>/<réglage>/`, qui porte son
// contenu déjà rendu : il se voit sans JavaScript (`contenu-cache-sans-js`), et le script du cadre
// l'enrichit.
//
// - Le cadre Produit (`public/cadres/produit/`) : une page par scène des Planches, exemple de
//   Modèle ou bac à sable, et par Thème, rendue au build par `react-dom/server`, que le script
//   (`produit.tsx`, bundlé par esbuild) remonte vivante ; sa feuille, celle d'un Support Produit,
//   compilée par Tailwind (`produit.css`). Repris de `planches/construire.ts`.
// - Le cadre Éditorial (`public/cadres/editorial/`) : une page par fragment de `site/fragments/`
//   et par rendu, avec la feuille que `katalyx-doc` injecte dans un document, lue dans ce rendu
//   (`ecran.css`, `a4.css`, `diapo.css`), le JavaScript des Composants, et le script du cadre
//   (`editorial.ts`). À côté, le document d'exemple de chaque Forme, avec la même feuille
//   (`formes/<forme>.html`). Un fragment du rendu `web` (#149) a la feuille d'un Support Éditorial
//   web, le pont compilé par Tailwind (`web.css`), à la place de celle de `katalyx-doc`.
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
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import {
  lireLesComposants,
  lireLesIllustrations,
  lireLesLogos,
  poserLesMarqueurs,
} from '../../packages/design/src/doc/composants.ts'
import { feuille, injecter } from '../../packages/design/src/doc/feuille.ts'
import { planchesDuDepot } from '../../planches/liste.ts'
import { lireScenes } from '../../planches/scenes.ts'
import { BAC_A_SABLE } from '../bacs/bac.ts'
import { type FragmentLu, feuilleDuRendu, lireFragments } from '../lib/fragments.ts'

const SITE = join(import.meta.dirname, '..')
const DEPOT = join(SITE, '..')
const SORTIE = join(SITE, 'public/cadres/produit')
const DEMONSTRATION = join(DEPOT, 'planches/demonstration')
const BACS = join(SITE, 'bacs')
const PAQUET = join(DEPOT, 'packages/design')
const EDITORIAL = join(SITE, 'public/cadres/editorial')
const FRAGMENTS = join(SITE, 'fragments')
const FORMES = join(DEPOT, 'skills/katalyx-doc/formes')

const THEMES = ['clair', 'sombre'] as const

/** Échappe un texte pour un attribut ou un titre HTML. */
const echapper = (texte: string) =>
  texte.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** La racine du cadre, vue de la page d'un exemple : trois dossiers plus haut. */
const RACINE = '../../../'

/**
 * La page d'un exemple, dans `<cadre>/<composant>/<scène>/<réglage>/` : son contenu déjà rendu,
 * ses feuilles et ses scripts pris à la racine du cadre. Pas de `<base>`, qui détournerait les
 * ancres d'un fragment (le Sommaire) vers la racine.
 */
function pageDExemple({
  titre,
  racine,
  feuille,
  corps,
  contenu,
  classe,
  scripts,
}: {
  titre: string
  racine: Record<string, string>
  feuille: string
  corps?: Record<string, string>
  contenu: string
  classe: string
  scripts: string
}): string {
  const attributs = (a: Record<string, string> = {}) =>
    Object.entries(a)
      .map(([k, v]) => ` ${k}="${echapper(v)}"`)
      .join('')
  return `<!doctype html>
<html lang="fr"${attributs(racine)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${echapper(titre)}</title>
    <link rel="stylesheet" href="${RACINE}${feuille}" />
  </head>
  <body${attributs(corps)}>
    <div id="cadre"${classe ? ` class="${classe}"` : ''}>${contenu}</div>
    ${scripts}
  </body>
</html>
`
}

const ids = (dossier: string, suffixe: string) =>
  readdirSync(dossier)
    .filter((f) => f.endsWith(suffixe))
    .map((f) => f.slice(0, -suffixe.length))
    .sort()

/** Chaque Planche, chaque exemple de Modèle et chaque bac à sable, dans le registre du cadre. */
function registre(): string[] {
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
    `import { laScene, monter } from ${fichier(join(SITE, 'cadres/produit.tsx'))}`,
    'const registre = { planches, modeles, bacs }',
  ]
}

/** L'entrée du bundle du navigateur : le registre, puis le montage. */
const entree = () => [...registre(), 'monter(registre)', ''].join('\n')

/** L'entrée du rendu au build : le registre, et le HTML d'une scène. */
const entreeStatique = () =>
  [
    // La version « navigateur » du rendu serveur : sans les modules de Node, qu'un bundle ESM ne
    // sait pas requérir.
    "import { renderToString } from 'react-dom/server.browser'",
    ...registre(),
    'export function rendre(composant, scene) {',
    '  const { rendu, classe } = laScene(registre, composant, scene)',
    '  return { html: renderToString(rendu), classe }',
    '}',
    '',
  ].join('\n')

/** Les scènes qu'un exemple Produit peut citer : celles des Planches et des exemples de Modèle. */
function scenesProduit(): [composant: string, scene: string][] {
  const de = (composant: string, fichier: string) =>
    lireScenes(readFileSync(fichier, 'utf8')).map((sc): [string, string] => [composant, sc.nom])
  return [
    ...planchesDuDepot().flatMap((id) => de(id, join(DEPOT, 'planches', `${id}.planche.tsx`))),
    ...ids(DEMONSTRATION, '.exemple.tsx').flatMap((id) =>
      de(id, join(DEMONSTRATION, `${id}.exemple.tsx`)),
    ),
    ...ids(BACS, '.tsx').map((id): [string, string] => [id, BAC_A_SABLE]),
  ]
}

const OPTIONS_DU_BUNDLE = {
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  // `@katalyx/design/react` des exemples de Modèle : les sources du paquet, comme les Planches,
  // pour qu'une seule copie des Composants soit montée.
  alias: { '@katalyx/design/react': join(DEPOT, 'packages/design/src/react/index.ts') },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'error',
} as const

export async function construireLesCadres(): Promise<void> {
  rmSync(SORTIE, { recursive: true, force: true })
  mkdirSync(SORTIE, { recursive: true })
  const fichierEntree = join(SORTIE, 'entree.tsx')
  writeFileSync(fichierEntree, entree())
  await build({
    ...OPTIONS_DU_BUNDLE,
    entryPoints: [fichierEntree],
    outfile: join(SORTIE, 'produit.js'),
    minify: true,
  })
  // Le rendu de chaque scène au build, pour que l'exemple se voie sans JavaScript.
  writeFileSync(fichierEntree, entreeStatique())
  const statique = join(SORTIE, 'statique.mjs')
  await build({
    ...OPTIONS_DU_BUNDLE,
    entryPoints: [fichierEntree],
    outfile: statique,
    platform: 'node',
  })
  rmSync(fichierEntree)
  // Dans un processus à part : le planificateur de React y laisse un `MessagePort` ouvert, qui
  // garderait la construction en vie.
  const paires = scenesProduit()
  const fichierDesRendus = join(SORTIE, 'rendus.json')
  execFileSync(process.execPath, [
    '--input-type=module',
    '-e',
    `import { writeFileSync } from 'node:fs'
const { rendre } = await import(${JSON.stringify(pathToFileURL(statique).href)})
const paires = ${JSON.stringify(paires)}
writeFileSync(${JSON.stringify(fichierDesRendus)}, JSON.stringify(paires.map(([c, s]) => rendre(c, s))))
process.exit(0)`,
  ])
  const rendus = JSON.parse(readFileSync(fichierDesRendus, 'utf8')) as {
    html: string
    classe: string
  }[]
  rmSync(fichierDesRendus)
  for (const [i, [composant, scene]] of paires.entries()) {
    const { html, classe } = rendus[i] ?? { html: '', classe: '' }
    for (const theme of THEMES) {
      const dossier = join(SORTIE, composant, scene, theme)
      mkdirSync(dossier, { recursive: true })
      writeFileSync(
        join(dossier, 'index.html'),
        pageDExemple({
          titre: `Exemple Produit : ${composant}, ${scene}`,
          racine: { 'data-composant': composant, 'data-scene': scene },
          feuille: 'produit.css',
          corps: { 'data-theme': theme },
          contenu: html,
          classe,
          scripts: `<script type="module" src="${RACINE}produit.js"></script>`,
        }),
      )
    }
  }
  rmSync(statique)
  compiler('produit.css', join(SORTIE, 'produit.css'))
  // La feuille appelle ses polices à côté d'elle (`./polices/…`).
  cpSync(join(DEPOT, 'packages/design/polices'), join(SORTIE, 'polices'), { recursive: true })
}

const FICHIERS_DES_RENDUS = { écran: 'ecran', A4: 'a4', diapo: 'diapo' } as const
type RenduDeDocument = keyof typeof FICHIERS_DES_RENDUS

/** Compile une feuille d'entrée de `site/cadres/` par Tailwind. */
const compiler = (entree: string, sortie: string) =>
  execFileSync(
    join(DEPOT, 'node_modules/.bin/tailwindcss'),
    ['--input', join(SITE, 'cadres', entree), '--output', sortie],
    { cwd: DEPOT, stdio: 'pipe' },
  )

/** Les images d'un fragment web, à la racine du cadre, `srcset` compris : les siennes, et celles du paquet. */
const IMAGES_DU_WEB = /(\ssrc(?:set)?="|\d+w, )(images|motif|illustrations|logos)\//g

/** L'exemple web d'une Fiche : son balisage tel quel, avec la feuille d'un Support Éditorial web. */
function ecrireLExempleWeb(composant: string, fragment: FragmentLu): void {
  const dossier = join(EDITORIAL, composant, fragment.nom, 'web')
  mkdirSync(dossier, { recursive: true })
  writeFileSync(
    join(dossier, 'index.html'),
    pageDExemple({
      titre: `Exemple Éditorial : ${fragment.titre}`,
      racine: { 'data-composant': composant, 'data-scene': fragment.nom, 'data-rendu': 'web' },
      feuille: 'web.css',
      contenu: fragment.code.replace(IMAGES_DU_WEB, `$1${RACINE}$2/`),
      classe: '',
      scripts: `<script type="module" src="${RACINE}editorial.js"></script>`,
    }),
  )
}

export async function construireLeCadreEditorial(): Promise<void> {
  rmSync(EDITORIAL, { recursive: true, force: true })
  mkdirSync(join(EDITORIAL, 'formes'), { recursive: true })
  const editorial = readFileSync(join(PAQUET, 'editorial.css'), 'utf8')
  const composants = lireLesComposants(PAQUET)
  const logos = lireLesLogos(PAQUET)
  const illustrations = lireLesIllustrations(PAQUET)
  /** Les logos, les illustrations, les personnes, le Motif et le Clavier posés comme `katalyx-doc` le fait. */
  const poser = (html: string) => poserLesMarqueurs(html, { logos, illustrations }).html
  const supplement = readFileSync(join(SITE, 'cadres/editorial.css'), 'utf8')

  // Une feuille par rendu : celle d'un document A4 pour l'écran et l'A4, d'une présentation pour la
  // diapositive ; les polices servies à côté (`polices/`).
  for (const [rendu, fichier] of Object.entries(FICHIERS_DES_RENDUS) as [
    RenduDeDocument,
    string,
  ][]) {
    const css = feuille({
      editorial,
      format: rendu === 'diapo' ? 'presentation' : 'a4',
      police: (f) => `polices/${f}`,
      composants: composants.css,
    })
    writeFileSync(join(EDITORIAL, `${fichier}.css`), `${feuilleDuRendu(css, rendu)}\n${supplement}`)
  }
  writeFileSync(join(EDITORIAL, 'interactivite.js'), composants.js)
  cpSync(join(PAQUET, 'polices'), join(EDITORIAL, 'polices'), { recursive: true })
  cpSync(join(FRAGMENTS, 'images'), join(EDITORIAL, 'images'), { recursive: true })
  // Le web : sa feuille, et les images du paquet qu'un site sert à l'adresse de son choix.
  compiler('web.css', join(EDITORIAL, 'web.css'))
  for (const dossier of ['motif', 'illustrations', 'logos'])
    cpSync(join(PAQUET, dossier), join(EDITORIAL, dossier), { recursive: true })
  await build({
    entryPoints: [join(SITE, 'cadres/editorial.ts')],
    outfile: join(EDITORIAL, 'editorial.js'),
    bundle: true,
    format: 'esm',
    minify: true,
    logLevel: 'error',
  })

  // Chaque fragment dans chaque rendu, ses dessins posés comme `katalyx-doc` le fait.
  for (const composant of ids(FRAGMENTS, '.html'))
    for (const fragment of lireFragments(
      readFileSync(join(FRAGMENTS, `${composant}.html`), 'utf8'),
    )) {
      if (fragment.rendus?.includes('web')) {
        ecrireLExempleWeb(composant, fragment)
        continue
      }
      for (const [rendu, fichier] of Object.entries(FICHIERS_DES_RENDUS)) {
        const dossier = join(EDITORIAL, composant, fragment.nom, fichier)
        mkdirSync(dossier, { recursive: true })
        writeFileSync(
          join(dossier, 'index.html'),
          pageDExemple({
            titre: `Exemple Éditorial : ${fragment.titre}`,
            racine: {
              'data-composant': composant,
              'data-scene': fragment.nom,
              'data-rendu': fichier,
              ...(rendu === 'diapo' ? { 'data-k-format': 'presentation' } : {}),
              ...(rendu === 'diapo' && fragment.lecture ? { 'data-k-densite': 'lecture' } : {}),
            },
            feuille: `${fichier}.css`,
            // Les images d'un fragment sont à la racine du cadre (`images/`).
            contenu: poser(fragment.code).replace(/(\ssrc=")images\//g, `$1${RACINE}images/`),
            classe: '',
            // L'interactivité des Composants (`k-code`, Barre des statuts, Frise en direct), après
            // le fragment ; puis le cadre, qui réduit une page fixe et annonce sa hauteur.
            scripts: `<script src="${RACINE}interactivite.js"></script>\n    <script type="module" src="${RACINE}editorial.js"></script>`,
          }),
        )
      }
    }

  // Le document d'exemple de chaque Forme, tel que `katalyx-doc` le donne à l'écran (sans ses
  // polices embarquées : celles du cadre servent).
  for (const forme of readdirSync(FORMES).sort()) {
    const source = join(FORMES, forme, 'exemple.html')
    if (!existsSync(source)) continue
    const html = poser(readFileSync(source, 'utf8'))
    const presentation = /<html[^>]*data-k-format="presentation"/.test(html)
    const css = feuille({
      editorial,
      format: presentation ? 'presentation' : 'a4',
      police: (f) => `../polices/${f}`,
      composants: composants.css,
    })
    writeFileSync(
      join(EDITORIAL, 'formes', `${forme}.html`),
      injecter(html, css, composants.js) ?? html,
    )
  }
}

await construireLesCadres()
await construireLeCadreEditorial()
