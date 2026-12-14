'use client'
// Le Menu de l'utilisateur (Fiche `produit/composants/menu-de-l-utilisateur.md`) : au pied de la
// Barre latérale, un bouton qui dit qui est connecté et déplie un panneau flottant avec le Choix du
// thème (ADR 0011), les liens de l'appelant et la déconnexion. C'est un dévoilement (bouton à
// `aria-expanded`), pas un `menu` ARIA : il contient un groupe radio, que les flèches d'un Menu
// rendraient inutilisable. Échap le ferme et rend le focus au bouton ; un clic ailleurs le ferme.
import { ChevronsUpDown, LogOut } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Button } from './Button.tsx'
import { cn, focusRing } from './cn.ts'
import { ThemeChoice } from './ThemeChoice.tsx'
import type { Theme } from './theme.ts'

export interface UserMenuProps {
  /** Le nom de la personne connectée. */
  name: string
  /** Une ligne de plus : l'adresse e-mail, l'organisation. */
  detail?: string
  /** Le choix du thème lu par le serveur dans le cookie. */
  theme?: Theme
  onSignOut: () => void
  signOutLabel?: string
  /** Les liens de l'appelant (profil, préférences), entre le Choix du thème et la déconnexion. */
  children?: ReactNode
  /** `aplat` au pied de la Barre latérale (défaut), `surface` dans une page claire. */
  appearance?: 'aplat' | 'surface'
  /** Ouvert au premier rendu. */
  defaultOpen?: boolean
  /** La mise en page seulement. */
  className?: string
}

export function UserMenu({
  name,
  detail,
  theme,
  onSignOut,
  signOutLabel = 'Se déconnecter',
  children,
  appearance = 'aplat',
  defaultOpen = false,
  className,
}: UserMenuProps) {
  const id = useId()
  const [ouvert, setOuvert] = useState(defaultOpen)
  // Le panneau se démonte à la fermeture : le choix fait sur la page survit ici, sans quoi le
  // Choix du thème remonterait avec la valeur lue par le serveur au chargement.
  const [choix, setChoix] = useState<Theme>(theme ?? 'systeme')
  const racine = useRef<HTMLDivElement>(null)
  const bouton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!ouvert) return
    const dehors = (evenement: PointerEvent) => {
      if (!racine.current?.contains(evenement.target as Node)) setOuvert(false)
    }
    document.addEventListener('pointerdown', dehors)
    return () => document.removeEventListener('pointerdown', dehors)
  }, [ouvert])

  const fermer = () => {
    setOuvert(false)
    bouton.current?.focus()
  }

  return (
    <div
      ref={racine}
      className={cn('relative', className)}
      onKeyDown={(evenement) => {
        if (evenement.key !== 'Escape' || !ouvert || evenement.defaultPrevented) return
        evenement.preventDefault()
        fermer()
      }}
    >
      <button
        ref={bouton}
        type="button"
        aria-expanded={ouvert}
        aria-controls={ouvert ? `${id}-panneau` : undefined}
        onClick={() => setOuvert(!ouvert)}
        className={cn(
          'flex w-full min-h-controle cursor-pointer items-center gap-2 rounded-k border-0 bg-transparent px-3 py-1 text-left',
          appearance === 'aplat'
            ? 'text-sur-aplat hover:bg-sur-aplat/10'
            : 'text-texte hover:bg-surface-relevee',
          focusRing,
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-texte text-corps leading-corps font-demi-grasse">
            {name}
          </span>
          {detail && (
            <span className="truncate font-texte text-legende leading-corps">{detail}</span>
          )}
        </span>
        <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0" />
      </button>
      {ouvert && (
        <div
          id={`${id}-panneau`}
          className={cn(
            'absolute bottom-full left-0 z-50 mb-2 flex w-[260px] flex-col gap-3 rounded-k border border-solid border-trait-flottant bg-surface-flottante p-3 text-texte shadow-flottant',
            appearance === 'surface' && 'right-0 left-auto',
          )}
        >
          <ThemeChoice defaultValue={choix} onValueChange={setChoix} />
          {children && (
            <div className="flex flex-col gap-1 font-texte text-corps leading-corps">
              {children}
            </div>
          )}
          <div className="border-0 border-t border-solid border-trait-flottant pt-2">
            <Button
              variant="ghost"
              icon={<LogOut />}
              onClick={onSignOut}
              className="w-full justify-start"
            >
              {signOutLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
