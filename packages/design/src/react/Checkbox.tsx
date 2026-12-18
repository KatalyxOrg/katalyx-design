'use client'
// La Case à cocher (Fiche `produit/composants/case-a-cocher.md`) : un `<input type="checkbox">`
// natif, transparent, qui couvre la cible de 24 px (WCAG 2.5.8) ; la case visible de 16 px, sa coche
// et son trait d'indéterminé sont dessinés à côté. Cochée, la case prend l'orange de la sélection,
// avec la coche à l'encre : une icône Lucide de 16 px au trait d'origine (Fiche Icônes), dont le
// dessin, sur sa grille de 24, laisse une marge dans la case.
import { Check, Minus } from 'lucide-react'
import { type InputHTMLAttributes, type Ref, useEffect, useRef } from 'react'
import { cn } from './cn.ts'
import { AideEtErreur, type FieldOwnProps, LIBELLE, useField } from './Field.tsx'

export interface CheckboxProps
  extends FieldOwnProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  /** Une sélection partielle (« Tout sélectionner » quand une partie l'est). */
  indeterminate?: boolean
  /** La mise en page seulement. */
  className?: string
  ref?: Ref<HTMLInputElement>
}

const SIGNE =
  'pointer-events-none absolute top-1/2 left-1/2 hidden size-4 -translate-x-1/2 -translate-y-1/2 text-sur-accent'

export function Checkbox({
  label,
  hint,
  error,
  hideLabel,
  indeterminate = false,
  id,
  className,
  ref,
  'aria-describedby': decritParAppelant,
  'aria-invalid': invalideParAppelant,
  ...props
}: CheckboxProps) {
  const champ = useField(id, { label, hint, error })
  // Une case posée dans une question à plusieurs contrôles (#105) : l'aide et l'erreur de la
  // question, passées par l'appelant, s'ajoutent aux siennes au lieu d'être écrasées.
  const decrit =
    [decritParAppelant, champ.aria['aria-describedby']].filter(Boolean).join(' ') || undefined
  const invalide =
    champ.aria['aria-invalid'] ??
    (invalideParAppelant === undefined ||
    invalideParAppelant === false ||
    invalideParAppelant === 'false'
      ? undefined
      : invalideParAppelant)
  const interne = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (interne.current) interne.current.indeterminate = indeterminate
  }, [indeterminate])
  const relier = (noeud: HTMLInputElement | null) => {
    interne.current = noeud
    if (typeof ref === 'function') ref(noeud)
    else if (ref) ref.current = noeud
  }
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex min-h-cible items-center gap-1">
        <span className="relative inline-flex size-cible shrink-0 items-center justify-center">
          <input
            {...props}
            aria-describedby={decrit}
            aria-invalid={invalide}
            ref={relier}
            id={champ.id}
            type="checkbox"
            className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed"
          />
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none size-4 rounded-k border border-solid border-trait-controle bg-surface',
              'peer-checked:border-accent peer-checked:bg-accent peer-indeterminate:border-accent peer-indeterminate:bg-accent',
              'peer-focus-visible:outline-solid peer-focus-visible:outline-(length:--k-focus-epaisseur) peer-focus-visible:outline-offset-(--k-focus-decalage) peer-focus-visible:outline-focus',
              'peer-disabled:opacity-50',
              invalide && 'border-erreur',
            )}
          />
          <Check
            aria-hidden="true"
            className={cn(SIGNE, 'peer-checked:block peer-indeterminate:hidden')}
          />
          <Minus aria-hidden="true" className={cn(SIGNE, 'peer-indeterminate:block')} />
        </span>
        <label
          htmlFor={champ.id}
          className={cn(
            LIBELLE,
            'cursor-pointer font-normale',
            hideLabel && 'sr-only',
            props.disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          {label}
        </label>
      </div>
      <AideEtErreur
        {...champ}
        hint={hint}
        error={error}
        className="pl-[calc(var(--k-cible-minimale)+var(--k-espace-1))]"
      />
    </div>
  )
}
