import type { ReactNode } from 'react'
import { Button, Panel, Status, Tag, TextField } from '../packages/design/src/react/index.ts'
import { Ecran, Rangee, Rangees } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

function Fiche() {
  return (
    <dl className="m-0 grid grid-cols-[minmax(80px,140px)_1fr] gap-x-4 gap-y-2">
      <dt className="text-texte-secondaire">Statut</dt>
      <dd className="m-0">
        <Status tone="info">Rendez-vous pris</Status>
      </dd>
      <dt className="text-texte-secondaire">Ville</dt>
      <dd className="m-0">Rennes</dd>
      <dt className="text-texte-secondaire">Origine</dt>
      <dd className="m-0">
        <Tag>Salon 2026</Tag>
      </dd>
    </dl>
  )
}

/** Non modal : la fiche toujours ouverte à côté d'une liste compacte, posée dans la page. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Non modal" note="un aside étiqueté dans la mise en page, sans voile ni ombre">
        <div className="grid h-[420px] grid-cols-[1fr_420px] rounded-k border border-trait bg-fond">
          <div className="p-4 text-texte-secondaire">La liste des leads.</div>
          <Panel
            open
            onOpenChange={rien}
            title="Cabinet comptable"
            description="Rennes, lead venu du salon"
            footer={<Button variant="primary">Appeler</Button>}
          >
            <Fiche />
          </Panel>
        </div>
      </Rangee>
    </Rangees>
  )
}

function Modal() {
  return (
    <Ecran>
      <FondDEcran />
      <Panel
        modal
        open
        onOpenChange={rien}
        title="Prendre rendez-vous"
        description="Avec le décideur du Cabinet comptable."
        footer={
          <>
            <Button>Annuler</Button>
            <Button variant="primary">Réserver</Button>
          </>
        }
      >
        <TextField label="Date" type="date" defaultValue="2026-12-18" />
        <TextField label="Heure" type="time" defaultValue="10:30" />
      </Panel>
    </Ecran>
  )
}

/** Modal, un appel en cours : la barre reste utilisable sous le pied, dans le Panneau. */
function TacheEnCours({ fond = <FondDEcran /> }: { fond?: ReactNode }) {
  return (
    <Ecran>
      {fond}
      <Panel
        modal
        open
        onOpenChange={rien}
        title="Cabinet comptable"
        description="Rennes, lead venu du salon"
        footer={<Button>Prendre rendez-vous</Button>}
        ongoingTask={
          <section aria-label="Appel en cours" className="flex flex-wrap items-center gap-2">
            <Status tone="success">En ligne, 02:14</Status>
            <span className="ml-auto" />
            <Button>Couper le micro</Button>
            <Button variant="danger">Raccrocher</Button>
          </section>
        }
      >
        <Fiche />
      </Panel>
    </Ecran>
  )
}

/** À 320 px, sans le décor, qui n'est fait que pour un écran large : la barre se replie. */
const TacheEnCoursEtroite = () => <TacheEnCours fond={null} />

export default {
  titre: 'Panneau',
  fiche: 'produit/composants/panneau.md',
  Rendu,
  scenes: [
    { nom: 'modal', Rendu: Modal },
    { nom: 'tache-en-cours', Rendu: TacheEnCours },
    { nom: 'tache-en-cours-etroit', largeur: 320, Rendu: TacheEnCoursEtroite },
  ],
} satisfies Planche
