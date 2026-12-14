import {
  Status,
  type StatusTone,
  Table,
  type TableColumn,
} from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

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
    </Rangees>
  )
}

export default { titre: 'Table', fiche: 'produit/composants/table.md', Rendu } satisfies Planche
