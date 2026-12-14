import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import {
  DefinitionList,
  Pagination,
  Status,
  Table,
  type TableColumn,
  type TableSort,
} from './index.ts'

interface Lead {
  id: string
  societe: string
  ville: string
  appels: number
}

const LEADS: Lead[] = [
  { id: 'a', societe: 'Atelier de menuiserie', ville: 'Rennes', appels: 3 },
  { id: 'b', societe: 'Cabinet comptable', ville: 'Nantes', appels: 12 },
  { id: 'c', societe: 'Agence immobilière', ville: 'Brest', appels: 1 },
]

const COLONNES: TableColumn<Lead>[] = [
  { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
  { key: 'ville', header: 'Ville', cell: (l) => l.ville },
  { key: 'appels', header: 'Appels', cell: (l) => l.appels, numeric: true, sortable: true },
  { key: 'statut', header: 'Statut', cell: () => <Status tone="info">Rendez-vous pris</Status> },
]

function Liste({
  ouvrir,
  active = null,
}: {
  ouvrir?: (lead: Lead) => void
  active?: string | null
}) {
  const [tri, setTri] = useState<TableSort>({ key: 'societe', direction: 'ascending' })
  const lignes = [...LEADS].sort((a, b) => {
    const k = tri.key as keyof Lead
    const ordre = String(a[k]).localeCompare(String(b[k]), 'fr', { numeric: true })
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  return (
    <Table
      caption="Leads de la campagne"
      columns={COLONNES}
      rows={lignes}
      rowKey={(l) => l.id}
      sort={tri}
      onSortChange={setTri}
      activeRowKey={active}
      onRowClick={ouvrir}
    />
  )
}

const premiereColonne = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0]?.textContent)

describe('Table', () => {
  it('est une vraie table, légendée, aux en-têtes de colonne', () => {
    render(<Liste />)
    const table = screen.getByRole('table', { name: 'Leads de la campagne' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual(['Société', 'Ville', 'Appels', 'Statut'])
  })

  it('trie par un bouton d’en-tête, au clavier, et le dit par aria-sort', async () => {
    render(<Liste />)
    const societe = screen.getByRole('columnheader', { name: /Société/ })
    expect(societe.getAttribute('aria-sort')).toBe('ascending')
    expect(screen.getByRole('columnheader', { name: 'Ville' }).getAttribute('aria-sort')).toBeNull()
    expect(premiereColonne()).toEqual([
      'Agence immobilière',
      'Atelier de menuiserie',
      'Cabinet comptable',
    ])
    within(societe).getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    expect(societe.getAttribute('aria-sort')).toBe('descending')
    expect(premiereColonne()?.[0]).toBe('Cabinet comptable')
    await userEvent.click(screen.getByRole('button', { name: /Appels/ }))
    expect(screen.getByRole('columnheader', { name: /Appels/ }).getAttribute('aria-sort')).toBe(
      'ascending',
    )
    expect(societe.getAttribute('aria-sort')).toBeNull()
  })

  it('une colonne non triable n’a pas de bouton', () => {
    render(<Liste />)
    expect(within(screen.getByRole('columnheader', { name: 'Ville' })).queryByRole('button')).toBe(
      null,
    )
  })

  it('aligne les nombres à droite en chiffres tabulaires', () => {
    render(<Liste />)
    const cellule = screen.getByRole('cell', { name: '12' })
    expect(cellule.className).toContain('tabular-nums')
    expect(cellule.className).toContain('text-right')
  })

  it('garde son en-tête collé en haut au défilement', () => {
    render(<Liste />)
    expect(screen.getByRole('columnheader', { name: 'Ville' }).className).toContain('sticky')
  })

  it('une ligne cliquable s’ouvre à la souris comme au clavier, par le bouton de sa première cellule', async () => {
    const ouvrir = vi.fn()
    render(<Liste ouvrir={ouvrir} />)
    await userEvent.click(screen.getByRole('cell', { name: 'Brest' }))
    expect(ouvrir).toHaveBeenLastCalledWith(LEADS[2])
    const bouton = screen.getByRole('button', { name: 'Cabinet comptable' })
    bouton.focus()
    await userEvent.keyboard('{Enter}')
    expect(ouvrir).toHaveBeenLastCalledWith(LEADS[1])
    expect(ouvrir).toHaveBeenCalledTimes(2)
  })

  it('la ligne active le dit, et porte le trait orange de la sélection', () => {
    render(<Liste ouvrir={() => {}} active="b" />)
    const ligne = screen.getByRole('button', { name: 'Cabinet comptable' }).closest('tr')
    expect(ligne?.getAttribute('aria-current')).toBe('true')
    expect(ligne?.className).toContain('bg-selection')
    expect(ligne?.innerHTML).toContain('border-l-accent')
    const autre = screen.getByRole('button', { name: 'Agence immobilière' }).closest('tr')
    expect(autre?.getAttribute('aria-current')).toBeNull()
  })

  it('a une hauteur de ligne minimale, qui grandit avec le texte (WCAG 1.4.12)', () => {
    render(<Liste />)
    const ligne = screen.getAllByRole('row')[1] as HTMLElement
    expect(ligne.className).toContain('h-ligne')
    expect(ligne.className).not.toMatch(/max-h|overflow-hidden/)
  })

  it('n’a aucune violation axe, triable et cliquable', async () => {
    render(<Liste ouvrir={() => {}} active="a" />)
    expect(await violationsAxe()).toEqual([])
  })
})

function Pages({
  changer = () => {},
  total = 12,
}: {
  changer?: (p: number) => void
  total?: number
}) {
  const [page, setPage] = useState(1)
  return (
    <Pagination
      page={page}
      pageCount={total}
      onPageChange={(p) => {
        setPage(p)
        changer(p)
      }}
    />
  )
}

const pages = () =>
  [...screen.getByRole('navigation', { name: 'Pagination' }).querySelectorAll('li')]
    .map((li) => li.textContent)
    .join(' ')

describe('Pagination', () => {
  it('est une navigation nommée, qui marque la page courante', () => {
    render(<Pages />)
    const courante = screen.getByRole('button', { name: 'Page 1' })
    expect(courante.getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Page précédente' })).toHaveProperty('disabled', true)
  })

  it('montre la première, la dernière et les voisines, et élide le reste', async () => {
    render(<Pages />)
    expect(pages()).toBe('1 2 … 12')
    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }))
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    await userEvent.click(screen.getByRole('button', { name: 'Page 4' }))
    expect(pages()).toBe('1 … 3 4 5 … 12')
  })

  it('Précédente et Suivante changent de page, et s’arrêtent aux bornes', async () => {
    const changer = vi.fn()
    render(<Pages changer={changer} total={2} />)
    await userEvent.click(screen.getByRole('button', { name: 'Page suivante' }))
    expect(changer).toHaveBeenLastCalledWith(2)
    expect(screen.getByRole('button', { name: 'Page suivante' })).toHaveProperty('disabled', true)
    await userEvent.click(screen.getByRole('button', { name: 'Page précédente' }))
    expect(changer).toHaveBeenLastCalledWith(1)
  })

  it('ne rend rien pour une seule page', () => {
    const { container } = render(<Pages total={1} />)
    expect(container.innerHTML).toBe('')
  })

  it('n’a aucune violation axe', async () => {
    render(<Pages />)
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Liste de définitions', () => {
  const ITEMS = [
    { term: 'Société', description: 'Cabinet comptable' },
    { term: 'Téléphone', description: '02 99 00 00 00' },
    { term: 'Statut', description: <Status tone="success">Signé</Status> },
  ]

  it('est un vrai <dl>, un terme et sa description par paire', () => {
    const { container } = render(<DefinitionList items={ITEMS} />)
    const dl = container.querySelector('dl')
    expect([...(dl?.querySelectorAll('dt') ?? [])].map((d) => d.textContent)).toEqual([
      'Société',
      'Téléphone',
      'Statut',
    ])
    expect(dl?.querySelectorAll('dd')).toHaveLength(3)
  })

  it('n’a aucune violation axe, en ligne comme empilée', async () => {
    render(
      <>
        <DefinitionList items={ITEMS} />
        <DefinitionList items={ITEMS} layout="stacked" />
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
