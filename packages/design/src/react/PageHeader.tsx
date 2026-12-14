// L'En-tête de page (Fiche `produit/composants/en-tete-de-page.md`) : en haut du contenu de
// l'Enveloppe, le fil d'Ariane passé en prop, le seul `h1` de la page, sa description et ses
// actions à droite. Il remplace les en-têtes recodés dans chaque Support.
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn, focusRing } from './cn.ts'
import { lienNatif, type RenderLink } from './lien.ts'

export interface BreadcrumbItem {
  label: string
  /** Sans lien : la page courante, en dernier. */
  href?: string
}

export interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** Du plus large à la page courante, incluse. */
  breadcrumb?: BreadcrumbItem[]
  /** Les Boutons de la page ; un seul principal. */
  actions?: ReactNode
  /** Le lien du framework ; un `<a>` par défaut. */
  renderLink?: RenderLink
  /** La mise en page seulement. */
  className?: string
}

export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
  renderLink = lienNatif,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <nav aria-label="Fil d’Ariane">
          <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 font-texte text-legende leading-corps text-texte-secondaire">
            {breadcrumb.map((item, i) => {
              const dernier = i === breadcrumb.length - 1
              return (
                <li key={`${item.label}-${i}`} className="inline-flex items-center gap-1">
                  {item.href && !dernier ? (
                    renderLink({
                      href: item.href,
                      className: cn(
                        'inline-flex min-h-cible items-center rounded-k text-texte-secondaire underline-offset-2 hover:text-texte hover:underline',
                        focusRing,
                      ),
                      children: item.label,
                    })
                  ) : (
                    <span aria-current={dernier ? 'page' : undefined} className="text-texte">
                      {item.label}
                    </span>
                  )}
                  {!dernier && <ChevronRight aria-hidden="true" className="size-4" />}
                </li>
              )
            })}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="m-0 font-titre text-titre-1 leading-titre font-grasse tracking-titre text-texte">
            {title}
          </h1>
          {description && (
            <p className="m-0 font-texte text-corps leading-corps text-texte-secondaire">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
