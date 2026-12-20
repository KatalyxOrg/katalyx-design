// L'exemple du Modèle Liste et sa fiche (Fiche `produit/modeles/liste-et-sa-fiche.md`), dans
// l'Enveloppe : les Compteurs de statut, la Table et sa Pagination, et la fiche du lead ouverte.
// Deux variantes : la fiche en Panneau modal, ouverte au clic ; la fiche toujours ouverte, en
// Panneau non modal à côté d'une liste compacte, pour le travail à la chaîne. Rien de ce fichier
// n'est livré par le paquet.

import {
  Button,
  DefinitionList,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  Status,
  StatusCounters,
  type StatusTone,
  Table,
  type TableColumn,
  type TableSort,
  Tabs,
} from '@katalyx/design/react'
import { Phone } from 'lucide-react'
import { useState } from 'react'
import { Enveloppe } from './enveloppe.exemple.tsx'

interface Lead {
  id: string
  societe: string
  ville: string
  telephone: string
  appels: number
  statut: 'a-rappeler' | 'rendez-vous' | 'signe' | 'invalide'
}

const STATUTS: Record<Lead['statut'], { libelle: string; ton: StatusTone }> = {
  'a-rappeler': { libelle: 'À rappeler', ton: 'strong' },
  'rendez-vous': { libelle: 'Rendez-vous pris', ton: 'info' },
  signe: { libelle: 'Signé', ton: 'success' },
  invalide: { libelle: 'Numéro invalide', ton: 'error' },
}

const LEADS: Lead[] = [
  {
    id: '1',
    societe: 'Agence immobilière',
    ville: 'Brest',
    telephone: '02 98 00 00 01',
    appels: 1,
    statut: 'a-rappeler',
  },
  {
    id: '2',
    societe: 'Atelier de menuiserie',
    ville: 'Rennes',
    telephone: '02 99 00 00 02',
    appels: 3,
    statut: 'rendez-vous',
  },
  {
    id: '3',
    societe: 'Boulangerie artisanale',
    ville: 'Vannes',
    telephone: '02 97 00 00 03',
    appels: 2,
    statut: 'a-rappeler',
  },
  {
    id: '4',
    societe: 'Cabinet comptable',
    ville: 'Nantes',
    telephone: '02 40 00 00 04',
    appels: 12,
    statut: 'signe',
  },
  {
    id: '5',
    societe: 'Garage automobile',
    ville: 'Lorient',
    telephone: '02 97 00 00 05',
    appels: 4,
    statut: 'invalide',
  },
  {
    id: '6',
    societe: 'Imprimerie',
    ville: 'Quimper',
    telephone: '02 98 00 00 06',
    appels: 1,
    statut: 'a-rappeler',
  },
]

const COLONNES: TableColumn<Lead>[] = [
  { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
  { key: 'ville', header: 'Ville', cell: (l) => l.ville, sortable: true },
  { key: 'appels', header: 'Appels', cell: (l) => l.appels, numeric: true, sortable: true },
  {
    key: 'statut',
    header: 'Statut',
    cell: (l) => <Status tone={STATUTS[l.statut].ton}>{STATUTS[l.statut].libelle}</Status>,
  },
]

function compter(statut: Lead['statut']) {
  return LEADS.filter((l) => l.statut === statut).length
}

function FicheDuLead({ lead }: { lead: Lead }) {
  return (
    <Tabs
      label="Fiche du lead"
      items={[
        {
          value: 'infos',
          label: 'Informations',
          content: (
            <DefinitionList
              layout="stacked"
              items={[
                { term: 'Ville', description: lead.ville },
                { term: 'Téléphone', description: lead.telephone },
                {
                  term: 'Statut',
                  description: (
                    <Status tone={STATUTS[lead.statut].ton}>{STATUTS[lead.statut].libelle}</Status>
                  ),
                },
                { term: 'Dernier appel', description: '—' },
              ]}
            />
          ),
        },
        {
          value: 'notes',
          label: 'Notes',
          content: <EmptyState title="Aucune note" headingLevel={3} />,
        },
      ]}
    />
  )
}

export type Variante = 'modale' | 'toujours-ouverte'

function ExempleListeEtSaFiche({ variante }: { variante: Variante }) {
  const toujoursOuverte = variante === 'toujours-ouverte'
  const [statut, setStatut] = useState<string | null>(null)
  const [tri, setTri] = useState<TableSort>({ key: 'societe', direction: 'ascending' })
  const [page, setPage] = useState(1)
  const [ouvert, setOuvert] = useState<string | null>('2')
  const lignes = LEADS.filter((l) => statut === null || l.statut === statut).sort((a, b) => {
    const k = tri.key as keyof Lead
    const ordre = String(a[k]).localeCompare(String(b[k]), 'fr', { numeric: true })
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  const lead = LEADS.find((l) => l.id === ouvert)
  const fiche = lead && {
    title: lead.societe,
    description: `${lead.ville}, ${lead.appels} appel${lead.appels > 1 ? 's' : ''}`,
    onOpenChange: (o: boolean) => {
      if (!o) setOuvert(null)
    },
    footer: (
      <>
        <Button>Prendre rendez-vous</Button>
        <Button variant="primary" icon={<Phone />}>
          Appeler
        </Button>
      </>
    ),
    children: <FicheDuLead lead={lead} />,
  }

  return (
    <Enveloppe courante="leads">
      <PageHeader
        title="Leads"
        description="Campagne de printemps."
        actions={<Button variant="primary">Créer un lead</Button>}
      />
      <StatusCounters
        label="Filtrer par statut"
        value={statut}
        onValueChange={setStatut}
        items={(Object.keys(STATUTS) as Lead['statut'][]).map((s) => ({
          value: s,
          label: STATUTS[s].libelle,
          count: compter(s),
          tone: STATUTS[s].ton,
        }))}
      />
      <div
        className={toujoursOuverte ? 'grid min-h-0 grid-cols-[1fr_360px] items-start gap-4' : ''}
      >
        <div className="flex min-w-0 flex-col gap-3">
          <Table
            caption="Leads de la campagne"
            hideCaption
            columns={toujoursOuverte ? COLONNES.filter((c) => c.key !== 'ville') : COLONNES}
            rows={lignes}
            rowKey={(l) => l.id}
            sort={tri}
            onSortChange={setTri}
            activeRowKey={ouvert}
            onRowClick={(l) => setOuvert(l.id)}
          />
          <div className="flex items-center justify-between gap-4">
            <span className="text-legende leading-corps text-texte-secondaire">
              {LEADS.length} leads
            </span>
            <Pagination page={page} pageCount={4} onPageChange={setPage} />
          </div>
        </div>
        {fiche && toujoursOuverte && <Panel open framed {...fiche} className="sticky top-5" />}
      </div>
      {fiche && !toujoursOuverte && <Panel open modal {...fiche} />}
    </Enveloppe>
  )
}

/** La fiche toujours ouverte à côté de la liste, quand l’écran est large. */
export function ToujoursOuverte() {
  return <ExempleListeEtSaFiche variante="toujours-ouverte" />
}

/** La fiche ouverte en Panneau modal, au-dessus de la liste. */
export function Modale() {
  return <ExempleListeEtSaFiche variante="modale" />
}
