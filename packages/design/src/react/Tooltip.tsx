'use client'
// L'Infobulle (Fiche `produit/composants/infobulle.md`), sur la primitive Tooltip de Base UI
// (ADR 0008) : un texte court qui précise un contrôle, au survol comme au focus du clavier ; Échap
// la ferme. Elle remplace les `title` des Supports. Elle ne nomme jamais son déclencheur : un
// Bouton à icône seule garde son `aria-label`.
import { Tooltip as Base } from '@base-ui/react/tooltip'
import type { ReactElement } from 'react'

export interface TooltipProps {
  /** Le texte, court et sur une ligne si possible. */
  content: string
  /** Le contrôle qui la porte : un Bouton, un lien. */
  children: ReactElement<Record<string, unknown>>
  side?: 'top' | 'bottom' | 'left' | 'right'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Tooltip({
  content,
  children,
  side = 'top',
  open,
  defaultOpen,
  onOpenChange,
}: TooltipProps) {
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(o) => onOpenChange?.(o)}>
      <Base.Trigger render={children} delay={300} />
      <Base.Portal>
        <Base.Positioner side={side} sideOffset={6} className="z-50">
          <Base.Popup className="max-w-[240px] rounded-k border border-solid border-trait-flottant bg-surface-flottante px-2 py-1 font-texte text-legende leading-corps text-texte shadow-flottant transition-opacity duration-(--k-duree-rapide) ease-entree data-ending-style:opacity-0 data-starting-style:opacity-0">
            {content}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
