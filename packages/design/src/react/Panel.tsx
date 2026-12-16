'use client'
// Le Panneau (Fiche `produit/composants/panneau.md`), qui remplace `Sheet` : un seul Panneau, modal
// ou non (ADR 0013). En `modal`, un `<dialog>` collé au bord droit, sur le voile, avec l'ombre du
// flottant. Sinon, un `<aside>` étiqueté, sans voile ni ombre, posé dans la mise en page de
// l'appelant : la fiche toujours ouverte à côté d'une liste, la prise de rendez-vous. Les deux
// partagent avec la Fenêtre le focus initial, Échap et le retour du focus.
import { X } from 'lucide-react'
import { type ReactNode, type RefObject, useId, useRef } from 'react'
import { Button } from './Button.tsx'
import { cn } from './cn.ts'
import { Fenetre } from './Fenetre.tsx'
import { echapFerme, useOuverture } from './ouverture.ts'

export interface PanelProps {
  open: boolean
  /** Appelé avec `false` par Échap et par Fermer (et le voile, en modal). */
  onOpenChange: (open: boolean) => void
  /** Le titre visible, qui nomme le Panneau. */
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  /** Modal : un `<dialog>` sur le voile ; sinon un `<aside>` dans la page. */
  modal?: boolean
  initialFocus?: RefObject<HTMLElement | null>
  closeLabel?: string
  /**
   * Modal seulement : une tâche en cours qu'il faut pouvoir finir sans fermer le Panneau (la barre
   * d'un appel), sous le pied, dans le `<dialog>` : le reste de l'écran est inerte (#69). Une région
   * nommée par l'appelant. Non modal, rien n'est rendu : l'écran, et sa barre, restent utilisables.
   */
  ongoingTask?: ReactNode
  /**
   * La largeur : `md` (620 px, défaut en modal), `lg` (1 024 px) pour une fiche à deux colonnes.
   * Non modal, sans `size`, la largeur vient de la grille de l'appelant.
   */
  size?: PanelSize
  /**
   * Non modal seulement : le trait sur les quatre côtés et le rayon des conteneurs, pour un Panneau
   * posé en bloc dans une grille, à côté d'une Table. Sinon, un seul trait à gauche (bord de page).
   */
  framed?: boolean
  /** Non modal seulement : la mise en page (largeur, place dans la grille). */
  className?: string
}

export type PanelSize = 'md' | 'lg'

const TITRE = 'text-titre-2 leading-titre font-grasse tracking-titre'
const LARGEUR_MODALE: Record<PanelSize, string> = {
  md: 'w-[min(620px,92vw)]',
  lg: 'w-[min(1024px,92vw)]',
}
const LARGEUR_EN_PAGE: Record<PanelSize, string> = {
  md: 'w-[min(620px,100%)]',
  lg: 'w-[min(1024px,100%)]',
}

export function Panel({
  open,
  modal = false,
  size,
  framed = false,
  ongoingTask,
  className,
  ...props
}: PanelProps) {
  if (!open) return null
  if (modal)
    return (
      <Fenetre
        {...props}
        tacheEnCours={ongoingTask}
        enTeteSepare
        titre={TITRE}
        forme={`fixed inset-y-0 right-0 left-auto m-0 h-full max-h-full ${LARGEUR_MODALE[size ?? 'md']} max-w-none rounded-none border-0 border-l`}
      />
    )
  return (
    <PanneauEnPage
      {...props}
      className={cn(
        framed ? 'rounded-k border' : 'border-0 border-l',
        size && LARGEUR_EN_PAGE[size],
        className,
      )}
    />
  )
}

function PanneauEnPage({
  onOpenChange,
  title,
  description,
  children,
  footer,
  initialFocus,
  closeLabel = 'Fermer',
  className,
}: Omit<PanelProps, 'open' | 'modal' | 'size' | 'framed' | 'ongoingTask'>) {
  const id = useId()
  const aside = useRef<HTMLElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  const fermer = () => onOpenChange(false)
  // Non modal : le focus va au premier champ du corps, sinon au Panneau lui-même, jamais à l'action
  // de son pied.
  useOuverture({ conteneur: aside, modal: false, initialFocus, zones: [corps] })
  return (
    <aside
      ref={aside}
      tabIndex={-1}
      aria-labelledby={`${id}-titre`}
      aria-describedby={description ? `${id}-description` : undefined}
      onKeyDown={echapFerme(fermer)}
      className={cn(
        'flex min-h-0 flex-col border-solid border-trait bg-surface text-texte outline-none',
        className,
      )}
    >
      <div className="flex items-start gap-4 border-b border-solid border-trait px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-titre`} className={cn('m-0 font-titre text-texte', TITRE)}>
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
        <Button
          variant="ghost"
          icon={<X />}
          aria-label={closeLabel}
          onClick={fermer}
          className="-mt-1 -mr-2"
        />
      </div>
      <div
        ref={corps}
        className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 font-texte text-corps leading-corps"
      >
        {children}
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-solid border-trait px-5 py-4">
          {footer}
        </div>
      )}
    </aside>
  )
}
