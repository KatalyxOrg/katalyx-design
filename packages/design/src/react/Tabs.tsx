'use client'
// Les Onglets (Fiche `produit/composants/onglets.md`) : une liste d'onglets et le panneau de celui
// qui est choisi, au patron ARIA `tablist`. Un seul arrêt de Tab (l'onglet choisi) ; les flèches,
// Début et Fin parcourent et choisissent en passant (activation automatique, la copie la plus
// avancée des Supports). L'onglet choisi est souligné à l'encre, jamais à l'orange.
import { type ReactNode, useId } from 'react'
import { cn, focusRing } from './cn.ts'
import { flechesChoisissent, useValeur } from './fleches.ts'

export interface TabItem {
  value: string
  /** Un nom court : « Appels », « Notes ». */
  label: string
  content: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  /** Le nom de la liste d'onglets, pour le lecteur d'écran : « Fiche du lead ». */
  label: string
  items: TabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** La mise en page seulement. */
  className?: string
}

export function Tabs({ label, items, value, defaultValue, onValueChange, className }: TabsProps) {
  const id = useId()
  const premier = items.find((i) => !i.disabled)?.value ?? ''
  const [choisi, choisir] = useValeur(value, defaultValue ?? premier, onValueChange)
  const courant = items.find((i) => i.value === choisi)
  const actifs = items.map((i) => !i.disabled)
  return (
    // La racine prend la hauteur de son contenu : posée dans un corps qui défile (Panneau, Fenêtre),
    // elle ne s'écrase pas sur la hauteur disponible (#64).
    <div className={cn('flex flex-col', className)}>
      <div
        role="tablist"
        aria-label={label}
        // `shrink-0` : la liste garde sa hauteur. `overflow-y-hidden` : `overflow-x-auto` seul rend
        // aussi l'axe vertical défilant. Le trait du bas est une ombre intérieure, peinte sous le
        // soulignement de l'onglet choisi : rien ne déborde de la liste.
        className="flex shrink-0 gap-2 overflow-x-auto overflow-y-hidden [box-shadow:inset_0_-1px_0_var(--k-trait)]"
      >
        {items.map((item, index) => {
          const selectionne = item.value === choisi
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`${id}-onglet-${index}`}
              aria-selected={selectionne}
              aria-controls={selectionne ? `${id}-panneau` : undefined}
              tabIndex={selectionne ? 0 : -1}
              disabled={item.disabled}
              onClick={() => choisir(item.value)}
              onKeyDown={flechesChoisissent(
                index,
                actifs,
                (i) => choisir(items[i]?.value ?? choisi),
                '[role="tab"]',
              )}
              className={cn(
                'inline-flex h-controle cursor-pointer items-center whitespace-nowrap rounded-t-k border-0 border-b-2 border-solid bg-transparent px-2',
                'font-texte text-corps leading-corps',
                'disabled:cursor-not-allowed disabled:opacity-50',
                selectionne
                  ? 'border-b-texte font-demi-grasse text-texte'
                  : 'border-b-transparent font-normale text-texte-secondaire hover:text-texte',
                // L'anneau se trace en dedans : la liste défile, et couperait un anneau au-dehors.
                focusRing,
                'focus-visible:-outline-offset-2',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {courant && (
        <div
          role="tabpanel"
          id={`${id}-panneau`}
          aria-labelledby={`${id}-onglet-${items.indexOf(courant)}`}
          tabIndex={0}
          className={cn('min-h-0 flex-1 pt-4 font-texte text-corps leading-corps', focusRing)}
        >
          {courant.content}
        </div>
      )}
    </div>
  )
}
