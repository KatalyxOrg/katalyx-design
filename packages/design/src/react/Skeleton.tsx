// Le Squelette (Fiche `produit/composants/squelette.md`) : la place d'un contenu qui charge, en
// `surface-relevee`, masquée au lecteur d'écran (`aria-hidden`) : c'est la zone qui le contient qui
// se dit occupée (`aria-busy`). Immobile : Produit n'a qu'une boucle, l'indicateur du Bouton.
import { cn } from './cn.ts'

export interface SkeletonProps {
  /** La taille et la place du bloc (`h-4 w-[120px]`, `h-ligne`) : la mise en page seulement. */
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('h-4 rounded-k bg-surface-relevee', className)} />
}
