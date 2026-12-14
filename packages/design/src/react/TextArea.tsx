'use client'
// La Zone de texte (Fiche `produit/composants/zone-de-texte.md`) : un `<textarea>` natif, avec
// l'API du Champ. Elle grandit à la main (`resize: vertical`), jamais en largeur.
import type { Ref, TextareaHTMLAttributes } from 'react'
import { cn } from './cn.ts'
import { CONTROLE, Field, type FieldOwnProps, useField } from './Field.tsx'

export interface TextAreaProps
  extends FieldOwnProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  /** La mise en page seulement : il s'applique au bloc (libellé, zone, aide). */
  className?: string
  ref?: Ref<HTMLTextAreaElement>
}

export function TextArea({
  label,
  hint,
  error,
  hideLabel,
  id,
  rows = 3,
  className,
  ref,
  ...props
}: TextAreaProps) {
  const champ = useField(id, { label, hint, error })
  return (
    <Field
      {...champ}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      className={className}
    >
      <textarea
        {...props}
        {...champ.aria}
        ref={ref}
        id={champ.id}
        rows={rows}
        className={cn(CONTROLE, 'block resize-y py-2', error && 'border-erreur')}
      />
    </Field>
  )
}
