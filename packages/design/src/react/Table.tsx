'use client'
// La Table (Fiche `produit/composants/table.md`) : une vraie `<table>` dense, légendée, à en-tête
// collant. Le tri passe par un `<button>` dans l'en-tête et se dit par `aria-sort` ; les nombres
// s'alignent à droite en chiffres tabulaires ; la ligne active (la fiche ouverte à côté) prend la
// `selection` et le trait indicateur orange. Une ligne cliquable s'ouvre à la souris partout, et
// au clavier par le bouton de sa première cellule. Les données et le tri restent chez l'appelant.
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { cn, focusRing } from './cn.ts'

export interface TableColumn<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  /** Un nombre : aligné à droite, en chiffres tabulaires. */
  numeric?: boolean
  /** L'en-tête porte un bouton de tri. */
  sortable?: boolean
  /** La mise en page de la colonne (sa largeur). */
  className?: string
}

export interface TableSort {
  key: string
  direction: 'ascending' | 'descending'
}

export interface TableProps<T> {
  /** La légende, qui nomme la Table : « Leads de la campagne ». */
  caption: string
  /** La légende reste lue, mais n'est pas affichée (un En-tête de page la dit déjà). */
  hideCaption?: boolean
  columns: TableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  sort?: TableSort
  /** Appelé avec le nouveau tri : la même colonne s'inverse, une autre part en ordre croissant. */
  onSortChange?: (sort: TableSort) => void
  /** La ligne de la fiche ouverte. */
  activeRowKey?: string | null
  /** Rend chaque ligne cliquable ; sa première cellule devient un bouton. */
  onRowClick?: (row: T) => void
  /** La mise en page seulement (la hauteur du conteneur qui défile). */
  className?: string
}

const INTERACTIFS = 'a, button, input, select, textarea, label, [role="button"]'

function IconeDeTri({ direction }: { direction?: TableSort['direction'] }) {
  const Icone =
    direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown
  return (
    <Icone
      aria-hidden="true"
      className={cn('size-4 shrink-0', direction ? 'text-texte' : 'text-texte-secondaire')}
    />
  )
}

export function Table<T>({
  caption,
  hideCaption = false,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  activeRowKey,
  onRowClick,
  className,
}: TableProps<T>) {
  const trier = (key: string) =>
    onSortChange?.({
      key,
      direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    })
  return (
    <div
      className={cn(
        'overflow-auto rounded-k border border-solid border-trait bg-surface',
        className,
      )}
    >
      <table className="w-full border-separate [border-spacing:0] font-texte text-corps leading-corps text-texte">
        <caption
          className={cn(
            'px-3 py-2 text-left font-titre text-titre-3 leading-sous-titre font-demi-grasse',
            hideCaption && 'sr-only',
          )}
        >
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((colonne, i) => {
              const trie = sort?.key === colonne.key ? sort.direction : undefined
              return (
                <th
                  key={colonne.key}
                  scope="col"
                  aria-sort={trie}
                  className={cn(
                    'sticky top-0 z-10 h-ligne border-0 border-b border-solid border-trait bg-surface px-3 align-middle',
                    'font-demi-grasse text-legende text-texte-secondaire whitespace-nowrap',
                    colonne.numeric ? 'text-right' : 'text-left',
                    // Aligné sur les cellules, qui gardent la place du trait indicateur.
                    i === 0 && 'border-l-(length:--k-epaisseur-indicateur) border-l-transparent',
                    colonne.className,
                  )}
                >
                  {colonne.sortable ? (
                    <button
                      type="button"
                      onClick={() => trier(colonne.key)}
                      className={cn(
                        '-mx-1 inline-flex min-h-cible cursor-pointer items-center gap-1 rounded-k border-0 bg-transparent px-1',
                        'font-texte text-legende leading-corps font-demi-grasse',
                        trie ? 'text-texte' : 'text-texte-secondaire hover:text-texte',
                        colonne.numeric && 'flex-row-reverse',
                        focusRing,
                      )}
                    >
                      {colonne.header}
                      <IconeDeTri direction={trie} />
                    </button>
                  ) : (
                    colonne.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const cle = rowKey(row)
            const active = activeRowKey != null && cle === activeRowKey
            const surClic = onRowClick
              ? (evenement: MouseEvent<HTMLTableRowElement>) => {
                  const cible = (evenement.target as Element).closest(INTERACTIFS)
                  if (cible && !cible.hasAttribute('data-k-ligne')) return
                  onRowClick(row)
                }
              : undefined
            return (
              <tr
                key={cle}
                aria-current={active || undefined}
                onClick={surClic}
                className={cn(
                  'h-ligne',
                  active ? 'bg-selection' : onRowClick && 'cursor-pointer hover:bg-fond',
                )}
              >
                {columns.map((colonne, i) => {
                  const contenu = colonne.cell(row)
                  return (
                    <td
                      key={colonne.key}
                      className={cn(
                        'border-0 border-b border-solid border-trait px-3 py-1 align-middle',
                        colonne.numeric ? 'text-right tabular-nums' : 'text-left',
                        i === 0 &&
                          cn(
                            'border-l-(length:--k-epaisseur-indicateur)',
                            active ? 'border-l-accent' : 'border-l-transparent',
                          ),
                        colonne.className,
                      )}
                    >
                      {i === 0 && onRowClick ? (
                        <button
                          type="button"
                          data-k-ligne=""
                          className={cn(
                            'inline-flex min-h-cible cursor-pointer items-center rounded-k border-0 bg-transparent p-0 text-left font-texte text-corps leading-corps text-texte',
                            active ? 'font-demi-grasse' : 'font-normale',
                            focusRing,
                          )}
                        >
                          {contenu}
                        </button>
                      ) : (
                        contenu
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
