// L'Étiquette (Fiche `produit/composants/etiquette.md`) : une marque neutre, qui classe (un type, un
// thème), à côté du Statut qui dit un état. Ni couleur d'état, ni orange.
import type { HTMLAttributes } from 'react'
import { cn } from './cn.ts'

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  children: string
  /** La mise en page seulement. */
  className?: string
}

export function Tag({ children, className, ...props }: TagProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-k bg-surface-relevee px-2 font-texte text-legende leading-corps text-texte',
        className,
      )}
    >
      {children}
    </span>
  )
}
