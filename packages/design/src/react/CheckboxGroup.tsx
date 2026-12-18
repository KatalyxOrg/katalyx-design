'use client'
// Le Choix multiple (Fiche `produit/composants/choix-multiple.md`, #105) : une question à plusieurs
// réponses, des Cases à cocher dans un `<fieldset>` nommé par sa `<legend>`, sur le modèle du Choix
// unique : l'aide et l'erreur de la question sont reliées au `<fieldset>`, chaque case porte
// `aria-invalid` en erreur, et l'aide d'une option est reliée à sa case. Les cases partagent un
// `name` : le formulaire envoie une valeur par case cochée.
import type { ChangeEvent, Ref } from 'react'
import { Checkbox } from './Checkbox.tsx'
import { cn } from './cn.ts'
import { AideEtErreur, type FieldOwnProps, LIBELLE, useField } from './Field.tsx'

export interface CheckboxOption {
  value: string
  label: string
  /** Une aide sous le libellé de l'option, reliée à sa case. */
  hint?: string
  disabled?: boolean
}

export interface CheckboxGroupProps extends Omit<FieldOwnProps, 'hideLabel'> {
  options: CheckboxOption[]
  /** Le nom envoyé avec le formulaire, une fois par case cochée ; à défaut, tiré de `useId`. */
  name?: string
  /** Les valeurs cochées, dans l'ordre des options. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** En colonne (défaut), ou en ligne qui passe à la ligne et revient en colonne si c'est étroit. */
  orientation?: 'vertical' | 'horizontal'
  disabled?: boolean
  /** L'id du `<fieldset>`. */
  id?: string
  /** La mise en page seulement. */
  className?: string
  ref?: Ref<HTMLFieldSetElement>
}

const AUCUNE: string[] = []

export function CheckboxGroup({
  label,
  hint,
  error,
  options,
  name,
  value,
  defaultValue = AUCUNE,
  onValueChange,
  orientation = 'vertical',
  disabled,
  id,
  className,
  ref,
}: CheckboxGroupProps) {
  const groupe = useField(id, { label, hint, error })
  const nom = name ?? `${groupe.id}-choix`
  const controle = value !== undefined
  // Non contrôlé, le navigateur tient les cases (`defaultChecked`) : la réinitialisation du
  // formulaire les ramène à `defaultValue` sans état React périmé. Dans les deux cas, la valeur
  // rendue est lue dans les cases du groupe, dans l'ordre des options, jamais dans celui des clics.
  const basculer = (e: ChangeEvent<HTMLInputElement>) => {
    const groupe = e.currentTarget.closest('fieldset')
    const cochees = new Set(
      [...(groupe?.querySelectorAll<HTMLInputElement>(`input[name="${CSS.escape(nom)}"]`) ?? [])]
        .filter((c) => c.checked)
        .map((c) => c.value),
    )
    onValueChange?.(options.map((o) => o.value).filter((v) => cochees.has(v)))
  }
  return (
    <fieldset
      ref={ref}
      id={groupe.id}
      disabled={disabled}
      aria-describedby={groupe.aria['aria-describedby']}
      className={cn('m-0 flex min-w-0 flex-col gap-1 border-0 p-0', className)}
    >
      <legend className={cn(LIBELLE, 'mb-1 p-0')}>{label}</legend>
      <AideEtErreur hint={hint} error={error} idAide={groupe.idAide} idErreur={groupe.idErreur} />
      <div className="@container">
        <div
          data-orientation={orientation}
          className={cn(
            'flex flex-col gap-1',
            orientation === 'horizontal' && '@sm:flex-row @sm:flex-wrap @sm:gap-x-5',
          )}
        >
          {options.map((option, index) => (
            <Checkbox
              key={option.value}
              id={`${groupe.id}-${index}`}
              label={option.label}
              hint={option.hint}
              name={nom}
              value={option.value}
              {...(controle
                ? { checked: value.includes(option.value) }
                : { defaultChecked: defaultValue.includes(option.value) })}
              onChange={basculer}
              disabled={disabled || option.disabled}
              aria-invalid={error ? true : undefined}
              className="min-w-0"
            />
          ))}
        </div>
      </div>
    </fieldset>
  )
}
