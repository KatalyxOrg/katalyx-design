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

/** Les flottants de Base UI, leurs gardes de focus, et les annonces de sonner. */
const FLOTTANTS = '[data-base-ui-portal], [data-base-ui-focus-guard], [data-sonner-toaster]'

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

/** Les modales ouvertes, la dernière au-dessus : celle qui doit tenir le focus. */
const modales: { element: HTMLElement; quittes: HTMLElement[] }[] = []

const focusPerdu = () => !document.activeElement || document.activeElement === document.body

export function useOuverture({ conteneur, modal, initialFocus, zones }: Ouverture) {
  // Une seule fois par ouverture : le Composant n'est monté que tant qu'il est ouvert.
  useLayoutEffect(() => {
    const element = conteneur.current
    if (!element) return
    const declencheur =
      !focusPerdu() && document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (modal && element instanceof HTMLDialogElement && !element.open) element.showModal()
    const premier = zones
      .map((z) => z.current?.querySelector<HTMLElement>(FOCALISABLES))
      .find(Boolean)
    ;(initialFocus?.current ?? premier ?? element).focus()
    const quittes = declencheur ? [declencheur] : []
    // L'élément qui a le focus peut disparaître pendant que la modale reste ouverte (« Raccrocher »,
    // quand l'appel se termine) : le navigateur rend alors le focus à une page inerte. La modale du
    // dessus le reprend (#71).
    const reprendre = () => {
      if (focusPerdu()) modales.at(-1)?.element.focus()
    }
    const observateur = new MutationObserver(reprendre)
    if (modal) {
      modales.push({ element, quittes })
      observateur.observe(element, { childList: true, subtree: true })
    }
    // Non modal, l'écran reste utilisable : choisir une autre ligne change la fiche sans la fermer.
    // Le focus revient au dernier élément quitté hors du Panneau, pas à celui de la première
    // ouverture (#68) ; à défaut (une Fenêtre fermée depuis), au précédent encore dans la page.
    const suivre = (evenement: FocusEvent) => {
      const cible = evenement.target
      if (!(cible instanceof HTMLElement) || element.contains(cible)) return
      // Ce qui flotte va disparaître : un Menu, une annonce, une Fenêtre ouverte par-dessus.
      if (cible.closest(FLOTTANTS) || cible.closest('dialog') !== element.closest('dialog')) return
      const place = quittes.indexOf(cible)
      if (place >= 0) quittes.splice(place, 1)
      quittes.push(cible)
    }
    if (!modal) document.addEventListener('focusin', suivre)
    return () => {
      document.removeEventListener('focusin', suivre)
      if (element instanceof HTMLDialogElement && element.open) element.close()
      observateur.disconnect()
      const place = modales.findIndex((m) => m.element === element)
      if (place >= 0) modales.splice(place, 1)
      // Fermée avec celles du dessus, dont le déclencheur part avec elle : elles héritent du sien,
      // en dernier recours (#73).
      for (const { quittes: dessus } of place >= 0 ? modales.slice(place) : []) {
        const restes = dessus.filter((e) => !element.contains(e))
        dessus.splice(0, dessus.length, ...quittes, ...restes)
      }
      if (!focusPerdu() && !element.contains(document.activeElement)) return
      const cible = quittes.findLast((e) => e.isConnected)
      cible?.focus()
      // Le déclencheur a disparu, ou il est derrière une modale restée ouverte : elle le reprend.
      if (!cible || document.activeElement !== cible) modales.at(-1)?.element.focus()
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
