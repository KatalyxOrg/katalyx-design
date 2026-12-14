'use client'
// La Liste de choix (Fiche `produit/composants/liste-de-choix.md`) : un `<select>` natif, avec
// l'API du Champ. Elle sert aussi de filtre (`hideLabel`) et de sélecteur d'organisation.
import { ChevronDown } from 'lucide-react'
import type { Ref, SelectHTMLAttributes } from 'react'
import { cn } from './cn.ts'
import { CONTROLE, Field, type FieldOwnProps, useField } from './Field.tsx'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps
  extends FieldOwnProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'children' | 'multiple'> {
  options: SelectOption[]
  /** Une invite, en première option vide qu'on ne peut pas choisir (« Choisir un statut »). */
  placeholder?: string
  /** La mise en page seulement : il s'applique au bloc (libellé, liste, aide). */
  className?: string
  ref?: Ref<HTMLSelectElement>
}

export function Select({
  label,
  hint,
  error,
  hideLabel,
  options,
  placeholder,
  id,
  className,
  ref,
  ...props
}: SelectProps) {
  const champ = useField(id, { label, hint, error })
  const sansValeur = placeholder !== undefined && props.value === undefined
  return (
    <Field
      {...champ}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      className={className}
    >
      <div className="relative">
        <select
          {...props}
          {...(sansValeur && props.defaultValue === undefined && { defaultValue: '' })}
          {...champ.aria}
          ref={ref}
          id={champ.id}
          className={cn(
            CONTROLE,
            'block h-controle cursor-pointer appearance-none pr-[calc(var(--k-espace-3)*2+var(--k-espace-4))]',
            error && 'border-erreur',
          )}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-texte-secondaire"
        />
      </div>
    </Field>
  )
}
