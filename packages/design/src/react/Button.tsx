'use client'
// Le Bouton (Fiche `produit/composants/bouton.md`) : un `<button>` natif, ou l'élément qu'on lui
// passe par `render` (le lien du framework, sans dépendre de Next). Le principal porte l'orange avec
// un texte à l'encre (`sur-accent`, ADR 0005). En chargement, il reste atteignable, se dit occupé et
// s'annonce dans une zone `status` présente dès le premier rendu.
import { LoaderCircle } from 'lucide-react'
import {
  type ButtonHTMLAttributes,
  cloneElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { cn, focusRing } from './cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md'

interface CommonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children' | 'aria-label'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Une icône Lucide, avant le libellé ; décorative. */
  icon?: ReactElement
  /** L'action est en cours : le Bouton reste atteignable, se dit occupé et ignore les clics. */
  loading?: boolean
  /** Ce que la zone d'annonce dit pendant le chargement. */
  loadingLabel?: string
  type?: 'button' | 'submit' | 'reset'
  /**
   * L'élément à rendre à la place du `<button>` : un lien (`<a href>`, le `Link` du framework). Il
   * reçoit les classes, le contenu et les props du Bouton.
   */
  render?: ReactElement<Record<string, unknown>>
  /** La mise en page seulement (marges, largeur, placement) : la variante passe par les props. */
  className?: string
  ref?: Ref<HTMLButtonElement>
}

/** Un Bouton à libellé, ou une icône seule nommée par `aria-label` (Floor, ADR 0012). */
export type ButtonProps = CommonProps &
  (
    | { children: ReactNode; 'aria-label'?: string }
    | { children?: undefined; icon: ReactElement; 'aria-label': string }
  )

const VARIANTES: Record<ButtonVariant, string> = {
  primary: 'border-accent bg-accent text-sur-accent hover:brightness-94 active:brightness-90',
  secondary:
    'border-trait-controle bg-surface text-texte hover:bg-surface-relevee active:bg-surface-relevee',
  ghost:
    'border-transparent bg-transparent text-texte hover:bg-surface-relevee active:bg-surface-relevee',
  danger: 'border-erreur bg-surface text-erreur hover:bg-fond active:bg-fond',
}

const TAILLES: Record<ButtonSize, { avecTexte: string; iconeSeule: string }> = {
  sm: { avecTexte: 'h-cible gap-1 px-2', iconeSeule: 'size-cible' },
  md: { avecTexte: 'h-controle gap-2 px-3', iconeSeule: 'size-controle' },
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading = false,
  loadingLabel = 'Chargement en cours',
  type = 'button',
  render,
  className,
  children,
  onClick,
  disabled,
  ref,
  ...props
}: ButtonProps) {
  const iconeSeule = children === undefined || children === null || children === false
  const classes = cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-k border border-solid',
    'font-texte text-corps leading-corps font-demi-grasse no-underline',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress',
    '[&_svg]:size-4 [&_svg]:shrink-0',
    focusRing,
    VARIANTES[variant],
    iconeSeule ? TAILLES[size].iconeSeule : TAILLES[size].avecTexte,
    className,
  )
  const contenu = (
    <>
      {loading ? (
        <LoaderCircle aria-hidden="true" className="motion-safe:animate-tourner" />
      ) : (
        icon &&
        cloneElement(icon as ReactElement<{ 'aria-hidden'?: string }>, { 'aria-hidden': 'true' })
      )}
      {children}
    </>
  )
  const surClic = (evenement: MouseEvent<HTMLButtonElement>) => {
    if (loading) evenement.preventDefault()
    else onClick?.(evenement)
  }

  const element = render ? (
    cloneElement(render, {
      ...props,
      ref,
      className: cn(classes, render.props.className as string | undefined),
      onClick: surClic,
      'aria-busy': loading || undefined,
      'aria-disabled': loading || undefined,
      children: contenu,
    })
  ) : (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      className={classes}
      onClick={surClic}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
    >
      {contenu}
    </button>
  )

  return (
    <>
      {element}
      <span role="status" className="sr-only">
        {loading ? loadingLabel : ''}
      </span>
    </>
  )
}
