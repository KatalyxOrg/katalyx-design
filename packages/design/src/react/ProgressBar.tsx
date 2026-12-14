// La Barre de progression (Fiche `produit/composants/barre-de-progression.md`) : un `progressbar`
// nommé par son libellé visible, qui dit sa valeur en texte. Le remplissage est à l'encre sur la
// surface relevée, jamais orange (l'orange marque l'action, pas une mesure). Elle remplace les `div`
// à largeur en `style` des Supports. Le remplissage avance par `transform` (règle
// `transition-hors-liste`), jamais par sa largeur.
import { useId } from 'react'
import { cn } from './cn.ts'

export interface ProgressBarProps {
  /** Ce qui progresse : « Import des leads ». */
  label: string
  value: number
  max?: number
  /** Ce que la barre dit, à la place du pourcentage : « 12 appels sur 40 ». */
  valueText?: string
  /** La mise en page seulement. */
  className?: string
}

export function ProgressBar({ label, value, max = 100, valueText, className }: ProgressBarProps) {
  const id = useId()
  const borne = Math.min(Math.max(value, 0), max)
  const pourcentage = max > 0 ? (borne / max) * 100 : 0
  const texte = valueText ?? `${Math.round(pourcentage)} %`
  return (
    <div className={cn('flex flex-col gap-1 font-texte text-legende leading-corps', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span id={`${id}-libelle`} className="font-demi-grasse text-texte">
          {label}
        </span>
        <span aria-hidden="true" className="text-texte-secondaire tabular-nums">
          {texte}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={`${id}-libelle`}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={borne}
        aria-valuetext={valueText}
        className="h-2 overflow-hidden rounded-k bg-surface-relevee"
      >
        <div
          className="h-full w-full origin-left bg-texte transition-transform duration-(--k-duree-moyenne) ease-sortie"
          style={{ transform: `scaleX(${pourcentage / 100})` }}
        />
      </div>
    </div>
  )
}
