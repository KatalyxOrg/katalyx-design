'use client'
// La Fenêtre (Fiche `produit/composants/fenetre.md`) : un `<dialog>` natif ouvert par
// `showModal()`, sur le voile. Elle corrige ce que les copies des Supports faisaient mal : `close()`
// à la fermeture, focus initial, retour du focus au déclencheur, écouteur `cancel`,
// `aria-describedby` seulement s'il y a une description, bouton Fermer par défaut. Ni `DialogTrigger`
// ni `DialogClose` : l'appelant tient l'état ouvert.
import type { ReactNode, RefObject } from 'react'
import { Fenetre } from './Fenetre.tsx'

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'

export interface DialogProps {
  open: boolean
  /** Appelé avec `false` par Échap, par Fermer et par un clic sur le voile. */
  onOpenChange: (open: boolean) => void
  /** Le titre visible, qui nomme la Fenêtre. */
  title: string
  /** Une phrase sous le titre, qui la décrit. */
  description?: ReactNode
  children?: ReactNode
  /** Les actions, alignées à droite : Annuler, puis l'action principale. */
  footer?: ReactNode
  size?: DialogSize
  /** Ce qui reçoit le focus à l'ouverture ; sinon le premier élément focalisable du corps. */
  initialFocus?: RefObject<HTMLElement | null>
  /** Le nom du bouton Fermer. */
  closeLabel?: string
  /**
   * `false` : sans bouton Fermer, Échap et le voile sans effet ; seule une action du pied ferme la
   * Fenêtre (la qualification obligatoire d'un appel). Défaut : `true`.
   */
  dismissible?: boolean
}

const TAILLES: Record<DialogSize, string> = {
  sm: 'max-w-[400px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[720px]',
  xl: 'max-w-[960px]',
}

export function Dialog({ open, size = 'md', ...props }: DialogProps) {
  if (!open) return null
  return (
    <Fenetre
      {...props}
      titre="text-titre-3 leading-sous-titre font-demi-grasse"
      forme={`m-auto max-h-[calc(100%-2*var(--k-espace-6))] w-[calc(100%-2*var(--k-espace-4))] rounded-k border ${TAILLES[size]}`}
    />
  )
}
