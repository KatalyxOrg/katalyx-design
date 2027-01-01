// La source des jetons (ADR 0009) lue par Terrazzo : le resolver DTCG 2025.10 de `tokens/`, le set
// du Socle puis les modificateurs `declinaison` et `theme`, appliqués par permutation. Terrazzo fait
// la lecture, la validation et la résolution des alias ; les sorties sont écrites par `sorties.ts`.
// Copié de la chaîne de Kather (`packages/design/src/chaine/lire.ts`) puis adapté.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, parse, type TokenNormalized } from '@terrazzo/parser'

export const RESOLVER = 'katalyx.resolver.json'
export const EXTENSION = 'fr.katalyx.design'

export type Declinaison = 'editorial' | 'produit'
export type Theme = 'clair' | 'sombre'
export interface Permutation {
  declinaison: Declinaison
  theme: Theme
}

/**
 * Les permutations qui n'ont pas de sens et ne sont jamais émises : Éditorial n'a que le clair
 * (ADR 0002). `appliquer` les refuse.
 */
export const PERMUTATIONS_EXCLUES: readonly Permutation[] = [
  { declinaison: 'editorial', theme: 'sombre' },
]

export const estExclue = (p: Permutation) =>
  PERMUTATIONS_EXCLUES.some((e) => e.declinaison === p.declinaison && e.theme === p.theme)

export interface Paire {
  /** Un jeton, une pile de jetons (calque sur un fond) ou un littéral `#rrggbb`. */
  sur: string | string[]
  min: number
}

/** Ce que les sorties et les contrôles lisent d'un jeton. */
export interface Jeton {
  nom: string
  type: string
  valeur: unknown
  description?: string
  /** L'extension `fr.katalyx.design` : `usage`, `eviter`, `contraste`, `mouvement-reduit`. */
  katalyx: {
    usage?: string
    eviter?: string
    contraste?: Paire[]
    /** Une durée qui tombe à 0 en mouvement réduit (`prefers-reduced-motion: reduce`). */
    'mouvement-reduit'?: boolean
    /**
     * L'unité de sortie d'un rôle : `rem` pour une taille de texte en px (elle suit l'agrandissement
     * du navigateur, WCAG 1.4.4). Le crénage reste un nombre sans unité, que le pont Tailwind
     * multiplie par `1em`.
     */
    unite?: 'rem'
    /**
     * Un rôle d'une seule famille de rendus : `web` (#109), hors de `editorial.css`, la feuille de
     * `katalyx-doc` ; `document` (#141), hors des feuilles du web.
     */
    rendu?: 'web' | 'document'
    /**
     * Le primitif d'où part une taille fluide (#109) : sa valeur au plus étroit, la `$value` étant
     * celle au plus large. Le rôle sort en `clamp()`.
     */
    fluide?: string
  }
  /** Le jeton dont il est l'alias (`couleur.neutre.950`), s'il en est un. */
  alias?: string
  /**
   * La valeur au plus étroit d'un rôle fluide : celle du primitif que nomme `fluide`, telle que la
   * source l'écrit. Les contrôles vérifient qu'elle est une dimension en px, sous la `$value`.
   */
  min?: { value: number; unit: string }
}

export interface Source {
  /** Les jetons d'une permutation, dans l'ordre de la source. Refuse une permutation exclue. */
  appliquer: (permutation: Permutation) => Map<string, Jeton>
  /** Les fichiers JSON de la source, par nom, tels qu'écrits (pour les contrôles de la source). */
  fichiers: Map<string, unknown>
  /** Les fichiers de chaque contexte des modificateurs : `theme.sombre` → `['produit-sombre…']`. */
  contextes: Map<string, string[]>
}

/**
 * Les chemins des jetons (les nœuds qui portent un `$value`) d'un groupe DTCG tel qu'écrit, en
 * profondeur et dans l'ordre du fichier. Le seul parcours de la source brute de la chaîne.
 */
export function jetonsDe(noeud: unknown, chemin: string[] = []): string[] {
  if (!noeud || typeof noeud !== 'object') return []
  if ('$value' in noeud) return [chemin.join('.')]
  return Object.entries(noeud)
    .filter(([cle]) => !cle.startsWith('$'))
    .flatMap(([cle, enfant]) => jetonsDe(enfant, [...chemin, cle]))
}

/** L'ordre des jetons dans les fichiers de la source, parcourus en profondeur. */
const ordre = (fichiers: unknown[]): string[] => [...new Set(fichiers.flatMap((f) => jetonsDe(f)))]

export async function lireSource(dossier: string): Promise<Source> {
  const chemin = join(dossier, RESOLVER)
  const texte = readFileSync(chemin, 'utf8')
  const config = defineConfig({}, { cwd: pathToFileURL(`${dossier}/`) })
  const { resolver } = await parse([{ src: texte, filename: pathToFileURL(chemin) }], { config })
  const definition = JSON.parse(texte) as {
    sets: Record<string, { sources: { $ref: string }[] }>
    modifiers: Record<string, { contexts: Record<string, { $ref: string }[]> }>
  }
  const fichiers = new Map<string, unknown>()
  const lire = (ref: string) => {
    const nom = ref.replace(/^\.\//, '')
    if (!fichiers.has(nom)) fichiers.set(nom, JSON.parse(readFileSync(join(dossier, nom), 'utf8')))
    return nom
  }
  const contextes = new Map<string, string[]>()
  const socle: string[] = Object.values(definition.sets).flatMap((s) =>
    s.sources.map((r) => lire(r.$ref)),
  )
  for (const [modificateur, m] of Object.entries(definition.modifiers))
    for (const [contexte, refs] of Object.entries(m.contexts))
      contextes.set(
        `${modificateur}.${contexte}`,
        refs.map((r) => lire(r.$ref)),
      )
  // L'ordre d'une permutation : le Socle, puis les fichiers de ses contextes.
  const rangDe = (p: Permutation) => {
    const noms = [
      ...socle,
      ...(contextes.get(`declinaison.${p.declinaison}`) ?? []),
      ...(contextes.get(`theme.${p.theme}`) ?? []),
    ]
    return new Map(ordre(noms.map((n) => fichiers.get(n))).map((nom, i) => [nom, i]))
  }

  const cache = new Map<string, Map<string, Jeton>>()
  const appliquer = (permutation: Permutation) => {
    if (estExclue(permutation))
      throw new Error(
        `permutation exclue (${permutation.declinaison}, ${permutation.theme}) : jamais émise`,
      )
    const entree = { declinaison: permutation.declinaison, theme: permutation.theme }
    const cle = JSON.stringify(entree)
    const deja = cache.get(cle)
    if (deja) return deja
    const jetons = resolver.apply(entree) as Record<string, TokenNormalized>
    const rang = rangDe(permutation)
    const tries = Object.values(jetons).sort(
      (a, b) =>
        (rang.get(a.id) ?? Infinity) - (rang.get(b.id) ?? Infinity) || a.id.localeCompare(b.id),
    )
    const resultat = new Map(
      tries.map((t) => {
        const katalyx = ((t.$extensions as Record<string, unknown> | undefined)?.[EXTENSION] ??
          {}) as Jeton['katalyx']
        const depart = katalyx.fluide === undefined ? undefined : jetons[katalyx.fluide]
        return [
          t.id,
          {
            nom: t.id,
            type: t.$type,
            valeur: t.$value,
            description: t.$description,
            katalyx,
            alias: typeof t.aliasOf === 'string' ? t.aliasOf : undefined,
            ...(depart ? { min: depart.$value as Jeton['min'] } : {}),
          },
        ]
      }),
    )
    cache.set(cle, resultat)
    return resultat
  }
  return { appliquer, fichiers, contextes }
}

/**
 * Un jeton primitif du Socle, qui ne sort jamais en variable : une Déclinaison le choisit par un
 * rôle. Une famille par Fondation qui porte des valeurs brutes.
 */
export const FAMILLES_PRIMITIVES = [
  'couleur',
  'police',
  'dimension',
  'graisse',
  'interligne',
  'crenage',
  'ombre',
  'duree',
  'courbe',
  'pente',
] as const
const PRIMITIF = new RegExp(`^(${FAMILLES_PRIMITIVES.join('|')})\\.`)
export const estPrimitif = (nom: string) => PRIMITIF.test(nom)
