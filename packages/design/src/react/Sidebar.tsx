'use client'
// La Barre latérale (Fiche `produit/composants/barre-laterale.md`) : la navigation principale de
// l'Enveloppe, en Aplat (la seule grande surface sombre de Produit, ADR 0005). Le lien de la page
// courante porte `aria-current="page"`, le trait indicateur orange et la demi-grasse. Sous le point
// de rupture `lg`, le même `<header>` devient une barre d'en-tête dont le bouton ouvre la même
// navigation dans un Panneau modal, à gauche. Le Menu de l'utilisateur se pose à son pied. Elle est l'en-tête de
// l'Enveloppe (`<header>`, repère `banner`) : le nom du Support et la navigation y sont rangés.
import { Menu as IconeMenu, X } from 'lucide-react'
import { cloneElement, type ReactElement, type ReactNode, useId, useRef, useState } from 'react'
import { cn, focusRing } from './cn.ts'
import { lienNatif, type RenderLink } from './lien.ts'
import { annulationFerme, echapFerme, useOuverture } from './ouverture.ts'

export interface SidebarLink {
  label: string
  href: string
  /** Une icône Lucide, décorative. */
  icon?: ReactElement
  /** La page courante. */
  current?: boolean
  /** Ce qui attend la personne (les rappels du jour) : un nombre à droite du libellé, lu avec lui. */
  count?: number
}

export interface SidebarSection {
  /** Le titre de la section ; la première n'en a souvent pas. */
  label?: string
  links: SidebarLink[]
}

export interface SidebarProps {
  /** Le nom ou le logo du Support, en tête. */
  brand: ReactNode
  sections: SidebarSection[]
  /** Le pied : le Menu de l'utilisateur. */
  footer?: ReactNode
  /** Le nom de la navigation. */
  label?: string
  /** Le lien du framework ; un `<a>` par défaut. */
  renderLink?: RenderLink
  /** Le nom du bouton qui ouvre la navigation sur mobile. */
  openLabel?: string
  closeLabel?: string
}

const nombre = new Intl.NumberFormat('fr-FR')

const BOUTON_SUR_APLAT = cn(
  'inline-flex size-controle shrink-0 cursor-pointer items-center justify-center rounded-k border-0 bg-transparent text-sur-aplat hover:bg-sur-aplat/10 [&_svg]:size-5',
  focusRing,
)

function Navigation({
  sections,
  label,
  renderLink,
  choisir,
}: Pick<SidebarProps, 'sections' | 'label'> & {
  renderLink: RenderLink
  choisir?: () => void
}) {
  const id = useId()
  return (
    <nav
      aria-label={label}
      className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 py-3"
    >
      {sections.map((section, i) => (
        <div key={section.label ?? `section-${i}`} className="flex flex-col gap-1">
          {section.label && (
            <span
              id={`${id}-${i}`}
              className="px-3 pb-1 font-texte text-legende leading-corps font-demi-grasse text-sur-aplat"
            >
              {section.label}
            </span>
          )}
          <ul
            aria-labelledby={section.label ? `${id}-${i}` : undefined}
            className="m-0 flex list-none flex-col gap-px p-0"
          >
            {section.links.map((lien) => (
              <li key={lien.href}>
                {renderLink({
                  href: lien.href,
                  'aria-current': lien.current ? 'page' : undefined,
                  onClick: choisir,
                  className: cn(
                    'flex min-h-controle items-center gap-3 rounded-k border-0 border-l-(length:--k-epaisseur-indicateur) border-solid px-3 py-1',
                    'font-texte text-corps leading-corps text-sur-aplat no-underline [&_svg]:size-4 [&_svg]:shrink-0',
                    lien.current
                      ? 'border-l-accent bg-sur-aplat/10 font-demi-grasse'
                      : 'border-l-transparent font-normale hover:bg-sur-aplat/10',
                    focusRing,
                  ),
                  children: (
                    <>
                      {lien.icon &&
                        cloneElement(lien.icon as ReactElement<{ 'aria-hidden'?: string }>, {
                          'aria-hidden': 'true',
                        })}
                      {lien.label}
                      {lien.count ? (
                        <span className="ml-auto min-w-5 rounded-full bg-sur-aplat/10 px-1 text-center font-texte text-legende leading-corps font-demi-grasse text-sur-aplat tabular-nums">
                          {` ${nombre.format(lien.count)}`}
                        </span>
                      ) : null}
                    </>
                  ),
                })}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function PanneauMobile({
  fermer,
  closeLabel,
  ...props
}: Omit<SidebarProps, 'openLabel' | 'renderLink'> & {
  renderLink: RenderLink
  fermer: () => void
  closeLabel: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  useOuverture({ conteneur: dialog, modal: true, zones: [corps] })
  return (
    <dialog
      ref={dialog}
      aria-label={props.label}
      onKeyDown={echapFerme(fermer)}
      onCancel={annulationFerme(fermer)}
      onClick={(e) => {
        if (e.target === dialog.current) fermer()
      }}
      className="fixed inset-y-0 left-0 m-0 h-full max-h-full w-[min(280px,85vw)] max-w-none flex-col border-0 bg-aplat p-0 text-sur-aplat outline-none backdrop:bg-voile open:flex"
    >
      <div className="flex h-ligne shrink-0 items-center gap-2 px-3">
        <div className="min-w-0 flex-1 font-titre text-corps font-grasse">{props.brand}</div>
        <button type="button" aria-label={closeLabel} onClick={fermer} className={BOUTON_SUR_APLAT}>
          <X aria-hidden="true" />
        </button>
      </div>
      <div ref={corps} className="flex min-h-0 flex-1 flex-col">
        <Navigation {...props} choisir={fermer} />
        {props.footer && <div className="shrink-0 p-2">{props.footer}</div>}
      </div>
    </dialog>
  )
}

export function Sidebar({
  brand,
  sections,
  footer,
  label = 'Navigation principale',
  renderLink = lienNatif,
  openLabel = 'Ouvrir la navigation',
  closeLabel = 'Fermer la navigation',
}: SidebarProps) {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <header
        data-k-barre=""
        className={cn(
          'sticky top-0 z-20 flex h-ligne items-center gap-2 bg-aplat px-2 text-sur-aplat',
          'lg:h-dvh lg:w-[240px] lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-0 lg:px-0',
        )}
      >
        <button
          type="button"
          aria-label={openLabel}
          aria-expanded={ouvert}
          onClick={() => setOuvert(true)}
          className={cn(BOUTON_SUR_APLAT, 'lg:hidden')}
        >
          <IconeMenu aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1 font-titre text-corps font-grasse lg:flex lg:h-ligne lg:flex-none lg:items-center lg:px-5">
          {brand}
        </div>
        <div className="hidden min-h-0 flex-1 flex-col lg:flex">
          <Navigation sections={sections} label={label} renderLink={renderLink} />
          {footer && <div className="shrink-0 p-2">{footer}</div>}
        </div>
      </header>
      {ouvert && (
        <PanneauMobile
          brand={brand}
          sections={sections}
          footer={footer}
          label={label}
          renderLink={renderLink}
          closeLabel={closeLabel}
          fermer={() => setOuvert(false)}
        />
      )}
    </>
  )
}
