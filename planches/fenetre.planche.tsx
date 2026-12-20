import { useState } from 'react'
import { Button, Dialog, Select, TextField } from '../packages/design/src/react/index.ts'
import { Ecran, Plateau, Rangee, Rangees } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

/** Un Bouton ouvre la Fenêtre ; Échap, Annuler ou le bouton Fermer la ferment, le focus revient. */
export function NouveauLead() {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOuverte(true)}>
        Nouveau lead
      </Button>
      <Dialog
        open={ouverte}
        onOpenChange={setOuverte}
        title="Nouveau lead"
        description="Il rejoint la liste de la campagne en cours."
        footer={
          <>
            <Button onClick={() => setOuverte(false)}>Annuler</Button>
            <Button variant="primary" onClick={() => setOuverte(false)}>
              Créer le lead
            </Button>
          </>
        }
      >
        <TextField label="Société" />
        <Select
          label="Source"
          defaultValue="salon"
          options={[
            { value: 'salon', label: 'Salon' },
            { value: 'site', label: 'Site' },
          ]}
        />
      </Dialog>
    </>
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <NouveauLead />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

function Ouverte() {
  return (
    <Ecran>
      <FondDEcran />
      <Dialog
        open
        onOpenChange={rien}
        title="Nouveau lead"
        description="Il rejoint la liste de la campagne en cours."
        footer={
          <>
            <Button>Annuler</Button>
            <Button variant="primary">Créer le lead</Button>
          </>
        }
      >
        <TextField label="Société" defaultValue="Cabinet comptable" />
        <TextField
          label="Adresse e-mail"
          type="email"
          defaultValue="contact.exemple.fr"
          error="Cette adresse n’a pas de @ : ajoutez-le."
        />
        <Select
          label="Source"
          options={[
            { value: 'salon', label: 'Salon' },
            { value: 'site', label: 'Site' },
          ]}
          defaultValue="salon"
        />
      </Dialog>
    </Ecran>
  )
}

function Simple() {
  return (
    <Ecran>
      <FondDEcran />
      <Dialog open onOpenChange={rien} title="Raccourcis du clavier" size="sm">
        <p className="m-0">Appuyez sur N pour créer un lead, et sur / pour chercher.</p>
      </Dialog>
    </Ecran>
  )
}

export default {
  titre: 'Fenêtre',
  fiche: 'produit/composants/fenetre.md',
  Rendu,
  flottants: [
    { nom: 'ouverte', Rendu: Ouverte },
    { nom: 'simple', Rendu: Simple },
  ],
} satisfies Planche
