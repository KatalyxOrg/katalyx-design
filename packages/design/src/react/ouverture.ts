// Ce que la Fenêtre, la Confirmation et le Panneau partagent (ADR 0013) : à l'ouverture, retenir le
// déclencheur, ouvrir le `<dialog>` en modal s'il l'est, et donner le focus ; à la fermeture, fermer
// le `<dialog>` et rendre le focus au déclencheur. L'état ouvert vit chez l'appelant : Échap et le
// `cancel` natif passent par `onOpenChange(false)`, jamais par une fermeture que React ignorerait.
import { type KeyboardEvent, type RefObject, type SyntheticEvent, useLayoutEffect } from 'react'

const FOCALISABLES = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export interface Ouverture {
  /** Le `<dialog>` ou l'`<aside>` ouvert. */
  conteneur: RefObject<HTMLElement | null>
  /** Ouvre le `<dialog>` par `showModal()` : voile, reste de l'écran inerte. */
  modal: boolean
  /** Ce qui reçoit le focus à l'ouverture, avant tout le reste. */
  initialFocus?: RefObject<HTMLElement | null>
  /** Où chercher le premier élément focalisable, à défaut : le corps, puis le pied. */
  zones: RefObject<HTMLElement | null>[]
}

export function useOuverture({ conteneur, modal, initialFocus, zones }: Ouverture) {
  // Une seule fois par ouverture : le Composant n'est monté que tant qu'il est ouvert.
  useLayoutEffect(() => {
    const element = conteneur.current
    if (!element) return
    const declencheur =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (modal && element instanceof HTMLDialogElement && !element.open) element.showModal()
    const premier = zones
      .map((z) => z.current?.querySelector<HTMLElement>(FOCALISABLES))
      .find(Boolean)
    ;(initialFocus?.current ?? premier ?? element).focus()
    return () => {
      if (element instanceof HTMLDialogElement && element.open) element.close()
      const actif = document.activeElement
      const focusPerdu = !actif || actif === document.body || element.contains(actif)
      if (declencheur?.isConnected && focusPerdu) declencheur.focus()
    }
  }, [])
}

/** Échap ferme par l'appelant ; l'évènement ne remonte pas à une Fenêtre qui contiendrait celle-ci. */
export function echapFerme(fermer: () => void) {
  return (evenement: KeyboardEvent<HTMLElement>) => {
    if (evenement.key !== 'Escape' || evenement.defaultPrevented) return
    evenement.preventDefault()
    evenement.stopPropagation()
    fermer()
  }
}

/** Le `cancel` natif d'un `<dialog>` (Échap, geste retour) : annulé, puis confié à l'appelant. */
export function annulationFerme(fermer: () => void) {
  return (evenement: SyntheticEvent<HTMLDialogElement>) => {
    evenement.preventDefault()
    fermer()
  }
}
