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
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-2 overflow-x-auto border-b border-solid border-trait"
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
                '-mb-px inline-flex h-controle cursor-pointer items-center whitespace-nowrap rounded-t-k border-0 border-b-2 border-solid bg-transparent px-2',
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
