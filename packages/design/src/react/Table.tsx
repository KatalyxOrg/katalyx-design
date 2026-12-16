'use client'
// La Table (Fiche `produit/composants/table.md`) : une vraie `<table>` dense, légendée, à en-tête
// collant. Le tri passe par un `<button>` dans l'en-tête et se dit par `aria-sort` ; les nombres
// s'alignent à droite en chiffres tabulaires ; la ligne active (la fiche ouverte à côté) prend la
// `selection` et le trait indicateur orange. Une ligne cliquable s'ouvre à la souris partout, et
// au clavier par le bouton de sa première cellule. Les données et le tri restent chez l'appelant.
// La sélection multiple a sa colonne de cases, en premier, hors du bouton de la ligne ; le
// chargement et l'état vide se posent dans le cadre, sous l'en-tête qui reste (#58). Une ligne non
// choisissable garde une case désactivée, et un plafond désactive les cases restantes : « tout » se
// juge parmi les lignes choisissables, dans la limite du plafond (#66).
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { Checkbox } from './Checkbox.tsx'
import { cn, focusRing } from './cn.ts'
import { Skeleton } from './Skeleton.tsx'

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

export interface TableSelection<T> {
  /** Les clés (`rowKey`) des lignes choisies. */
  selected: readonly string[]
  /** Appelé avec les clés choisies : celles hors des lignes affichées d'abord, puis dans l'ordre
   * des lignes. */
  onChange: (selected: string[]) => void
  /** Le nom de la case d'une ligne : « Sélectionner Cabinet comptable ». */
  rowLabel: (row: T) => string
  /** Le nom de la case d'en-tête. Défaut : « Sélectionner toutes les lignes ». */
  allLabel?: string
  /** La ligne peut-elle être choisie ? Sinon sa case est désactivée. Défaut : toutes. */
  isRowSelectable?: (row: T) => boolean
  /** Le nombre de lignes choisies au plus : au-delà, les cases restantes sont désactivées. */
  max?: number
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
  /** Une première colonne de cases, et une case d'en-tête à trois états pour tout choisir. */
  selection?: TableSelection<T>
  /** Des lignes de squelette sous l'en-tête, la table dite occupée (`aria-busy`). */
  loading?: boolean
  /** Le nombre de lignes de squelette. Défaut : 5. */
  loadingRows?: number
  /** Ce qui s'affiche sur toute la largeur quand il n'y a aucune ligne (un État vide). */
  empty?: ReactNode
  /** La mise en page seulement (la hauteur du conteneur qui défile). */
  className?: string
}

const INTERACTIFS = 'a, button, input, select, textarea, label, [role="button"]'

/** La place du trait indicateur, sur la première cellule de chaque ligne et de l'en-tête. */
const INDICATEUR = 'border-l-(length:--k-epaisseur-indicateur)'
const CELLULE = 'border-0 border-b border-solid border-trait px-3 py-1 align-middle'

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
  selection,
  loading = false,
  loadingRows = 5,
  empty,
  className,
}: TableProps<T>) {
  const trier = (key: string) =>
    onSortChange?.({
      key,
      direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending',
    })
  const largeur = columns.length + (selection ? 1 : 0)
  const cles = rows.map(rowKey)
  const choisies = new Set(selection?.selected)
  const choisissables = new Set(
    selection?.isRowSelectable ? rows.filter(selection.isRowSelectable).map(rowKey) : cles,
  )
  // Les clés choisies hors des lignes affichées (une autre page) restent choisies et comptent
  // pour le plafond.
  const affichees = new Set(cles)
  const ailleurs = [...choisies].filter((c) => !affichees.has(c))
  const nombre = cles.filter((c) => choisies.has(c)).length
  const plein = selection?.max != null && choisies.size >= selection.max
  const toutes =
    choisissables.size > 0 &&
    ((plein && nombre > 0) || [...choisissables].every((c) => choisies.has(c)))
  const partie = !toutes && nombre > 0
  const changer = (lignes: string[]) => selection?.onChange([...ailleurs, ...lignes])
  /** Tout : complète la sélection par les choisissables, dans l'ordre affiché, jusqu'au plafond ;
   * ce qu'on a déjà coché reste. Rien : seules les lignes qu'on ne peut plus décocher restent. */
  const basculerTout = () => {
    let reste = (selection?.max ?? Number.POSITIVE_INFINITY) - choisies.size
    changer(
      toutes
        ? cles.filter((c) => choisies.has(c) && !choisissables.has(c))
        : cles.filter((c) => choisies.has(c) || (choisissables.has(c) && reste-- > 0)),
    )
  }
  const basculer = (cle: string) =>
    changer(cles.filter((c) => (c === cle ? !choisies.has(c) : choisies.has(c))))
  return (
    <div
      className={cn(
        // `relative` : un libellé masqué (`sr-only`, en absolu) reste rogné par le cadre, au lieu
        // d'élargir la page (#63).
        'relative overflow-auto rounded-k border border-solid border-trait bg-surface',
        className,
      )}
    >
      <table
        aria-busy={loading || undefined}
        className="w-full border-separate [border-spacing:0] font-texte text-corps leading-corps text-texte"
      >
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
            {selection && (
              <th
                scope="col"
                className={cn(
                  'sticky top-0 z-10 h-ligne w-px border-0 border-b border-solid border-trait bg-surface pr-0 pl-2 align-middle',
                  INDICATEUR,
                  'border-l-transparent',
                )}
              >
                <Checkbox
                  hideLabel
                  label={selection.allLabel ?? 'Sélectionner toutes les lignes'}
                  checked={toutes}
                  indeterminate={partie}
                  disabled={loading || choisissables.size === 0 || (plein && nombre === 0)}
                  onChange={basculerTout}
                />
              </th>
            )}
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
                    i === 0 && !selection && cn(INDICATEUR, 'border-l-transparent'),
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
          {loading &&
            Array.from({ length: loadingRows }, (_, n) => (
              <tr key={n} className="h-ligne">
                {Array.from({ length: largeur }, (_, i) => (
                  <td
                    key={i}
                    className={cn(CELLULE, i === 0 && cn(INDICATEUR, 'border-l-transparent'))}
                  >
                    <Skeleton
                      className={cn(
                        'w-full max-w-[160px]',
                        columns[i - (selection ? 1 : 0)]?.numeric && 'ml-auto max-w-[64px]',
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          {!loading && rows.length === 0 && empty != null && (
            <tr>
              <td colSpan={largeur} className="border-0 px-3 py-6 align-middle">
                {empty}
              </td>
            </tr>
          )}
          {!loading &&
            rows.map((row) => {
              const cle = rowKey(row)
              const active = activeRowKey != null && cle === activeRowKey
              const surClic = onRowClick
                ? (evenement: MouseEvent<HTMLTableRowElement>) => {
                    const cible = (evenement.target as Element).closest(INTERACTIFS)
                    if (cible && !cible.hasAttribute('data-k-ligne')) return
                    // Un clic hors du bouton de ligne lui donne le focus : la fiche qui s'ouvre le retient
                    // comme déclencheur et le lui rend à la fermeture (#68, WCAG 2.4.3).
                    if (!cible)
                      evenement.currentTarget
                        .querySelector<HTMLElement>('[data-k-ligne]')
                        ?.focus({ preventScroll: true })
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
                  {selection && (
                    <td
                      // La cellule de la case n'ouvre pas la ligne : on y vise la case.
                      onClick={(e) => e.stopPropagation()}
                      className={cn(
                        CELLULE,
                        'w-px pr-0 pl-2',
                        INDICATEUR,
                        active ? 'border-l-accent' : 'border-l-transparent',
                      )}
                    >
                      <Checkbox
                        hideLabel
                        label={selection.rowLabel(row)}
                        checked={choisies.has(cle)}
                        disabled={!choisissables.has(cle) || (plein && !choisies.has(cle))}
                        onChange={() => basculer(cle)}
                      />
                    </td>
                  )}
                  {columns.map((colonne, i) => {
                    const contenu = colonne.cell(row)
                    return (
                      <td
                        key={colonne.key}
                        className={cn(
                          CELLULE,
                          colonne.numeric ? 'text-right tabular-nums' : 'text-left',
                          i === 0 &&
                            !selection &&
                            cn(INDICATEUR, active ? 'border-l-accent' : 'border-l-transparent'),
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
