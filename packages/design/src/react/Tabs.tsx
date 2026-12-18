'use client'
// Les Onglets (Fiche `produit/composants/onglets.md`) : une liste d'onglets et le panneau de celui
// qui est choisi, au patron ARIA `tablist`. Un seul arrêt de Tab (l'onglet choisi) ; les flèches,
// Début et Fin parcourent et choisissent en passant (activation automatique, la copie la plus
// avancée des Supports). L'onglet choisi est souligné à l'encre, jamais à l'orange.
//
// Les Onglets à adresses (`TabLinks`, #99) ont le même dessin, mais chaque vue est une page : des
// liens dans une `<nav>` nommée, la vue courante marquée `aria-current="page"` par l'appelant, et
// aucun panneau, puisque la page rend sa vue.
import { type ReactNode, useId } from 'react'
import { cn, focusRing } from './cn.ts'
import { flechesChoisissent, useValeur } from './fleches.ts'
import { lienNatif, type RenderLink } from './lien.ts'

/** La rangée d'onglets : le trait du bas est une ombre intérieure, peinte sous le soulignement. */
const RANGEE =
  'm-0 flex shrink-0 list-none gap-2 overflow-x-auto overflow-y-hidden p-0 [box-shadow:inset_0_-1px_0_var(--k-trait)]'

/** Un onglet, choisi ou non ; l'anneau se trace en dedans, la rangée défilant le couperait. */
const onglet = (choisi: boolean) =>
  cn(
    'inline-flex h-controle cursor-pointer items-center whitespace-nowrap rounded-t-k border-0 border-b-2 border-solid bg-transparent px-2',
    'font-texte text-corps leading-corps no-underline',
    choisi
      ? 'border-b-texte font-demi-grasse text-texte'
      : 'border-b-transparent font-normale text-texte-secondaire hover:text-texte',
    focusRing,
    'focus-visible:-outline-offset-2',
  )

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
        // aussi l'axe vertical défilant. Rien ne déborde de la liste.
        className={RANGEE}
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
              className={cn(onglet(selectionne), 'disabled:cursor-not-allowed disabled:opacity-50')}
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

export interface TabLink {
  /** Un nom court : « Séances », « Stagiaires ». */
  label: string
  href: string
  /** La vue affichée par la page. */
  current?: boolean
}

export interface TabLinksProps {
  /** Le nom de la navigation, pour le lecteur d'écran : « Vues de la session ». */
  label: string
  links: TabLink[]
  /** Le lien du framework ; un `<a>` par défaut. */
  renderLink?: RenderLink
  /** La mise en page seulement. */
  className?: string
}

/** Les vues d'une fiche qui ont chacune leur adresse : des liens, au dessin des Onglets. */
export function TabLinks({ label, links, renderLink = lienNatif, className }: TabLinksProps) {
  return (
    <nav aria-label={label} className={cn('flex flex-col', className)}>
      <ul className={RANGEE}>
        {links.map((lien) => (
          <li key={lien.href} className="flex">
            {renderLink({
              href: lien.href,
              'aria-current': lien.current ? 'page' : undefined,
              className: onglet(Boolean(lien.current)),
              children: lien.label,
            })}
          </li>
        ))}
      </ul>
    </nav>
  )
}
