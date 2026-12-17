import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import {
  Button,
  DefinitionList,
  Menu,
  Pagination,
  Panel,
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

  it('son cadre défilant est positionné : un libellé masqué n’élargit pas la page (#63)', () => {
    render(<Liste />)
    const cadre = screen.getByRole('table').parentElement
    expect(cadre?.className).toContain('overflow-auto')
    expect(cadre?.className).toContain('relative')
  })
})

function Selection({
  ouvrir,
  initial = [],
  isRowSelectable,
  max,
}: {
  ouvrir?: (lead: Lead) => void
  initial?: string[]
  isRowSelectable?: (lead: Lead) => boolean
  max?: number
}) {
  const [choisis, setChoisis] = useState<string[]>(initial)
  return (
    <>
      <output>{choisis.join(',')}</output>
      <Table
        caption="Leads de la campagne"
        columns={COLONNES}
        rows={LEADS}
        rowKey={(l) => l.id}
        onRowClick={ouvrir}
        selection={{
          selected: choisis,
          onChange: setChoisis,
          rowLabel: (l) => `Sélectionner ${l.societe}`,
          isRowSelectable,
          max,
        }}
      />
    </>
  )
}

const choisis = () => document.querySelector('output')?.textContent
const caseDe = (societe: string) =>
  screen.getByRole('checkbox', { name: `Sélectionner ${societe}` }) as HTMLInputElement
const caseTout = () =>
  screen.getByRole('checkbox', { name: 'Sélectionner toutes les lignes' }) as HTMLInputElement

describe('Table : sélection, chargement et vide (#58)', () => {
  it('ajoute une première colonne de cases, nommées, hors du bouton de la ligne', async () => {
    const ouvrir = vi.fn()
    render(<Selection ouvrir={ouvrir} />)
    const entetes = screen.getAllByRole('columnheader')
    expect(entetes).toHaveLength(COLONNES.length + 1)
    const tout = within(entetes[0] as HTMLElement).getByRole('checkbox', {
      name: 'Sélectionner toutes les lignes',
    })
    const caseB = screen.getByRole('checkbox', { name: 'Sélectionner Cabinet comptable' })
    expect(caseB.closest('button')).toBeNull()
    await userEvent.click(caseB)
    expect(choisis()).toBe('b')
    expect(ouvrir).not.toHaveBeenCalled()
    // Une partie choisie : la case d'en-tête est indéterminée ; un clic choisit tout.
    expect((tout as HTMLInputElement).indeterminate).toBe(true)
    await userEvent.click(tout)
    expect(choisis()).toBe('a,b,c')
    expect((tout as HTMLInputElement).checked).toBe(true)
    await userEvent.click(tout)
    expect(choisis()).toBe('')
    // La ligne s'ouvre toujours par le bouton de sa première cellule de données.
    await userEvent.click(screen.getByRole('button', { name: 'Atelier de menuiserie' }))
    expect(ouvrir).toHaveBeenCalledWith(LEADS[0])
  })

  it('isRowSelectable : la case d’une ligne non choisissable est désactivée, « tout » la laisse (#66)', async () => {
    render(<Selection isRowSelectable={(l) => l.appels > 1} />)
    expect(caseDe('Agence immobilière').disabled).toBe(true)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('a,b')
    expect(caseTout().checked).toBe(true)
    expect(caseTout().indeterminate).toBe(false)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('')
  })

  it('isRowSelectable : une ligne déjà choisie mais plus choisissable reste cochée, et « rien » la garde (#66)', async () => {
    render(<Selection initial={['c']} isRowSelectable={(l) => l.appels > 1} />)
    const caseC = caseDe('Agence immobilière')
    expect(caseC.checked).toBe(true)
    expect(caseC.disabled).toBe(true)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('a,b,c')
    await userEvent.click(caseTout())
    expect(choisis()).toBe('c')
  })

  it('max : « tout » choisit les premières lignes, puis les autres cases se désactivent (#66)', async () => {
    render(<Selection max={2} />)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('a,b')
    expect(caseTout().checked).toBe(true)
    expect(caseDe('Agence immobilière').disabled).toBe(true)
    // Sous le plafond, les cases se rouvrent ; « tout » compte n’importe quelles lignes.
    await userEvent.click(caseDe('Cabinet comptable'))
    expect(caseDe('Agence immobilière').disabled).toBe(false)
    expect(caseTout().indeterminate).toBe(true)
    await userEvent.click(caseDe('Agence immobilière'))
    expect(choisis()).toBe('a,c')
    expect(caseTout().checked).toBe(true)
    expect(caseDe('Cabinet comptable').disabled).toBe(true)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('')
  })

  it('max : « tout » complète ce qui est déjà coché, sans le décocher (#66)', async () => {
    render(<Selection initial={['c']} max={2} />)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('a,c')
  })

  it('les clés hors des lignes affichées restent choisies et comptent pour le plafond (#66)', async () => {
    render(<Selection initial={['x']} max={2} />)
    await userEvent.click(caseDe('Atelier de menuiserie'))
    expect(choisis()).toBe('x,a')
    expect(caseDe('Cabinet comptable').disabled).toBe(true)
    expect(caseTout().checked).toBe(true)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('x')
  })

  it('plafond atteint ailleurs : la case d’en-tête et les cases sont désactivées (#66)', () => {
    render(<Selection initial={['x']} max={1} />)
    expect(caseTout().disabled).toBe(true)
    expect(caseDe('Atelier de menuiserie').disabled).toBe(true)
  })

  it('sans ligne choisissable : la case d’en-tête est désactivée (#66)', () => {
    render(<Selection isRowSelectable={() => false} />)
    expect(caseTout().disabled).toBe(true)
  })

  it('un clic dans la cellule de la case n’ouvre pas la ligne', async () => {
    const ouvrir = vi.fn()
    render(<Selection ouvrir={ouvrir} />)
    const cellule = screen
      .getByRole('checkbox', { name: 'Sélectionner Agence immobilière' })
      .closest('td') as HTMLElement
    await userEvent.click(cellule)
    expect(ouvrir).not.toHaveBeenCalled()
  })

  it('pendant le chargement : l’en-tête reste, des lignes de squelette, la table occupée', () => {
    render(<Table caption="Leads" columns={COLONNES} rows={[]} rowKey={(l) => l.id} loading />)
    const table = screen.getByRole('table')
    expect(table.getAttribute('aria-busy')).toBe('true')
    expect(screen.getAllByRole('columnheader')).toHaveLength(COLONNES.length)
    const lignes = screen.getAllByRole('row').slice(1)
    expect(lignes.length).toBeGreaterThan(0)
    expect(within(lignes[0] as HTMLElement).getAllByRole('cell')).toHaveLength(COLONNES.length)
    expect(lignes[0]?.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('sans ligne : l’état vide dans le cadre, sur toute la largeur', () => {
    render(
      <Table
        caption="Leads"
        columns={COLONNES}
        rows={[]}
        rowKey={(l) => l.id}
        selection={{ selected: [], onChange: () => {}, rowLabel: (l) => l.societe }}
        empty={<p>Aucun lead dans cette liste.</p>}
      />,
    )
    const cellule = screen.getByRole('cell', { name: 'Aucun lead dans cette liste.' })
    expect(cellule.getAttribute('colspan')).toBe(String(COLONNES.length + 1))
    expect(
      screen.queryByRole('checkbox', { name: 'Sélectionner toutes les lignes' }),
    ).toHaveProperty('disabled', true)
  })

  it('n’a aucune violation axe, avec la sélection', async () => {
    render(<Selection ouvrir={() => {}} />)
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

  it('sans total (hasMore) : Précédente, la page courante, Suivante tant qu’il en reste (#61)', async () => {
    const changer = vi.fn()
    function SansTotal() {
      const [page, setPage] = useState(1)
      return (
        <Pagination
          page={page}
          hasMore={page < 3}
          onPageChange={(p) => {
            setPage(p)
            changer(p)
          }}
        />
      )
    }
    render(<SansTotal />)
    expect(pages()).toBe('1')
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Page précédente' })).toHaveProperty('disabled', true)
    await userEvent.click(screen.getByRole('button', { name: 'Page suivante' }))
    await userEvent.click(screen.getByRole('button', { name: 'Page suivante' }))
    expect(changer).toHaveBeenLastCalledWith(3)
    expect(pages()).toBe('3')
    expect(screen.getByRole('button', { name: 'Page suivante' })).toHaveProperty('disabled', true)
    expect(await violationsAxe()).toEqual([])
  })

  it('sans total, ne rend rien pour une seule page', () => {
    const { container } = render(<Pagination page={1} hasMore={false} onPageChange={() => {}} />)
    expect(container.innerHTML).toBe('')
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

describe('Table : le focus d’une ligne cliquée (#68)', () => {
  function ListeEtFiche() {
    const [ouvert, setOuvert] = useState<string | null>(null)
    return (
      <>
        <Liste ouvrir={(l) => setOuvert(l.id)} active={ouvert} />
        <Panel modal open={ouvert !== null} onOpenChange={() => setOuvert(null)} title="La fiche" />
      </>
    )
  }

  it('fiche toujours ouverte : Fermer rend le focus à la dernière ligne choisie', async () => {
    function ListeEtFicheACote() {
      const [ouvert, setOuvert] = useState<string | null>(null)
      return (
        <>
          <Liste ouvrir={(l) => setOuvert(l.id)} active={ouvert} />
          <Panel open={ouvert !== null} onOpenChange={() => setOuvert(null)} title="La fiche" />
        </>
      )
    }
    render(<ListeEtFicheACote />)
    await userEvent.click(screen.getByRole('cell', { name: 'Rennes' }))
    await userEvent.click(screen.getByRole('cell', { name: 'Nantes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cabinet comptable' }))
  })

  it('un Menu ouvert depuis la fiche ne devient pas le déclencheur', async () => {
    function ListeEtFicheAMenu() {
      const [ouvert, setOuvert] = useState<string | null>(null)
      return (
        <>
          <Liste ouvrir={(l) => setOuvert(l.id)} active={ouvert} />
          <Panel open={ouvert !== null} onOpenChange={() => setOuvert(null)} title="La fiche">
            <Menu
              trigger={<Button>Actions</Button>}
              items={[{ label: 'Renommer', onSelect: () => {} }]}
            />
          </Panel>
        </>
      )
    }
    render(<ListeEtFicheAMenu />)
    await userEvent.click(screen.getByRole('cell', { name: 'Rennes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    const ligne = await screen.findByRole('menuitem', { name: 'Renommer' })
    // Le Menu a le focus et il est encore dans la page quand la fiche se ferme.
    ligne.focus()
    screen.getByRole('button', { name: 'Fermer', hidden: true }).focus()
    screen.getByRole('button', { name: 'Fermer', hidden: true }).click()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'Atelier de menuiserie', hidden: true }),
      ),
    )
  })

  it('un clic sur une cellule donne le focus à la ligne, que le Panneau lui rend', async () => {
    render(<ListeEtFiche />)
    await userEvent.click(screen.getByRole('cell', { name: 'Nantes' }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cabinet comptable' }))
  })
})

interface Contrat {
  id: string
  client: string
  ville: string | null
  montant: number
}

const CONTRATS: Contrat[] = [
  { id: 'a', client: 'Atelier de menuiserie', ville: 'Rennes', montant: 3 },
  { id: 'b', client: 'Cabinet comptable', ville: null, montant: 12 },
  { id: 'c', client: 'Agence immobilière', ville: 'Brest', montant: 1 },
]

const COLONNES_EMPILEES: TableColumn<Contrat>[] = [
  { key: 'client', header: 'Client', cell: (c) => c.client, sortable: true },
  { key: 'ville', header: 'Ville', cell: (c) => c.ville },
  { key: 'montant', header: 'Montant', cell: (c) => c.montant, numeric: true, sortable: true },
  {
    key: 'actions',
    header: 'Actions',
    actions: true,
    cell: (c) => <Button aria-label={`Appeler ${c.client}`}>Appeler</Button>,
  },
]

function Empilee({
  ouvrir,
  active = null,
}: {
  ouvrir?: (contrat: Contrat) => void
  active?: string | null
}) {
  const [tri, setTri] = useState<TableSort>({ key: 'client', direction: 'ascending' })
  const [choisis, setChoisis] = useState<string[]>([])
  const lignes = [...CONTRATS].sort((a, b) => {
    const ordre =
      tri.key === 'montant' ? a.montant - b.montant : a.client.localeCompare(b.client, 'fr')
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  return (
    <>
      <output>{choisis.join(',')}</output>
      <Table
        stacked
        caption="Contrats"
        columns={COLONNES_EMPILEES}
        rows={lignes}
        rowKey={(c) => c.id}
        sort={tri}
        onSortChange={setTri}
        activeRowKey={active}
        onRowClick={ouvrir}
        selection={{
          selected: choisis,
          onChange: setChoisis,
          rowLabel: (c) => `Sélectionner ${c.client}`,
        }}
      />
    </>
  )
}

const ligneDe = (client: string) =>
  screen.getByRole('cell', { name: client }).closest('tr') as HTMLElement

describe('Table empilée (#75)', () => {
  it('pose les rôles de table explicitement, que l’affichage en bloc n’efface pas', () => {
    render(<Empilee />)
    const table = screen.getByRole('table', { name: 'Contrats' })
    expect(table.getAttribute('role')).toBe('table')
    for (const groupe of table.querySelectorAll('thead, tbody'))
      expect(groupe.getAttribute('role')).toBe('rowgroup')
    for (const ligne of table.querySelectorAll('tr')) expect(ligne.getAttribute('role')).toBe('row')
    for (const entete of table.querySelectorAll('th'))
      expect(entete.getAttribute('role')).toBe('columnheader')
    for (const cellule of table.querySelectorAll('td'))
      expect(cellule.getAttribute('role')).toBe('cell')
  })

  it('prend la largeur de son cadre pour seuil : une container query, marquée sur le cadre', () => {
    render(<Empilee />)
    const cadre = screen.getByRole('table').parentElement as HTMLElement
    expect(cadre.className).toContain('@container')
    expect(cadre.hasAttribute('data-k-empilee')).toBe(true)
  })

  it('met devant chaque valeur l’en-tête de sa colonne, caché aux lecteurs d’écran', () => {
    render(<Empilee />)
    const ligne = ligneDe('Atelier de menuiserie')
    const libelles = [...ligne.querySelectorAll('[data-k-libelle]')]
    expect(libelles.map((l) => l.textContent)).toEqual(['Ville', 'Montant'])
    for (const l of libelles) expect(l.getAttribute('aria-hidden')).toBe('true')
    // Le nom de la cellule reste sa seule valeur.
    expect(within(ligne).getByRole('cell', { name: 'Rennes' })).toBeTruthy()
    expect(within(ligne).getByRole('cell', { name: '3' })).toBeTruthy()
  })

  it('la première colonne qui n’est pas une action est le titre du bloc, sans libellé', () => {
    render(<Empilee />)
    const titre = ligneDe('Atelier de menuiserie').querySelector('[data-k-titre]') as HTMLElement
    expect(titre.textContent).toBe('Atelier de menuiserie')
    expect(titre.querySelector('[data-k-libelle]')).toBeNull()
  })

  it('une cellule vide n’affiche pas de libellé seul', () => {
    render(<Empilee />)
    const ligne = ligneDe('Cabinet comptable')
    expect([...ligne.querySelectorAll('[data-k-libelle]')].map((l) => l.textContent)).toEqual([
      'Montant',
    ])
    const vide = ligne.querySelectorAll('td')[2] as HTMLElement
    expect(vide.textContent).toBe('')
    expect(vide.hasAttribute('data-k-vide')).toBe(true)
  })

  it('une liste vide ou un fragment vide est une cellule vide', () => {
    render(
      <Table
        stacked
        caption="Vides"
        columns={[
          { key: 'nom', header: 'Nom', cell: (l: { nom: string }) => l.nom },
          { key: 'liste', header: 'Étiquettes', cell: () => [] },
          {
            key: 'fragment',
            header: 'Note',
            cell: () => (
              <>
                {null}
                {[]}
              </>
            ),
          },
          { key: 'vrai', header: 'Drapeau', cell: () => true },
        ]}
        rows={[{ nom: 'Seule' }]}
        rowKey={(l) => l.nom}
      />,
    )
    const ligne = ligneDe('Seule')
    expect(ligne.querySelectorAll('[data-k-libelle]')).toHaveLength(0)
    expect(ligne.querySelectorAll('[data-k-vide]')).toHaveLength(3)
  })

  it('une valeur longue se coupe au lieu d’élargir le bloc', () => {
    render(<Empilee />)
    for (const cellule of ligneDe('Atelier de menuiserie').querySelectorAll('td')) {
      expect(cellule.className).toContain('@max-[48rem]:min-w-0')
      expect(cellule.className).toContain('@max-[48rem]:[overflow-wrap:anywhere]')
    }
  })

  it('les actions passent sous les données, sans libellé', () => {
    render(<Empilee />)
    const ligne = ligneDe('Atelier de menuiserie')
    const actions = ligne.querySelector('[data-k-actions]') as HTMLElement
    expect(within(actions).getByRole('button', { name: 'Appeler Atelier de menuiserie' }))
    expect(actions.querySelector('[data-k-libelle]')).toBeNull()
    expect(actions.className).toContain('@max-[48rem]:order-last')
    expect(actions.className).toContain('@max-[48rem]:flex-wrap')
  })

  it('l’en-tête reste : les boutons de tri, leur aria-sort, et la case « tout »', async () => {
    render(<Empilee />)
    const client = screen.getByRole('columnheader', { name: /Client/ })
    expect(client.getAttribute('aria-sort')).toBe('ascending')
    // Un en-tête non triable n'est plus montré, mais reste lu : la grille garde ses colonnes.
    expect(screen.getByRole('columnheader', { name: 'Ville' }).className).toContain(
      '@max-[48rem]:sr-only',
    )
    const titres = () =>
      [...document.querySelectorAll('tbody [data-k-titre]')].map((t) => t.textContent)
    expect(titres()).toEqual(['Agence immobilière', 'Atelier de menuiserie', 'Cabinet comptable'])
    await userEvent.click(within(client).getByRole('button'))
    expect(client.getAttribute('aria-sort')).toBe('descending')
    expect(titres()[0]).toBe('Cabinet comptable')
    await userEvent.click(screen.getByRole('button', { name: /Montant/ }))
    expect(screen.getByRole('columnheader', { name: /Montant/ }).getAttribute('aria-sort')).toBe(
      'ascending',
    )
    expect(titres()).toEqual(['Agence immobilière', 'Atelier de menuiserie', 'Cabinet comptable'])
  })

  it('la sélection garde son sens : la case de la ligne, à côté du titre, et la case « tout »', async () => {
    render(<Empilee />)
    await userEvent.click(caseDe('Cabinet comptable'))
    expect(choisis()).toBe('b')
    expect(caseTout().indeterminate).toBe(true)
    await userEvent.click(caseTout())
    expect(choisis()).toBe('c,a,b')
    const caseB = caseDe('Cabinet comptable').closest('td') as HTMLElement
    expect(caseB.nextElementSibling?.hasAttribute('data-k-titre')).toBe(true)
  })

  it('la ligne cliquable s’ouvre par le bouton de son titre ; la ligne active le dit', async () => {
    const ouvrir = vi.fn()
    render(<Empilee ouvrir={ouvrir} active="b" />)
    const bouton = screen.getByRole('button', { name: 'Cabinet comptable' })
    expect(bouton.closest('td')?.hasAttribute('data-k-titre')).toBe(true)
    bouton.focus()
    await userEvent.keyboard('{Enter}')
    expect(ouvrir).toHaveBeenCalledWith(CONTRATS[1])
    // Un clic sur une action n'ouvre pas la ligne.
    ouvrir.mockClear()
    await userEvent.click(screen.getByRole('button', { name: 'Appeler Cabinet comptable' }))
    expect(ouvrir).not.toHaveBeenCalled()
    expect(ligneDe('Cabinet comptable').getAttribute('aria-current')).toBe('true')
  })

  it('le chargement et l’état vide gardent leur sens', () => {
    const { unmount } = render(
      <Table
        stacked
        caption="Contrats"
        columns={COLONNES_EMPILEES}
        rows={[]}
        rowKey={(c) => c.id}
        loading
      />,
    )
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1)
    unmount()
    render(
      <Table
        stacked
        caption="Contrats"
        columns={COLONNES_EMPILEES}
        rows={[]}
        rowKey={(c) => c.id}
        empty={<p>Aucun contrat.</p>}
      />,
    )
    const cellule = screen.getByRole('cell', { name: 'Aucun contrat.' })
    expect(cellule.getAttribute('colspan')).toBe(String(COLONNES_EMPILEES.length))
    expect(cellule.querySelector('[data-k-libelle]')).toBeNull()
  })

  it('n’a aucune violation axe', async () => {
    render(<Empilee ouvrir={() => {}} active="a" />)
    expect(await violationsAxe()).toEqual([])
  })

  it('sans stacked, le rendu ne change pas : ni rôles explicites, ni libellés', () => {
    const { container } = render(<Liste />)
    expect(container.querySelector('[role], [data-k-libelle], [data-k-empilee]')).toBeNull()
  })
})
