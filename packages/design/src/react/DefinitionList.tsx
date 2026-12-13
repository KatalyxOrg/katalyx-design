// La Liste de définitions (Fiche `produit/composants/liste-de-definitions.md`) : le corps d'une
// fiche, en paires terme et valeur, sur un vrai `<dl>`. En ligne (le terme à gauche, en colonne
// fixe) ou empilée (le terme au-dessus), pour un Panneau étroit. Elle remplace `InfoBlock`.
import type { ReactNode } from 'react'
import { cn } from './cn.ts'

export interface DefinitionItem {
  term: string
  /** La valeur ; une valeur absente s'écrit « — », jamais une case vide. */
  description: ReactNode
}

export interface DefinitionListProps {
  items: DefinitionItem[]
  /** `inline` : le terme à gauche ; `stacked` : le terme au-dessus. */
  layout?: 'inline' | 'stacked'
  /** La mise en page seulement. */
  className?: string
}

export function DefinitionList({ items, layout = 'inline', className }: DefinitionListProps) {
  return (
    <dl
      className={cn(
        'm-0 grid font-texte text-corps leading-corps',
        layout === 'inline' ? 'grid-cols-[minmax(120px,max-content)_1fr] gap-x-4' : 'gap-3',
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.term}
          className={cn(
            layout === 'inline'
              ? 'col-span-2 grid min-h-controle grid-cols-subgrid items-baseline py-1'
              : 'flex flex-col gap-1',
          )}
        >
          <dt className="text-texte-secondaire">{item.term}</dt>
          <dd className="m-0 min-w-0 break-words text-texte">{item.description}</dd>
        </div>
      ))}
    </dl>
  )
}
