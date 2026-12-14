'use client'
// La Pagination (Fiche `produit/composants/pagination.md`) : une navigation nommée sous une Table,
// la première et la dernière page, la courante et ses voisines, le reste élidé. La page courante
// se dit par `aria-current="page"`. Elle remplace les paginations recodées dans les Supports. Sans
// total (le serveur ne dit que `hasMore`), elle ne montre que la page courante, entre Précédente et
// Suivante (#61).
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button.tsx'
import { cn } from './cn.ts'

interface PaginationBase {
  /** La page courante, à partir de 1. */
  page: number
  onPageChange: (page: number) => void
  /** Le nom de la navigation, s'il y en a plusieurs sur l'écran. */
  label?: string
  /** La mise en page seulement. */
  className?: string
}

export type PaginationProps = PaginationBase &
  (
    | {
        /** Le nombre de pages, quand le serveur le connaît. */
        pageCount: number
        hasMore?: never
      }
    | {
        /** Sans total : y a-t-il une page après la courante ? */
        hasMore: boolean
        pageCount?: never
      }
  )

/** Les pages montrées, dans l'ordre, et `null` là où des pages sont élidées. */
export function pagesMontrees(page: number, total: number): (number | null)[] {
  const gardees = new Set([1, total, page - 1, page, page + 1])
  const pages: (number | null)[] = []
  for (let p = 1; p <= total; p++) {
    if (gardees.has(p)) pages.push(p)
    else if (pages.at(-1) !== null) pages.push(null)
  }
  return pages
}

export function Pagination({
  page,
  pageCount,
  hasMore,
  onPageChange,
  label = 'Pagination',
  className,
}: PaginationProps) {
  const sansTotal = pageCount === undefined
  if (sansTotal ? page <= 1 && !hasMore : pageCount <= 1) return null
  const pages = sansTotal ? [page] : pagesMontrees(page, pageCount)
  const derniere = sansTotal ? !hasMore : page >= pageCount
  return (
    <nav aria-label={label} className={cn('flex items-center gap-1', className)}>
      <Button
        variant="ghost"
        icon={<ChevronLeft />}
        aria-label="Page précédente"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      />
      <ul className="m-0 flex list-none items-center gap-1 p-0">
        {pages.map((p, i) =>
          p === null ? (
            <li
              key={`elision-apres-${pages[i - 1]}`}
              aria-hidden="true"
              className="inline-flex size-controle items-center justify-center text-texte-secondaire"
            >
              …
            </li>
          ) : (
            <li key={p}>
              <Button
                variant={p === page ? 'secondary' : 'ghost'}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onPageChange(p)}
                className={cn(
                  'min-w-controle px-2 tabular-nums',
                  p === page ? 'font-grasse' : 'font-normale',
                )}
              >
                {p}
              </Button>
            </li>
          ),
        )}
      </ul>
      <Button
        variant="ghost"
        icon={<ChevronRight />}
        aria-label="Page suivante"
        disabled={derniere}
        onClick={() => onPageChange(page + 1)}
      />
    </nav>
  )
}
