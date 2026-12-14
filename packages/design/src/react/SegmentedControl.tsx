'use client'
// Le Choix segmenté (Fiche `produit/composants/choix-segmente.md`) : deux à cinq choix exclusifs
// côte à côte, au patron ARIA `radiogroup`. Un seul arrêt de Tab (le segment coché) ; les flèches
// déplacent le choix et le focus. Le segment coché prend la `selection`. Il remplace la part
// bascule de `FilterBar`, et porte le Choix du thème.
import { useId } from 'react'
import { cn, focusRing } from './cn.ts'
import { flechesChoisissent, useValeur } from './fleches.ts'

export interface SegmentedOption {
  value: string
  /** Un libellé texte, court : pas d'icône seule. */
  label: string
  disabled?: boolean
}

export interface SegmentedControlProps {
  /** Le nom du groupe : « Vue », « Thème ». */
  label: string
  /** Le nom reste lu, mais n'est pas affiché. */
  hideLabel?: boolean
  options: SegmentedOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Le groupe occupe toute la largeur, en segments égaux. */
  fullWidth?: boolean
  /** La mise en page seulement. */
  className?: string
}

export function SegmentedControl({
  label,
  hideLabel = false,
  options,
  value,
  defaultValue,
  onValueChange,
  fullWidth = false,
  className,
}: SegmentedControlProps) {
  const id = useId()
  const premier = options.find((o) => !o.disabled)?.value ?? ''
  const [coche, cocher] = useValeur(value, defaultValue ?? premier, onValueChange)
  const actifs = options.map((o) => !o.disabled)
  // Sans valeur cochée (une valeur inconnue), le premier segment actif garde l'arrêt de Tab.
  const arret = options.some((o) => o.value === coche) ? coche : premier
  return (
    <div className={cn('flex flex-col gap-1', fullWidth ? 'w-full' : 'items-start', className)}>
      <span
        id={`${id}-nom`}
        className={cn(
          'font-texte text-legende leading-corps font-demi-grasse text-texte-secondaire',
          hideLabel && 'sr-only',
        )}
      >
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-nom`}
        className={cn(
          'inline-flex h-controle gap-px rounded-k border border-solid border-trait-controle bg-surface p-px',
          fullWidth && 'flex w-full',
        )}
      >
        {options.map((option, index) => {
          const estCoche = option.value === coche
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={estCoche}
              tabIndex={option.value === arret ? 0 : -1}
              disabled={option.disabled}
              onClick={() => cocher(option.value)}
              onKeyDown={flechesChoisissent(
                index,
                actifs,
                (i) => cocher(options[i]?.value ?? coche),
                '[role="radio"]',
              )}
              className={cn(
                'inline-flex min-w-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-k border-0 px-3',
                'font-texte text-corps leading-corps',
                'disabled:cursor-not-allowed disabled:opacity-50',
                estCoche
                  ? 'bg-selection font-demi-grasse text-texte'
                  : 'bg-transparent font-normale text-texte-secondaire hover:bg-surface-relevee hover:text-texte',
                fullWidth && 'flex-1',
                focusRing,
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
