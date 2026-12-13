// Les règles du design system telles que le paquet les livre : `niveaux.json`, écrit par
// `pnpm design:tokens` depuis les trois `regles.md` (la doc n'est pas dans un Support), et les
// plugins GritQL de `plugins/{css,js}/<identifiant>.grit`. Une règle de la partie `socle` vaut pour
// tout Support ; une règle d'une Déclinaison, pour les Supports de cette Déclinaison seulement.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** `src/garde-fous` et `dist/garde-fous` sont à la même profondeur : ce chemin vaut pour les deux. */
const SOURCES = join(import.meta.dirname, '../../src/garde-fous')
export const DOSSIER_PLUGINS = join(SOURCES, 'plugins')
const NIVEAUX = join(SOURCES, 'niveaux.json')
const LANGAGES = ['css', 'js'] as const

export const DECLINAISONS = ['editorial', 'produit'] as const
export type Declinaison = (typeof DECLINAISONS)[number]

export interface Regle {
  niveau: string
  verificateurs: string[]
  /** `socle`, `editorial` ou `produit`. */
  partie: string
}

export type Regles = Map<string, Regle>

export function lireRegles(): Regles {
  return new Map(Object.entries(JSON.parse(readFileSync(NIVEAUX, 'utf8')) as Record<string, Regle>))
}

export interface Plugin {
  identifiant: string
  langage: (typeof LANGAGES)[number]
  chemin: string
}

/** Tous les plugins livrés, triés par langage puis par identifiant. */
export function plugins(dossier = DOSSIER_PLUGINS): Plugin[] {
  return LANGAGES.flatMap((langage) => {
    const ici = join(dossier, langage)
    if (!existsSync(ici)) return []
    return readdirSync(ici)
      .filter((f) => f.endsWith('.grit'))
      .sort()
      .map((f) => ({ identifiant: f.slice(0, -'.grit'.length), langage, chemin: join(ici, f) }))
  })
}

/** Les plugins qui jugent un Support de cette Déclinaison : ceux du Socle et les siens. */
export function pluginsActifs(declinaison: Declinaison, regles = lireRegles()): Plugin[] {
  return plugins().filter((p) => {
    const partie = regles.get(p.identifiant)?.partie
    return partie === 'socle' || partie === declinaison
  })
}

/** Les identifiants des règles actives pour cette Déclinaison, triés. */
export const reglesActives = (declinaison: Declinaison, regles = lireRegles()) =>
  [...new Set(pluginsActifs(declinaison, regles).map((p) => p.identifiant))].sort()
