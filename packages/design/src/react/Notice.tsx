// L'Avis (Fiche `produit/composants/avis.md`) : un message qui reste dans la page, au-dessus de ce
// qu'il concerne. Le carré et le titre du ton, le texte à l'encre, sur la surface et dans un trait :
// aucun fond d'état (#26). Une erreur est une alerte (`role="alert"`), les autres tons un statut
// (`role="status"`). Il remplace `StatusMessage`.
import type { ReactNode } from 'react'
import { cn } from './cn.ts'

export type NoticeTone = 'info' | 'success' | 'warning' | 'error'

export interface NoticeProps {
  tone: NoticeTone
  /** Ce qui s'est passé, en une phrase. */
  title: string
  /** Ce qu'on peut faire. */
  children?: ReactNode
  /** Un Bouton, à droite. */
  action?: ReactNode
  /** La mise en page seulement. */
  className?: string
}

const TONS: Record<NoticeTone, { carre: string; titre: string }> = {
  info: { carre: 'bg-info', titre: 'text-info' },
  success: { carre: 'bg-succes', titre: 'text-succes' },
  warning: { carre: 'bg-attention', titre: 'text-attention' },
  error: { carre: 'bg-erreur', titre: 'text-erreur' },
}

export function Notice({ tone, title, children, action, className }: NoticeProps) {
  const { carre, titre } = TONS[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-wrap items-start gap-x-4 gap-y-2 rounded-k border border-solid border-trait bg-surface px-4 py-3 font-texte text-corps leading-corps text-texte',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <span aria-hidden="true" className="flex h-[1lh] shrink-0 items-center">
          <span className={cn('size-2', carre)} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className={cn('m-0 font-demi-grasse', titre)}>{title}</p>
          {children && <div className="m-0">{children}</div>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}
