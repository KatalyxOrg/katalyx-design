// L'État vide (Fiche `produit/composants/etat-vide.md`) : à la place d'une liste sans ligne, ce qui
// explique pourquoi elle est vide et ce qu'on peut faire. Une icône Lucide à l'encre secondaire,
// décorative, jamais sur une pastille ; un titre au niveau que l'appelant choisit ; une action.
import { cloneElement, type ReactElement, type ReactNode } from 'react'
import { cn } from './cn.ts'

export interface EmptyStateProps {
  /** Pourquoi c'est vide : « Aucun lead pour l'instant ». */
  title: string
  /** Ce qu'on peut faire. */
  description?: ReactNode
  /** Un Bouton, ou deux. */
  action?: ReactNode
  /** Une icône Lucide, décorative. */
  icon?: ReactElement
  /** Le niveau du titre dans la page ; 2 par défaut. */
  headingLevel?: 2 | 3 | 4
  /** La mise en page seulement. */
  className?: string
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  headingLevel = 2,
  className,
}: EmptyStateProps) {
  const Titre = `h${headingLevel}` as const
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 px-6 py-8 text-center font-texte text-corps leading-corps',
        className,
      )}
    >
      {icon && (
        <span className="text-texte-secondaire">
          {cloneElement(icon as ReactElement<{ 'aria-hidden'?: string; className?: string }>, {
            'aria-hidden': 'true',
            className: 'size-6',
          })}
        </span>
      )}
      <div className="flex max-w-[420px] flex-col gap-1">
        <Titre className="m-0 font-titre text-titre-3 leading-sous-titre font-demi-grasse text-texte">
          {title}
        </Titre>
        {description && <p className="m-0 text-texte-secondaire">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
