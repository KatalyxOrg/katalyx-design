'use client'
// Le Champ (Fiche `produit/composants/champ.md`) : un `<input>` natif, son libellé, son aide et son
// erreur reliés. `type="search"` remplace les recherches faites main : une loupe décorative et le
// rôle `searchbox`.
import { Search } from 'lucide-react'
import type { InputHTMLAttributes, Ref } from 'react'
import { cn } from './cn.ts'
import { CONTROLE, Field, type FieldOwnProps, useField } from './Field.tsx'

export type TextFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'

export interface TextFieldProps
  extends FieldOwnProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  type?: TextFieldType
  /** La mise en page seulement : il s'applique au bloc (libellé, champ, aide). */
  className?: string
  ref?: Ref<HTMLInputElement>
}

export function TextField({
  label,
  hint,
  error,
  hideLabel,
  type = 'text',
  id,
  className,
  ref,
  ...props
}: TextFieldProps) {
  const champ = useField(id, { label, hint, error })
  const recherche = type === 'search'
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
        {recherche && (
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texte-secondaire"
          />
        )}
        <input
          {...props}
          {...champ.aria}
          ref={ref}
          id={champ.id}
          type={type}
          className={cn(
            CONTROLE,
            'block h-controle',
            recherche && 'pl-[calc(var(--k-espace-3)+var(--k-espace-4)+var(--k-espace-2))]',
            error && 'border-erreur',
          )}
        />
      </div>
    </Field>
  )
}
