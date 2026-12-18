'use client'
// Le Choix unique (Fiche `produit/composants/choix-unique.md`) : des `<input type="radio">` natifs
// dans un `<fieldset>` nommé par sa `<legend>`. Le navigateur tient l'exclusivité, l'arrêt de Tab
// unique, les flèches et l'envoi du formulaire par le `name`. Chaque option est une ligne entière,
// `<label>` d'au moins 24 px de haut (WCAG 2.5.8) ; le rond de 16 px est dessiné à côté du radio
// transparent, et prend l'orange de la sélection une fois coché, avec un point à l'encre.
import { type ChangeEvent, type Ref, useId } from 'react'
import { cn } from './cn.ts'
import { AideEtErreur, type FieldOwnProps, LIBELLE, useField } from './Field.tsx'

export interface RadioOption {
  value: string
  label: string
  /** Une aide sous le libellé de l'option, reliée à son radio. */
  hint?: string
  disabled?: boolean
}

export interface RadioGroupProps extends Omit<FieldOwnProps, 'hideLabel'> {
  options: RadioOption[]
  /** Le nom envoyé avec le formulaire ; à défaut, un nom tiré de `useId`. */
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** En colonne (défaut), ou en ligne qui passe à la ligne et revient en colonne si c'est étroit. */
  orientation?: 'vertical' | 'horizontal'
  required?: boolean
  disabled?: boolean
  /**
   * Une ligne d'une grille, dans la question qui la porte (#105) : les ids de l'aide et de l'erreur
   * de la question, reliés à chaque radio en plus de l'aide de son option.
   */
  'aria-describedby'?: string
  /**
   * Invalide sans message : l'erreur est dite une fois pour toute la question qui porte le groupe.
   * `error` rend aussi le groupe invalide, avec son message.
   */
  invalid?: boolean
  /** L'id du `<fieldset>`. */
  id?: string
  /** La mise en page seulement. */
  className?: string
  ref?: Ref<HTMLFieldSetElement>
}

/** Le décalage de ce qui s'aligne sur le libellé d'une option : la cible, puis l'écart. */
const SOUS_LE_LIBELLE = 'pl-[calc(var(--k-cible-minimale)+var(--k-espace-1))]'

export function RadioGroup({
  label,
  hint,
  error,
  options,
  name,
  value,
  defaultValue,
  onValueChange,
  orientation = 'vertical',
  required,
  disabled,
  'aria-describedby': decritParAppelant,
  invalid = false,
  id,
  className,
  ref,
}: RadioGroupProps) {
  const groupe = useField(id, { label, hint, error })
  const invalide = Boolean(error) || invalid
  const nom = name ?? `${groupe.id}-choix`
  const controle = value !== undefined
  const choisir = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) onValueChange?.(e.target.value)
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
          {options.map((option, index) => {
            const idOption = `${groupe.id}-${index}`
            const idAide = `${idOption}-aide`
            const inactive = disabled || option.disabled
            return (
              <div key={option.value} className="flex min-w-0 flex-col">
                <label
                  htmlFor={idOption}
                  className={cn(
                    'flex min-h-cible items-center gap-1',
                    inactive ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                  )}
                >
                  <span className="relative inline-flex size-cible shrink-0 items-center justify-center">
                    <input
                      id={idOption}
                      type="radio"
                      name={nom}
                      value={option.value}
                      required={required}
                      disabled={inactive}
                      {...(controle
                        ? { checked: option.value === value }
                        : { defaultChecked: option.value === defaultValue })}
                      onChange={choisir}
                      aria-describedby={
                        [decritParAppelant, option.hint && idAide].filter(Boolean).join(' ') ||
                        undefined
                      }
                      aria-invalid={invalide || undefined}
                      className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'pointer-events-none size-4 rounded-full border border-solid border-trait-controle bg-surface',
                        'peer-checked:border-accent peer-checked:bg-accent',
                        'peer-focus-visible:outline-solid peer-focus-visible:outline-(length:--k-focus-epaisseur) peer-focus-visible:outline-offset-(--k-focus-decalage) peer-focus-visible:outline-focus',
                        invalide && 'border-erreur',
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 hidden size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sur-accent peer-checked:block"
                    />
                  </span>
                  <span className="min-w-0 font-texte text-corps leading-corps font-normale text-texte">
                    {option.label}
                  </span>
                </label>
                {option.hint && (
                  <p
                    id={idAide}
                    className={cn(
                      'm-0 text-legende leading-corps text-texte-secondaire',
                      SOUS_LE_LIBELLE,
                      inactive && 'opacity-50',
                    )}
                  >
                    {option.hint}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </fieldset>
  )
}
