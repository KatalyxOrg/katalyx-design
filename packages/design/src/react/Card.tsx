// La Carte (Fiche `produit/composants/carte.md`, ADR 0013) : un conteneur seul, un trait, le rayon
// de Produit et un retrait, sur la surface, sans ombre. Pas de `CardHeader`, `CardTitle` ni
// `CardFooter` : le titre est un vrai titre, choisi par l'appelant.
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from './cn.ts'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** L'élément rendu : `section` (avec un titre), `article`, `li` dans une liste. */
  as?: 'div' | 'section' | 'article' | 'li'
  children?: ReactNode
  /** La mise en page seulement. */
  className?: string
}

export function Card({ as: Element = 'div', className, ...props }: CardProps) {
  return (
    <Element
      {...props}
      className={cn(
        'flex flex-col gap-3 rounded-k border border-solid border-trait bg-surface p-4 font-texte text-corps leading-corps text-texte',
        className,
      )}
    />
  )
}
