// L'anatomie commune des contrôles de formulaire (Champ, Zone de texte, Liste de choix, Case à
// cocher) : le libellé, l'aide et l'erreur, reliés au contrôle par `useId` (jamais un id tiré du
// libellé) et `aria-describedby`. Interne : non exporté par le paquet.
import { type ReactNode, useId } from 'react'
import { cn, focusRing } from './cn.ts'

export interface FieldOwnProps {
  /** Le libellé, toujours écrit ; masqué à l'écran par `hideLabel`, jamais retiré. */
  label: string
  /** Une aide sous le contrôle. */
  hint?: string
  /** Ce qui s'est passé, puis quoi faire (Fiche Rédaction). Rend le contrôle invalide. */
  error?: string
  /** Garde le libellé pour le lecteur d'écran, sans l'afficher (un filtre dans une barre). */
  hideLabel?: boolean
}

/** Les ids et les attributs ARIA que le contrôle reçoit. */
export function useField(id: string | undefined, { hint, error }: FieldOwnProps) {
  const auto = useId()
  const controle = id ?? auto
  const idAide = `${controle}-aide`
  const idErreur = `${controle}-erreur`
  const decrit = [hint && idAide, error && idErreur].filter(Boolean).join(' ')
  return {
    id: controle,
    idAide,
    idErreur,
    aria: {
      'aria-describedby': decrit || undefined,
      'aria-invalid': error ? (true as const) : undefined,
    },
  }
}

export const LIBELLE = 'font-texte text-corps leading-corps font-demi-grasse text-texte'

/** Le contour, le fond et le texte d'un contrôle, au rôle `trait-controle` (WCAG 1.4.11). */
export const CONTROLE = cn(
  'w-full min-w-0 rounded-k border border-solid border-trait-controle bg-surface px-3',
  'font-texte text-corps leading-corps font-normale text-texte placeholder:text-texte-secondaire',
  'disabled:cursor-not-allowed disabled:opacity-50',
  focusRing,
)

export function AideEtErreur({
  hint,
  error,
  idAide,
  idErreur,
  className,
}: Pick<FieldOwnProps, 'hint' | 'error'> & {
  idAide: string
  idErreur: string
  className?: string
}) {
  return (
    <>
      {hint && (
        <p
          id={idAide}
          className={cn('m-0 text-legende leading-corps text-texte-secondaire', className)}
        >
          {hint}
        </p>
      )}
      {error && (
        <p id={idErreur} className={cn('m-0 text-legende leading-corps text-erreur', className)}>
          {error}
        </p>
      )}
    </>
  )
}

/** Le libellé au-dessus, le contrôle, puis l'aide et l'erreur. */
export function Field({
  id,
  label,
  hint,
  error,
  hideLabel,
  idAide,
  idErreur,
  className,
  children,
}: FieldOwnProps & {
  id: string
  idAide: string
  idErreur: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className={cn(LIBELLE, hideLabel && 'sr-only')}>
        {label}
      </label>
      {children}
      <AideEtErreur hint={hint} error={error} idAide={idAide} idErreur={idErreur} />
    </div>
  )
}
