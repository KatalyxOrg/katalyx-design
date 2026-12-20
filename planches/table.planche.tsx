import { Phone } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  EmptyState,
  Status,
  type StatusTone,
  Table,
  type TableColumn,
  type TableSort,
} from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/**
 * Une liste de leads : un clic sur un en-tête trie, un clic sur une ligne l’ouvre, les cases
 * choisissent des lignes.
 */
export function Leads() {
  const [tri, setTri] = useState<TableSort>({ key: 'societe', direction: 'ascending' })
  const [ouvert, setOuvert] = useState<string | null>('c')
  const [choisis, setChoisis] = useState<string[]>([])
  const leads = [
    { id: 'a', societe: 'Agence immobilière', ville: 'Brest', appels: 1 },
    { id: 'b', societe: 'Atelier de menuiserie', ville: 'Rennes', appels: 3 },
    { id: 'c', societe: 'Cabinet comptable', ville: 'Nantes', appels: 12 },
    { id: 'd', societe: 'Boulangerie artisanale', ville: 'Vannes', appels: 1284 },
  ].sort((a, b) => {
    const ordre =
      tri.key === 'appels' ? a.appels - b.appels : a.societe.localeCompare(b.societe, 'fr')
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  return (
    <Table
      caption="Leads de la campagne"
      className="w-full"
      rows={leads}
      rowKey={(l) => l.id}
      sort={tri}
      onSortChange={setTri}
      activeRowKey={ouvert}
      onRowClick={(l) => setOuvert(l.id)}
      selection={{
        selected: choisis,
        onChange: setChoisis,
        rowLabel: (l) => `Sélectionner ${l.societe}`,
      }}
      columns={[
        { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
        { key: 'ville', header: 'Ville', cell: (l) => l.ville },
        {
          key: 'appels',
          header: 'Appels',
          cell: (l) => l.appels.toLocaleString('fr-FR'),
          numeric: true,
          sortable: true,
        },
      ]}
    />
  )
}

/** Une liste vide : l’en-tête reste, l’État vide dans le cadre. */
export function Vide() {
  return (
    <Table
      caption="Leads"
      className="w-full"
      rows={[]}
      rowKey={(l: { id: string }) => l.id}
      columns={[
        { key: 'societe', header: 'Société', cell: () => null },
        { key: 'ville', header: 'Ville', cell: () => null },
      ]}
      empty={
        <EmptyState
          title="Aucun lead dans cette liste"
          description="Importez un fichier pour la remplir."
        />
      }
    />
  )
}

interface Lead {
  id: string
  societe: string
  ville: string
  appels: number
  statut: [StatusTone, string]
}

const LEADS: Lead[] = [
  {
    id: 'a',
    societe: 'Agence immobilière',
    ville: 'Brest',
    appels: 1,
    statut: ['strong', 'À rappeler'],
  },
  {
    id: 'b',
    societe: 'Atelier de menuiserie',
    ville: 'Rennes',
    appels: 3,
    statut: ['info', 'Rendez-vous pris'],
  },
  {
    id: 'c',
    societe: 'Cabinet comptable',
    ville: 'Nantes',
    appels: 12,
    statut: ['success', 'Signé'],
  },
  {
    id: 'd',
    societe: 'Boulangerie artisanale',
    ville: 'Vannes',
    appels: 1284,
    statut: ['error', 'Numéro invalide'],
  },
]

const COLONNES: TableColumn<Lead>[] = [
  { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
  { key: 'ville', header: 'Ville', cell: (l) => l.ville },
  {
    key: 'appels',
    header: 'Appels',
    cell: (l) => l.appels.toLocaleString('fr-FR'),
    numeric: true,
    sortable: true,
  },
  {
    key: 'statut',
    header: 'Statut',
    cell: (l) => <Status tone={l.statut[0]}>{l.statut[1]}</Status>,
  },
]

const rien = () => {}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Leads />
          <Vide />
        </Plateau>
      </Rangee>
      <Rangee
        titre="Triable, cliquable, une ligne active"
        note="tri croissant sur Société ; la ligne active porte la sélection et le trait orange"
      >
        <Table
          caption="Leads de la campagne"
          columns={COLONNES}
          rows={LEADS}
          rowKey={(l) => l.id}
          sort={{ key: 'societe', direction: 'ascending' }}
          onSortChange={rien}
          activeRowKey="c"
          onRowClick={rien}
          className="max-w-[760px]"
        />
      </Rangee>
      <Rangee titre="Tri décroissant, sans clic, légende masquée">
        <Table
          caption="Appels"
          hideCaption
          columns={COLONNES}
          rows={[...LEADS].reverse()}
          rowKey={(l) => l.id}
          sort={{ key: 'appels', direction: 'descending' }}
          onSortChange={rien}
          className="max-w-[760px]"
        />
      </Rangee>
      <Rangee titre="En-tête collant" note="la Table défile dans un cadre de hauteur fixe">
        <Table
          caption="Leads"
          hideCaption
          columns={COLONNES}
          rows={[...LEADS, ...LEADS.map((l) => ({ ...l, id: `${l.id}2` }))]}
          rowKey={(l) => l.id}
          className="h-[160px] max-w-[760px]"
        />
      </Rangee>
      <Rangee
        titre="Avec sélection"
        note="une partie choisie : la case d'en-tête est indéterminée ; la ligne active garde son trait"
      >
        <Table
          caption="Leads"
          hideCaption
          columns={COLONNES}
          rows={LEADS}
          rowKey={(l) => l.id}
          activeRowKey="b"
          onRowClick={rien}
          selection={{
            selected: ['a', 'c'],
            onChange: rien,
            rowLabel: (l) => `Sélectionner ${l.societe}`,
          }}
          className="max-w-[760px]"
        />
      </Rangee>
      <Rangee
        titre="Sélection plafonnée"
        note="le numéro invalide, dit par son Statut, n'est pas choisissable ; le plafond de 2 atteint désactive les autres cases ; « tout » est coché"
      >
        <Table
          caption="Leads"
          hideCaption
          columns={COLONNES}
          rows={LEADS}
          rowKey={(l) => l.id}
          selection={{
            selected: ['b', 'c'],
            onChange: rien,
            rowLabel: (l) => `Sélectionner ${l.societe}`,
            isRowSelectable: (l) => l.statut[0] !== 'error',
            max: 2,
          }}
          className="max-w-[760px]"
        />
      </Rangee>
      <Rangee titre="En chargement" note="l'en-tête reste, des lignes de squelette">
        <Table
          caption="Leads"
          hideCaption
          columns={COLONNES}
          rows={[]}
          rowKey={(l) => l.id}
          loading
          loadingRows={3}
          className="max-w-[760px]"
        />
      </Rangee>
      <Rangee titre="Vide" note="l'État vide dans le cadre, sous l'en-tête">
        <Table
          caption="Leads"
          hideCaption
          columns={COLONNES}
          rows={[]}
          rowKey={(l) => l.id}
          empty={
            <EmptyState
              title="Aucun lead dans cette liste"
              description="Importez un fichier pour la remplir."
            />
          }
          className="max-w-[760px]"
        />
      </Rangee>
    </Rangees>
  )
}

const COLONNES_EMPILEES: TableColumn<Lead>[] = [
  ...COLONNES,
  {
    key: 'actions',
    header: 'Actions',
    actions: true,
    cell: (l) => (
      <Button size="sm" icon={<Phone />} aria-label={`Appeler ${l.societe}`}>
        Appeler
      </Button>
    ),
  },
]

/**
 * À 360 px, la variante empilée : chaque ligne en bloc, la société en titre à côté de sa case, une
 * ligne par donnée avec son en-tête, l'action dessous ; l'en-tête ne garde que le tri et la case
 * « tout ».
 */
function EmpileeEtroite() {
  return (
    <div className="p-4">
      <Table
        stacked
        caption="Leads de la campagne"
        columns={COLONNES_EMPILEES}
        rows={LEADS.slice(0, 3)}
        rowKey={(l) => l.id}
        sort={{ key: 'societe', direction: 'ascending' }}
        onSortChange={rien}
        activeRowKey="c"
        onRowClick={rien}
        selection={{
          selected: ['a'],
          onChange: rien,
          rowLabel: (l) => `Sélectionner ${l.societe}`,
        }}
      />
    </div>
  )
}

export default {
  titre: 'Table',
  fiche: 'produit/composants/table.md',
  Rendu,
  flottants: [{ nom: 'empilee-etroit', largeur: 360, Rendu: EmpileeEtroite }],
} satisfies Planche
