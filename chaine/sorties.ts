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
  /** Le woff2 complet, tous axes et tous glyphes, livré sans `@font-face` (#115). */
  complet?: boolean
  /** Le `unicode-range` d'une moitié du web, `-latin` ou `-reste` (#115). */
  plage?: string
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

/**
 * La plage d'une taille fluide (#109) : sa valeur au plus étroit à 360 px de large, au plus large à
 * 1280 px, et une droite entre les deux. La Fiche Typographie la documente.
 */
export const PLAGE_FLUIDE = { de: 360, a: 1280 }

const arrondi = (n: number) => Number(n.toFixed(4))

/** `clamp(min, a + b·vw, max)` en rem, d'après deux mesures en px. */
function clampFluide(min: Mesure, max: Mesure): string {
  const pente = (max.value - min.value) / (PLAGE_FLUIDE.a - PLAGE_FLUIDE.de)
  const origine = min.value - pente * PLAGE_FLUIDE.de
  const rem = (px: number) => `${arrondi(px / 16)}rem`
  return `clamp(${rem(min.value)}, ${rem(origine)} + ${arrondi(pente * 100)}vw, ${rem(max.value)})`
}

/** La valeur CSS d'un jeton, ou `undefined` s'il ne sort pas en variable. */
export function valeurCss(j: Jeton): string | undefined {
  const v = j.valeur
  switch (j.type) {
    case 'color':
      return couleurCss(v as { hex: string; alpha?: number })
    case 'dimension': {
      const m = v as Mesure
      if (j.min !== undefined) return clampFluide(j.min, m)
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
function declarations(
  jetons: Map<string, Jeton>,
  avant?: Map<string, Jeton>,
  valeurDe: (j: Jeton) => string | undefined = valeurCss,
): string[] {
  const lignes: string[] = []
  for (const j of jetons.values()) {
    if (estPrimitif(j.nom)) continue
    const valeur = valeurDe(j)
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

/**
 * Les `@font-face` : sur le web, les deux moitiés de chaque woff2 par `unicode-range` (le texte
 * français ne charge que `-latin`) ; à l'impression, les TTF statiques. Le woff2 complet n'en a pas.
 */
function fontFaces(polices: PoliceLivree[], variable: boolean, affichage: string): string[] {
  return polices
    .filter((p) => p.variable === variable && !p.complet)
    .map((p) =>
      regle('@font-face', [
        `font-family: "${p.famille}";`,
        `src: url("./polices/${p.fichier}") format("${variable ? 'woff2' : 'truetype'}");`,
        `font-style: ${p.style};`,
        `font-weight: ${p.graisse};`,
        ...(p.etirement ? [`font-stretch: ${p.etirement};`] : []),
        ...(p.plage ? [`unicode-range: ${p.plage};`] : []),
        `font-display: ${affichage};`,
      ]),
    )
}

/**
 * Le mouvement réduit (MOU-3) : les durées marquées `mouvement-reduit` tombent à 0, sans
 * modificateur de plus dans le resolver (ADR 0009).
 */
function mouvementReduit(jetons: Map<string, Jeton>): string {
  const reduites = [...jetons.values()]
    .filter((j) => !estPrimitif(j.nom) && j.type === 'duration' && j.katalyx['mouvement-reduit'])
    .map((j) => `--k-${j.nom}: 0s;`)
  return reduites.length === 0
    ? ''
    : `@media (prefers-reduced-motion: reduce) {\n${regle(':root', reduites, '  ')}\n}`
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
  '.si-clair {',
  '  display: var(--k-si-clair);',
  '}',
  '',
  '.si-sombre {',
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
    mouvementReduit(clair),
    `@media print {\n${regle(':root[data-theme],\n  :root:not([data-theme]),\n  [data-theme="sombre"]:not(:root)', ['color-scheme: light;', ...retour, ...SI_CLAIR], '  ')}\n}`,
  ])
}

// --- editorial.css ---------------------------------------------------------------------------------

/**
 * La feuille de `katalyx-doc`, autonome : les rôles d'Éditorial en clair et les instances statiques,
 * sans `@page` ni mise en page. Les rôles qui ne valent que sur le web n'y entrent pas.
 */
export function editorialCss(source: Source, polices: PoliceLivree[]): string {
  const clair = source.appliquer({ declinaison: 'editorial', theme: 'clair' })
  const imprimables = new Map([...clair].filter(([, j]) => j.katalyx.rendu !== 'web'))
  return assembler([
    `/* ${ENTETE} */`,
    ...fontFaces(polices, false, 'block'),
    regle(':root', ['color-scheme: light;', ...declarations(imprimables)]),
  ])
}

// --- editorial-web.css -----------------------------------------------------------------------------

/**
 * La feuille d'un Support Éditorial web (#109) : les rôles d'Éditorial, rendu web compris, et les
 * woff2 variables en `swap`, comme `produit.css`. Une police chargée par le framework
 * (`next/font/local`, qui renomme la famille) prend la place du rôle par `--k-police-<rôle>-chargee`,
 * posée sur `<html>` ; sans elle, le rôle retombe sur la famille des `@font-face`. La famille du
 * paquet suit toujours la chargée : un glyphe hors de `-latin` y trouve `-reste` (#115). Comme
 * `produit.css`, elle pose sur `body` le fond, le texte, la police, la taille et l'interligne.
 */
const BASE_WEB = [
  '@layer base {',
  '  body {',
  '    background-color: var(--k-fond);',
  '    color: var(--k-texte);',
  '    font-family: var(--k-police-texte);',
  '    font-size: var(--k-taille-texte-web);',
  '    line-height: var(--k-interligne-corps);',
  '  }',
  '}',
].join('\n')

/** Les rôles d'Éditorial qu'un Support web reçoit : sans ceux des seuls documents (#141, ADR 0021). */
const rolesDuWeb = (source: Source) =>
  new Map(
    [...source.appliquer({ declinaison: 'editorial', theme: 'clair' })].filter(
      ([, j]) => j.katalyx.rendu !== 'document',
    ),
  )

export function editorialWebCss(source: Source, polices: PoliceLivree[]): string {
  const clair = rolesDuWeb(source)
  const valeur = (j: Jeton) =>
    j.type === 'fontFamily'
      ? `var(--k-${j.nom}-chargee, ${valeurCss(j)}), ${valeurCss(j)}`
      : valeurCss(j)
  return assembler([
    `/* ${ENTETE} */`,
    ...fontFaces(polices, true, 'swap'),
    regle(':root', ['color-scheme: light;', ...declarations(clair, undefined, valeur)]),
    BASE_WEB,
    mouvementReduit(clair),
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
  // La pente du X (#149) : `-skew-x-pente` incline un bloc comme le Bandeau.
  if (j.nom === 'pente') return '--skew-pente'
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

/** Les alias `@theme inline` d'un pont : le nom Tailwind de chaque rôle, et l'interligne de sa taille. */
function alias(
  jetons: Map<string, Jeton>,
  nommer: (j: Jeton) => string | undefined,
  interligneDe: Record<string, string>,
): string[] {
  return [...jetons.values()]
    .filter((j) => !estPrimitif(j.nom))
    .flatMap((j) => {
      const nom = nommer(j)
      if (!nom) return []
      // Le crénage est un nombre sans unité, comme dans la source et dans Éditorial : `em` n'est
      // posé qu'ici, au pont, pour que `tracking-titre` reste relatif à la taille du texte.
      const valeur = nom.startsWith('--tracking-')
        ? `calc(var(--k-${j.nom}) * 1em)`
        : `var(--k-${j.nom})`
      const interligne = nom.startsWith('--text-')
        ? interligneDe[nom.slice('--text-'.length)]
        : undefined
      if (nom.startsWith('--text-') && !interligne)
        throw new Error(`${j.nom} : aucun interligne pour sa taille (#51)`)
      return [
        `${nom}: ${valeur};`,
        ...(interligne ? [`${nom}--line-height: var(--k-interligne-${interligne});`] : []),
      ]
    })
}

const THEME_VIDE = [
  '--spacing: initial;',
  ...NAMESPACES_VIDES.map((n) => `--${n}-*: initial;`),
  // Le cran zéro, hors de l'échelle : sans lui, `m-0`, `p-0` et `inset-0` ne produisent rien.
  '--spacing-0: 0px;',
]

/**
 * La feuille unique d'un Support Produit (récit 68, ADR 0014) : elle importe Tailwind et
 * `produit.css`, puis pose le pont `@theme inline` vers les variables `--k-*`. Le sombre passe par
 * les variables, jamais par `@variant dark`. Le `@source` est porté par la feuille, dont il suit le
 * chemin.
 */
export function tailwindCss(source: Source): string {
  const clair = source.appliquer({ declinaison: 'produit', theme: 'clair' })
  return assembler([
    `/* ${ENTETE} La seule feuille qu'un Support Produit importe : elle porte Tailwind et produit.css. */`,
    '@import "tailwindcss";',
    '@import "./produit.css";',
    '@source "./dist/react";',
    regle('@theme inline', [
      ...THEME_VIDE,
      ...alias(clair, nomTailwind, INTERLIGNE_DE_LA_TAILLE),
      ...ROTATION,
    ]),
  ])
}

// --- tailwind-editorial.css ------------------------------------------------------------------------

/**
 * L'interligne de chaque taille web d'Éditorial, d'après la colonne « Web » de la Fiche
 * Typographie. Le texte courant prend le nom de Produit, `text-corps`.
 */
const INTERLIGNE_DE_LA_TAILLE_WEB: Record<string, string> = {
  legende: 'corps',
  corps: 'corps',
  cellule: 'corps',
  chapo: 'corps',
  'titre-3': 'titre',
  'titre-2': 'titre',
  'titre-1': 'serre',
  chiffre: 'serre',
}

/**
 * Le nom Tailwind d'un rôle Éditorial (#109) : ceux du pont Produit ; les tailles du seul rendu web,
 * sans leur suffixe ; l'intervalle de section en `section` et `section-ample`. Les tailles de
 * l'impression et de la diapositive, la marge de page, les épaisseurs et la largeur du logo n'ont
 * pas d'utilitaire : la feuille de `katalyx-doc` les emploie.
 */
function nomTailwindEditorial(j: Jeton): string | undefined {
  if (j.type === 'dimension' && j.nom.startsWith('taille-'))
    return j.katalyx.rendu === 'web'
      ? `--text-${j.nom.slice(7, -'-web'.length).replace(/^texte$/, 'corps')}`
      : undefined
  if (j.type === 'dimension' && j.nom.startsWith('intervalle-'))
    return `--spacing-${j.nom.slice('intervalle-'.length)}`
  return nomTailwind(j)
}

/**
 * La feuille unique d'un Support Éditorial web (#109) : Tailwind, `editorial-web.css`, puis le pont
 * `@theme inline`, avec les namespaces vidés et l'espacement par cran comme en Produit. Sans
 * `@source` : aucun Composant React Éditorial (ADR 0016).
 */
export function tailwindEditorialCss(source: Source): string {
  const clair = rolesDuWeb(source)
  return assembler([
    `/* ${ENTETE} La seule feuille qu'un Support Éditorial web importe : elle porte Tailwind et editorial-web.css. */`,
    '@import "tailwindcss";',
    '@import "./editorial-web.css";',
    regle('@theme inline', [
      ...THEME_VIDE,
      ...alias(clair, nomTailwindEditorial, INTERLIGNE_DE_LA_TAILLE_WEB),
    ]),
  ])
}
