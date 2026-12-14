'use client'
// L'Annonce (Fiche `produit/composants/annonce.md`) : le `<Toaster>` de sonner (peer dependency),
// déjà stylé par les rôles de Produit, posé une fois dans le layout ; `toast` est réexporté pour
// qu'un Support n'importe que le paquet. L'annonce flotte comme le Menu (surface flottante, trait,
// ombre du flottant) et dit son ton par le carré du Statut, jamais orange.
import type { ComponentProps } from 'react'
import { Toaster as Sonner, toast } from 'sonner'
import { cn } from './cn.ts'
import { type StatusTone, TONS } from './Status.tsx'

export { toast }

export interface ToasterProps {
  /** Le coin de l'écran ; en bas à droite par défaut, loin de la Barre latérale. */
  position?: ComponentProps<typeof Sonner>['position']
  /** Le nom de la zone d'annonces, lu par le lecteur d'écran. */
  label?: string
  /** Les annonces empilées restent dépliées. */
  expand?: boolean
}

const carre = (ton: StatusTone) => (
  <span aria-hidden="true" className="flex h-[1lh] shrink-0 items-center">
    <span className={cn('size-2', TONS[ton].carre)} />
  </span>
)

export function Toaster({
  position = 'bottom-right',
  label = 'Annonces',
  expand = false,
}: ToasterProps) {
  return (
    <Sonner
      position={position}
      expand={expand}
      containerAriaLabel={label}
      // Le thème suit les variables `--k-*` : rien à passer à sonner.
      theme="light"
      icons={{
        success: carre('success'),
        error: carre('error'),
        warning: carre('warning'),
        info: carre('info'),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            'flex w-[356px] max-w-[calc(100vw-32px)] items-start gap-3 rounded-k border border-solid border-trait-flottant bg-surface-flottante p-3 text-texte shadow-flottant',
            'font-texte text-corps leading-corps',
          ),
          icon: 'flex shrink-0',
          content: 'flex min-w-0 flex-1 flex-col gap-1',
          title: 'font-demi-grasse',
          description: 'text-texte-secondaire',
          actionButton:
            'h-cible shrink-0 cursor-pointer rounded-k border border-solid border-trait-controle bg-surface px-2 font-texte text-legende font-demi-grasse text-texte',
          cancelButton:
            'h-cible shrink-0 cursor-pointer rounded-k border-0 bg-transparent px-2 font-texte text-legende text-texte-secondaire',
        },
      }}
    />
  )
}
