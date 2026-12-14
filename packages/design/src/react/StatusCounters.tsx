'use client'
// Les Compteurs de statut (Fiche `produit/composants/compteurs-de-statut.md`) : le nombre de fiches
// par statut au-dessus d'une liste, chacun bouton à bascule qui filtre la liste sur son statut. Le
// carré du Statut, jamais orange ; le compteur pressé est marqué du trait indicateur orange (la
// sélection), et pressé de nouveau il retire le filtre. Ils remplacent la part statut de
// `FilterBar` et les barres de compteurs.
import { cn, FOCUS } from './cn.ts'
import type { StatusTone } from './Status.tsx'

export interface StatusCounter {
  value: string
  /** Le libellé du Statut, le même que dans la liste : « À rappeler ». */
  label: string
  count: number
  tone: StatusTone
}

export interface StatusCountersProps {
  /** Le nom du groupe : « Filtrer par statut ». */
  label: string
  items: StatusCounter[]
  /** Le statut qui filtre la liste, ou `null` sans filtre. */
  value: string | null
  onValueChange: (value: string | null) => void
  /** La mise en page seulement. */
  className?: string
}

const CARRES: Record<StatusTone, string> = {
  neutral: 'bg-texte-secondaire',
  strong: 'bg-texte',
  info: 'bg-info',
  success: 'bg-succes',
  warning: 'bg-attention',
  error: 'bg-erreur',
}

const nombre = new Intl.NumberFormat('fr-FR')

export function StatusCounters({
  label,
  items,
  value,
  onValueChange,
  className,
}: StatusCountersProps) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item) => {
        const presse = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={presse}
            onClick={() => onValueChange(presse ? null : item.value)}
            className={cn(
              'relative flex min-w-[120px] cursor-pointer flex-col items-start gap-1 overflow-hidden rounded-k border border-solid border-trait bg-surface px-3 py-2 text-left',
              // Le trait indicateur, dessiné en dedans du bord bas : il ne change pas la taille.
              "after:absolute after:inset-x-0 after:bottom-0 after:h-(--k-epaisseur-indicateur) after:content-['']",
              presse ? 'bg-selection after:bg-accent' : 'hover:border-trait-controle',
              FOCUS,
            )}
          >
            <span className="font-texte text-titre-3 leading-serre font-grasse text-texte tabular-nums">
              {nombre.format(item.count)}
            </span>
            <span className="inline-flex items-center gap-2 font-texte text-legende leading-corps font-demi-grasse text-texte-secondaire">
              <span aria-hidden="true" className={cn('size-2 shrink-0', CARRES[item.tone])} />
              {item.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
