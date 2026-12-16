'use client'
// Le gabarit commun de la Fenêtre, de la Confirmation et du Panneau modal : un `<dialog>` ouvert
// en modal, nommé par son titre, décrit par sa description s'il en a une, avec son en-tête, son
// corps et son pied. Interne : non exporté par le paquet.
import { X } from 'lucide-react'
import { type ReactNode, type RefObject, useId, useRef } from 'react'
import { Button } from './Button.tsx'
import { cn } from './cn.ts'
import { annulationFerme, echapFerme, useOuverture } from './ouverture.ts'

export interface FenetreProps {
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  initialFocus?: RefObject<HTMLElement | null>
  /** `null` : sans bouton Fermer (la Confirmation). */
  closeLabel?: string | null
  /**
   * `false` : ni bouton Fermer, ni Échap, ni voile ; seule une action du pied la ferme (une tâche
   * qu'on ne peut pas laisser en plan).
   */
  dismissible?: boolean
  role?: 'alertdialog'
  /** Les classes du `<dialog>` : sa place et sa taille. */
  forme: string
  /** Le titre de la Fenêtre, ou le plus grand du Panneau. */
  titre: string
  /** L'en-tête est séparé du corps par un filet (le Panneau). */
  enTeteSepare?: boolean
  /** Sous le pied, une tâche en cours gardée utilisable (le Panneau modal) ; jamais le focus initial. */
  tacheEnCours?: ReactNode
}

export function Fenetre({
  onOpenChange,
  title,
  description,
  children,
  footer,
  initialFocus,
  closeLabel = 'Fermer',
  dismissible = true,
  role,
  forme,
  titre,
  enTeteSepare = false,
  tacheEnCours,
}: FenetreProps) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  const pied = useRef<HTMLDivElement>(null)
  // Échap, le voile et Fermer : sans effet quand la Fenêtre attend une action. Le `cancel` natif
  // reste annulé, pour que le `<dialog>` ne se ferme pas dans le dos de React.
  const fermer = () => {
    if (dismissible) onOpenChange(false)
  }
  useOuverture({ conteneur: dialog, modal: true, initialFocus, zones: [corps, pied] })
  return (
    <dialog
      ref={dialog}
      role={role}
      tabIndex={-1}
      aria-labelledby={`${id}-titre`}
      aria-describedby={description ? `${id}-description` : undefined}
      onKeyDown={echapFerme(fermer)}
      onCancel={annulationFerme(fermer)}
      onClick={(e) => {
        // Le voile : un clic hors du contenu, sur le `<dialog>` lui-même.
        if (e.target === dialog.current && role !== 'alertdialog') fermer()
      }}
      className={cn(
        'flex-col overflow-hidden border-solid border-trait-flottant bg-surface p-0 text-texte shadow-flottant outline-none backdrop:bg-voile open:flex',
        'transition-opacity duration-(--k-duree-lente) ease-entree starting:open:opacity-0',
        forme,
      )}
    >
      <div
        className={cn(
          'flex items-start gap-4 px-5 pt-5',
          enTeteSepare ? 'border-b border-solid border-trait pb-4' : 'pb-2',
        )}
      >
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-titre`} className={cn('m-0 font-titre text-texte', titre)}>
            {title}
          </h2>
          {description && (
            <p
              id={`${id}-description`}
              className="m-0 mt-1 font-texte text-corps leading-corps text-texte-secondaire"
            >
              {description}
            </p>
          )}
        </div>
        {closeLabel !== null && dismissible && (
          <Button
            variant="ghost"
            icon={<X />}
            aria-label={closeLabel}
            onClick={fermer}
            className="-mt-1 -mr-2"
          />
        )}
      </div>
      <div
        ref={corps}
        className={cn(
          // `relative` : un libellé masqué (`sr-only`, en absolu) reste rogné par le corps (#63).
          'relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 font-texte text-corps leading-corps',
          children ? 'py-4' : 'py-2',
        )}
      >
        {children}
      </div>
      {footer && (
        <div
          ref={pied}
          className="flex flex-wrap items-center justify-end gap-2 border-t border-solid border-trait px-5 py-4"
        >
          {footer}
        </div>
      )}
      {tacheEnCours && (
        <div
          data-k-tache-en-cours=""
          className="shrink-0 border-t border-solid border-trait px-5 py-4"
        >
          {tacheEnCours}
        </div>
      )}
    </dialog>
  )
}
