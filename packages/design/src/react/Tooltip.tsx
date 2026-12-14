'use client'
// L'Infobulle (Fiche `produit/composants/infobulle.md`), sur la primitive Tooltip de Base UI
// (ADR 0008) : un texte court qui précise un contrôle, au survol comme au focus du clavier ; Échap
// la ferme. Elle remplace les `title` des Supports. Elle ne nomme jamais son déclencheur : un
// Bouton à icône seule garde son `aria-label`. Posée sur ce qui n'est pas un contrôle (un chiffre,
// un texte tronqué), elle le rend focalisable et s'y relie en description : sans quoi elle ne
// s'ouvrirait qu'à la souris (#56).
import { Tooltip as Base } from '@base-ui/react/tooltip'
import { cloneElement, type ReactElement, useId } from 'react'
import { cn, focusRing } from './cn.ts'

/** Les éléments natifs qui reçoivent déjà le focus : l'Infobulle n'y touche pas. */
const CONTROLES = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary'])

export interface TooltipProps {
  /** Le texte, court et sur une ligne si possible. */
  content: string
  /**
   * Ce qui la porte : un Bouton, un lien, ou un élément natif qui n'est pas un contrôle (`<span>`
   * d'un chiffre), qu'elle rend alors focalisable. Jamais un Bouton désactivé, qui ne reçoit pas le
   * focus : sa raison s'écrit en texte visible à côté.
   */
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
  const id = useId()
  const horsControle =
    typeof children.type === 'string' &&
    !CONTROLES.has(children.type) &&
    children.props.tabIndex === undefined
  const declencheur = horsControle
    ? cloneElement(children, {
        tabIndex: 0,
        // Devenu focalisable, il prend l'anneau de focus de Produit (`anneau-de-focus`).
        className: cn(children.props.className as string | undefined, focusRing),
        'aria-describedby': [children.props['aria-describedby'], `${id}-aide`]
          .filter(Boolean)
          .join(' '),
      })
    : children
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(o) => onOpenChange?.(o)}>
      <Base.Trigger render={declencheur} delay={300} />
      {horsControle && (
        <span id={`${id}-aide`} hidden>
          {content}
        </span>
      )}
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
