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
    case 'dimension':
      return mesure(v as Mesure)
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
 * Le sombre s'applique par l'attribut `data-theme="sombre"` posé sur `<html>` (Choix du thème,
 * ADR 0011), et par `prefers-color-scheme` quand le choix est Système (pas d'attribut) : aucun flash
 * sans JavaScript. L'impression reste en clair quel que soit le thème.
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
    regle(':root', ['color-scheme: light;', ...declarations(clair)]),
    regle(':root[data-theme="sombre"]', ['color-scheme: dark;', ...change]),
    `@media (prefers-color-scheme: dark) {\n${regle(':root:not([data-theme="clair"])', ['color-scheme: dark;', ...change], '  ')}\n}`,
    reduites.length === 0
      ? ''
      : `@media (prefers-reduced-motion: reduce) {\n${regle(':root', reduites, '  ')}\n}`,
    `@media print {\n${regle(':root[data-theme],\n  :root:not([data-theme])', ['color-scheme: light;', ...retour], '  ')}\n}`,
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
 * plus rien. L'espacement, les points de rupture et les conteneurs restent ceux de Tailwind tant que
 * Produit n'a pas de rôles d'espacement (#31).
 */
const NAMESPACES_VIDES = [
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

/** Le nom Tailwind d'un rôle : `fond` → `--color-fond`, `police-titre` → `--font-titre`, `rayon` → `--radius-k`. */
function nomTailwind(j: Jeton): string | undefined {
  if (j.type === 'color') return `--color-${j.nom}`
  if (j.type === 'fontFamily') return `--font-${j.nom.replace(/^police-/, '')}`
  if (j.type === 'dimension' && j.nom === 'rayon') return '--radius-k'
  if (j.type === 'dimension' && j.nom.startsWith('rayon-')) return `--radius-${j.nom.slice(6)}`
  if (j.type === 'shadow') return `--shadow-${j.nom.replace(/^ombre-/, '')}`
  if (j.type === 'cubicBezier') return `--ease-${j.nom.replace(/^courbe-/, '')}`
  return undefined
}

/**
 * Le pont `@theme inline` vers les variables `--k-*` de `produit.css` : le sombre passe par les
 * variables, jamais par `@variant dark`. Le `@source` est porté par la feuille, dont il suit le
 * chemin (ADR 0014).
 */
export function tailwindCss(source: Source): string {
  const clair = source.appliquer({ declinaison: 'produit', theme: 'clair' })
  const alias = [...clair.values()]
    .filter((j) => !estPrimitif(j.nom))
    .flatMap((j) => {
      const nom = nomTailwind(j)
      return nom ? [`${nom}: var(--k-${j.nom});`] : []
    })
  return assembler([
    `/* ${ENTETE} À importer après produit.css. */`,
    '@source "./dist/react";',
    regle('@theme inline', [...NAMESPACES_VIDES.map((n) => `--${n}-*: initial;`), ...alias]),
  ])
}
