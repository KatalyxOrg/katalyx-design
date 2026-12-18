// Les feuilles du paquet (ADR 0009, 0014), une fonction par sortie : `produit.css` (les variables
// `--k-*` de Produit, en clair puis ce qui change en sombre, avec les `@font-face` des woff2
// variables), `tailwind.css` (le pont `@theme inline`) et `editorial.css` (autonome, avec les
// `@font-face` des instances statiques). Toutes les couleurs sortent en hex. Les fonctions de valeur
// et de règle sont copiées de la chaîne de Kather.
import { couleurCss } from './controles.ts'
import { estPrimitif, type Jeton, type Source } from './lire.ts'

export const ENTETE =
  'Généré par `pnpm design:tokens` depuis tokens/ (ADR 0009) : ne pas modifier à la main.'

interface Mesure {
  value: number
  unit: string
}

/** Une police livrée, telle que le manifeste du script `polices` la décrit. */
export interface PoliceLivree {
  fichier: string
  famille: string
  style: 'normal' | 'italic'
  /** `400`, ou une plage `200 800` pour une police variable. */
  graisse: string
  /** `75% 100%` pour une police variable qui a l'axe `wdth`. */
  etirement?: string
  variable: boolean
}

// --- Valeurs ---------------------------------------------------------------------------------------

const familles = (f: string[]) => f.map((n) => (/\s/.test(n) ? `"${n}"` : n)).join(', ')

const mesure = (m: Mesure) => (m.value === 0 ? '0' : `${m.value}${m.unit}`)
/** Une durée nulle garde son unité : `0` seul n'est pas un temps CSS valide. */
const duree = (m: Mesure) => (m.value === 0 ? '0s' : `${m.value}${m.unit}`)

interface Ombre {
  color: { hex: string; alpha?: number }
  offsetX: Mesure
  offsetY: Mesure
  blur: Mesure
  spread: Mesure
  inset?: boolean
}

const ombreCss = (o: Ombre) =>
  `${o.inset ? 'inset ' : ''}${[o.offsetX, o.offsetY, o.blur, o.spread].map(mesure).join(' ')} ${couleurCss(o.color)}`

/** La valeur CSS d'un jeton, ou `undefined` s'il ne sort pas en variable. */
export function valeurCss(j: Jeton): string | undefined {
  const v = j.valeur
  switch (j.type) {
    case 'color':
      return couleurCss(v as { hex: string; alpha?: number })
    case 'dimension': {
      const m = v as Mesure
      // 16 px font 1 rem : la taille de texte de base du navigateur.
      return j.katalyx.unite === 'rem' && m.unit === 'px'
        ? mesure({ value: m.value / 16, unit: 'rem' })
        : mesure(m)
    }
    case 'duration':
      return duree(v as Mesure)
    case 'shadow': {
      // Une liste vide d'ombres est l'absence d'ombre : l'ombre du flottant en sombre (ELE-1).
      const ombres = Array.isArray(v) ? v : [v]
      return ombres.length === 0 ? 'none' : ombres.map(ombreCss).join(', ')
    }
    case 'fontWeight':
      return String(v)
    case 'cubicBezier':
      return `cubic-bezier(${(v as number[]).join(', ')})`
    case 'fontFamily':
      return familles(v as string[])
    case 'number':
      return String(v)
    case 'string':
      return String(v)
    default:
      return undefined
  }
}

/** Les déclarations `--k-*` des rôles ; avec `avant`, seulement celles qui en diffèrent. */
function declarations(jetons: Map<string, Jeton>, avant?: Map<string, Jeton>): string[] {
  const lignes: string[] = []
  for (const j of jetons.values()) {
    if (estPrimitif(j.nom)) continue
    const valeur = valeurCss(j)
    if (valeur === undefined) continue
    const precedente = avant?.get(j.nom)
    if (precedente && valeurCss(precedente) === valeur) continue
    lignes.push(`--k-${j.nom}: ${valeur};`)
  }
  return lignes
}

const regle = (selecteur: string, lignes: string[], retrait = '') =>
  lignes.length === 0
    ? ''
    : `${retrait}${selecteur} {\n${lignes.map((l) => `${retrait}  ${l}`).join('\n')}\n${retrait}}`

const assembler = (blocs: string[]) => `${blocs.filter(Boolean).join('\n\n')}\n`

function fontFaces(polices: PoliceLivree[], variable: boolean, affichage: string): string[] {
  return polices
    .filter((p) => p.variable === variable)
    .map((p) =>
      regle('@font-face', [
        `font-family: "${p.famille}";`,
        `src: url("./polices/${p.fichier}") format("${variable ? 'woff2' : 'truetype'}");`,
        `font-style: ${p.style};`,
        `font-weight: ${p.graisse};`,
        ...(p.etirement ? [`font-stretch: ${p.etirement};`] : []),
        `font-display: ${affichage};`,
      ]),
    )
}

// --- produit.css -----------------------------------------------------------------------------------

/**
 * Ce que `produit.css` pose sur `body` (#44), dans la couche `base` de Tailwind : un Support qui
 * n'importe que la feuille a déjà le fond, le texte, la police et l'interligne de Produit, et ses
 * classes les remplacent. Un bloc sous `data-theme` (#52) repose la couleur du texte : le texte
 * hérité est calculé dans le thème de la page.
 */
const BASE = [
  '@layer base {',
  '  body {',
  '    background-color: var(--k-fond);',
  '    color: var(--k-texte);',
  '    font-family: var(--k-police-texte);',
  '    line-height: var(--k-interligne-corps);',
  '  }',
  '',
  '  [data-theme]:not(:root) {',
  '    color: var(--k-texte);',
  '  }',
  '}',
].join('\n')

/**
 * Ce qui ne se montre que dans un thème (#100) : la version noire du logo en clair, la blanche en
 * sombre. Chaque thème pose deux variables qui s'héritent comme ses rôles, donc le bloc le plus
 * proche l'emporte, `data-theme` compris : `none` masque, `initial` rend la variable invalide et
 * `display` retombe à sa valeur ordinaire. Hors de toute couche, pour qu'une classe de Tailwind
 * (`block`, `hidden`) ne rouvre jamais la version de l'autre thème.
 */
const SI_CLAIR = ['--k-si-sombre: none;', '--k-si-clair: initial;']
const SI_SOMBRE = ['--k-si-clair: none;', '--k-si-sombre: initial;']
const SELON_LE_THEME = [
  '.k-si-clair {',
  '  display: var(--k-si-clair);',
  '}',
  '',
  '.k-si-sombre {',
  '  display: var(--k-si-sombre);',
  '}',
].join('\n')

/**
 * Le sombre s'applique par l'attribut `data-theme="sombre"` posé sur `<html>` (Choix du thème,
 * ADR 0011), et par `prefers-color-scheme` quand le choix est Système (pas d'attribut) : aucun flash
 * sans JavaScript. L'attribut posé sur un bloc (#52) y force son thème, quel que soit celui de la
 * page : un aperçu d'e-mail reste en clair (`data-theme="clair"`) dans une page sombre.
 * L'impression reste en clair quel que soit le thème.
 */
export function produitCss(source: Source, polices: PoliceLivree[]): string {
  const clair = source.appliquer({ declinaison: 'produit', theme: 'clair' })
  const sombre = source.appliquer({ declinaison: 'produit', theme: 'sombre' })
  const change = declarations(sombre, clair)
  const redefinis = new Set(change.map((l) => l.slice(0, l.indexOf(':'))))
  const retour = declarations(clair).filter((l) => redefinis.has(l.slice(0, l.indexOf(':'))))
  // Le mouvement réduit (MOU-3) : les durées marquées `mouvement-reduit` tombent à 0, sans
  // modificateur de plus dans le resolver (ADR 0009).
  const reduites = [...clair.values()]
    .filter((j) => !estPrimitif(j.nom) && j.type === 'duration' && j.katalyx['mouvement-reduit'])
    .map((j) => `--k-${j.nom}: 0s;`)
  return assembler([
    `/* ${ENTETE} */`,
    ...fontFaces(polices, true, 'swap'),
    regle(':root', ['color-scheme: light;', ...declarations(clair), ...SI_CLAIR]),
    regle(':root[data-theme="sombre"]', ['color-scheme: dark;', ...change, ...SI_SOMBRE]),
    `@media (prefers-color-scheme: dark) {\n${regle(':root:not([data-theme="clair"])', ['color-scheme: dark;', ...change, ...SI_SOMBRE], '  ')}\n}`,
    regle('[data-theme="clair"]:not(:root)', ['color-scheme: light;', ...retour, ...SI_CLAIR]),
    regle('[data-theme="sombre"]:not(:root)', ['color-scheme: dark;', ...change, ...SI_SOMBRE]),
    BASE,
    SELON_LE_THEME,
    reduites.length === 0
      ? ''
      : `@media (prefers-reduced-motion: reduce) {\n${regle(':root', reduites, '  ')}\n}`,
    `@media print {\n${regle(':root[data-theme],\n  :root:not([data-theme]),\n  [data-theme="sombre"]:not(:root)', ['color-scheme: light;', ...retour, ...SI_CLAIR], '  ')}\n}`,
  ])
}

// --- editorial.css ---------------------------------------------------------------------------------

/** Autonome : les rôles d'Éditorial en clair et les instances statiques, sans `@page` ni mise en page. */
export function editorialCss(source: Source, polices: PoliceLivree[]): string {
  const clair = source.appliquer({ declinaison: 'editorial', theme: 'clair' })
  return assembler([
    `/* ${ENTETE} */`,
    ...fontFaces(polices, false, 'block'),
    regle(':root', ['color-scheme: light;', ...declarations(clair)]),
  ])
}

// --- tailwind.css ----------------------------------------------------------------------------------

/**
 * Les namespaces de Tailwind vidés : une classe de la palette par défaut (`bg-blue-500`) ne produit
 * plus rien. L'espacement est l'échelle du Socle, par son cran (`p-4` = `espace-4`, 16 px, #31) ;
 * les points de rupture et les conteneurs restent ceux de Tailwind.
 */
const NAMESPACES_VIDES = [
  'spacing',
  'color',
  'font',
  'font-weight',
  'text',
  'tracking',
  'leading',
  'radius',
  'shadow',
  'inset-shadow',
  'drop-shadow',
  'text-shadow',
  'blur',
  'ease',
  'animate',
]

/**
 * Les rôles d'espacement qui ne sont pas un cran : un nom court, pour `h-controle`, `h-ligne`,
 * `min-h-cible`. Tout nom `--spacing-<nom>` crée une classe de plus dans chaque utilitaire
 * d'espacement : la liste reste courte.
 */
const ESPACEMENTS_NOMMES: Record<string, string> = {
  'hauteur-controle': 'controle',
  'hauteur-ligne': 'ligne',
  'cible-minimale': 'cible',
}

/** Le nom Tailwind d'un rôle : `fond` → `--color-fond`, `police-titre` → `--font-titre`, `rayon` → `--radius-k`. */
function nomTailwind(j: Jeton): string | undefined {
  if (j.type === 'color') return `--color-${j.nom}`
  if (j.type === 'fontFamily') return `--font-${j.nom.replace(/^police-/, '')}`
  if (j.type === 'fontWeight') return `--font-weight-${j.nom.replace(/^graisse-/, '')}`
  if (j.type === 'number' && j.nom.startsWith('interligne-')) return `--leading-${j.nom.slice(11)}`
  if (j.type === 'number' && j.nom.startsWith('crenage-')) return `--tracking-${j.nom.slice(8)}`
  if (j.type === 'dimension' && j.nom.startsWith('espace-')) return `--spacing-${j.nom.slice(7)}`
  if (j.type === 'dimension' && j.nom in ESPACEMENTS_NOMMES)
    return `--spacing-${ESPACEMENTS_NOMMES[j.nom]}`
  if (j.type === 'dimension' && j.nom.startsWith('taille-')) return `--text-${j.nom.slice(7)}`
  if (j.type === 'dimension' && j.nom === 'rayon') return '--radius-k'
  if (j.type === 'dimension' && j.nom.startsWith('rayon-')) return `--radius-${j.nom.slice(6)}`
  if (j.type === 'shadow') return `--shadow-${j.nom.replace(/^ombre-/, '')}`
  if (j.type === 'cubicBezier') return `--ease-${j.nom.replace(/^courbe-/, '')}`
  return undefined
}

/**
 * L'interligne de chaque taille de texte (#51), d'après la colonne « Interface dense » de la Fiche
 * Typographie : `text-corps` pose aussi `line-height`, comme les tailles de Tailwind qu'il remplace.
 * Un `leading-*` à côté l'emporte toujours.
 */
const INTERLIGNE_DE_LA_TAILLE: Record<string, string> = {
  legende: 'corps',
  corps: 'corps',
  chapo: 'corps',
  'titre-3': 'sous-titre',
  'titre-2': 'titre',
  'titre-1': 'titre',
  chiffre: 'serre',
}

/**
 * La seule animation de Produit : la rotation de l'indicateur de chargement du Bouton (#31). Une
 * boucle n'est pas une transition : elle n'a pas de rôle de durée. Le Composant la coupe en
 * mouvement réduit (`motion-safe:`).
 */
const ROTATION = [
  '--animate-tourner: tourner 1s linear infinite;',
  '@keyframes tourner {',
  '  to {',
  '    transform: rotate(360deg);',
  '  }',
  '}',
]

/**
 * La feuille unique d'un Support Produit (récit 68, ADR 0014) : elle importe Tailwind et
 * `produit.css`, puis pose le pont `@theme inline` vers les variables `--k-*`. Le sombre passe par
 * les variables, jamais par `@variant dark`. Le `@source` est porté par la feuille, dont il suit le
 * chemin.
 */
export function tailwindCss(source: Source): string {
  const clair = source.appliquer({ declinaison: 'produit', theme: 'clair' })
  const alias = [...clair.values()]
    .filter((j) => !estPrimitif(j.nom))
    .flatMap((j) => {
      const nom = nomTailwind(j)
      if (!nom) return []
      // Le crénage est un nombre sans unité, comme dans la source et dans Éditorial : `em` n'est
      // posé qu'ici, au pont, pour que `tracking-titre` reste relatif à la taille du texte.
      const valeur = nom.startsWith('--tracking-')
        ? `calc(var(--k-${j.nom}) * 1em)`
        : `var(--k-${j.nom})`
      const interligne = nom.startsWith('--text-')
        ? INTERLIGNE_DE_LA_TAILLE[nom.slice('--text-'.length)]
        : undefined
      if (nom.startsWith('--text-') && !interligne)
        throw new Error(`${j.nom} : aucun interligne dans INTERLIGNE_DE_LA_TAILLE (#51)`)
      return [
        `${nom}: ${valeur};`,
        ...(interligne ? [`${nom}--line-height: var(--k-interligne-${interligne});`] : []),
      ]
    })
  return assembler([
    `/* ${ENTETE} La seule feuille qu'un Support Produit importe : elle porte Tailwind et produit.css. */`,
    '@import "tailwindcss";',
    '@import "./produit.css";',
    '@source "./dist/react";',
    regle('@theme inline', [
      '--spacing: initial;',
      ...NAMESPACES_VIDES.map((n) => `--${n}-*: initial;`),
      // Le cran zéro, hors de l'échelle : sans lui, `m-0`, `p-0` et `inset-0` ne produisent rien.
      '--spacing-0: 0px;',
      ...alias,
      ...ROTATION,
    ]),
  ])
}
