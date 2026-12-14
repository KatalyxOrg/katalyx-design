// Le Statut (Fiche `produit/composants/statut.md`) : un carré de couleur suivi d'un libellé de la
// même couleur, sans fond (ADR 0005). Le carré fait écho au carré du logo et le libellé suffit en
// noir et blanc. Jamais orange : l'orange n'est pas un ton (Floor `orange-en-statut`). Il se pose
// sur `fond` ou `surface` : en sombre, les couleurs d'état ne tiennent pas l'AA sur la surface
// relevée.
import type { HTMLAttributes } from 'react'
import { cn } from './cn.ts'

/** `strong` est le neutre fort d'un statut « à faire » ; `neutral`, un état éteint (archivé). */
export type StatusTone = 'neutral' | 'strong' | 'info' | 'success' | 'warning' | 'error'

export interface StatusProps extends HTMLAttributes<HTMLSpanElement> {
  tone: StatusTone
  /** Le libellé, toujours écrit : la couleur seule ne dit rien (WCAG 1.4.1). */
  children: string
  /** La mise en page seulement. */
  className?: string
}

/**
 * La couleur de chaque ton : le carré et le libellé. La seule table des tons, reprise par l'Avis,
 * les Compteurs de statut et l'Annonce ; aucun n'est orange.
 */
export const TONS: Record<StatusTone, { carre: string; libelle: string }> = {
  neutral: { carre: 'bg-texte-secondaire', libelle: 'text-texte-secondaire' },
  strong: { carre: 'bg-texte', libelle: 'text-texte' },
  info: { carre: 'bg-info', libelle: 'text-info' },
  success: { carre: 'bg-succes', libelle: 'text-succes' },
  warning: { carre: 'bg-attention', libelle: 'text-attention' },
  error: { carre: 'bg-erreur', libelle: 'text-erreur' },
}

export function Status({ tone, children, className, ...props }: StatusProps) {
  const { carre, libelle } = TONS[tone]
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap font-texte text-legende leading-corps font-demi-grasse',
        libelle,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('size-2 shrink-0', carre)} />
      {children}
    </span>
  )
}
