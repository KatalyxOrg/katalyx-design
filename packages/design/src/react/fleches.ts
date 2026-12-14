// Le parcours aux flèches d'un groupe à un seul arrêt de Tab (Onglets, Choix segmenté) : les
// flèches passent à l'élément actif voisin, en boucle, Début et Fin vont aux extrêmes. Interne.
import { type KeyboardEvent, useState } from 'react'

const SUIVANT = ['ArrowRight', 'ArrowDown']
const PRECEDENT = ['ArrowLeft', 'ArrowUp']

/**
 * L'index où la touche mène, ou `undefined` si elle ne déplace rien. Les éléments désactivés sont
 * sautés ; Début et Fin vont au premier et au dernier actifs.
 */
export function indexVise(touche: string, courant: number, actifs: boolean[]): number | undefined {
  const n = actifs.length
  const ouverts = actifs.flatMap((a, i) => (a ? [i] : []))
  if (ouverts.length === 0) return undefined
  if (touche === 'Home') return ouverts[0]
  if (touche === 'End') return ouverts.at(-1)
  const pas = SUIVANT.includes(touche) ? 1 : PRECEDENT.includes(touche) ? -1 : 0
  if (pas === 0) return undefined
  for (let i = 1; i <= n; i++) {
    const j = (((courant + pas * i) % n) + n) % n
    if (actifs[j]) return j
  }
  return undefined
}

/**
 * Le `keydown` d'un élément du groupe : il donne le focus à l'élément visé (trouvé dans le parent
 * par `selecteur`) et le choisit.
 */
export function flechesChoisissent(
  courant: number,
  actifs: boolean[],
  choisir: (index: number) => void,
  selecteur: string,
) {
  return (evenement: KeyboardEvent<HTMLElement>) => {
    const vise = indexVise(evenement.key, courant, actifs)
    if (vise === undefined) return
    evenement.preventDefault()
    const elements = evenement.currentTarget.parentElement?.querySelectorAll<HTMLElement>(selecteur)
    elements?.[vise]?.focus()
    choisir(vise)
  }
}

/** Une valeur tenue par l'appelant (`value`), ou par le Composant à partir de `defaultValue`. */
export function useValeur<T>(
  value: T | undefined,
  defaultValue: T,
  onValueChange?: (valeur: T) => void,
): [T, (valeur: T) => void] {
  const [interne, setInterne] = useState(defaultValue)
  const controle = value !== undefined
  return [
    controle ? value : interne,
    (valeur: T) => {
      if (!controle) setInterne(valeur)
      onValueChange?.(valeur)
    },
  ]
}
