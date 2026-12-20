import { useState } from 'react'
import { Button, ConfirmDialog } from '../packages/design/src/react/index.ts'
import { Ecran, Plateau, Rangee, Rangees } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

/** Une action qui ne se défait pas : la Confirmation reprend le verbe de sa question. */
export function Supprimer() {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOuverte(true)}>
        Supprimer le lead
      </Button>
      <ConfirmDialog
        open={ouverte}
        onOpenChange={setOuverte}
        variant="danger"
        title="Supprimer ce lead ?"
        description="Ses appels et ses notes seront supprimés. C’est irréversible."
        confirmLabel="Supprimer"
        onConfirm={() => setOuverte(false)}
      />
    </>
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Supprimer />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

function Danger() {
  return (
    <Ecran>
      <FondDEcran />
      <ConfirmDialog
        open
        onOpenChange={rien}
        variant="danger"
        title="Supprimer ce lead ?"
        description="Ses appels et ses notes seront supprimés. C’est irréversible."
        confirmLabel="Supprimer"
        onConfirm={rien}
      />
    </Ecran>
  )
}

function Principale() {
  return (
    <Ecran>
      <FondDEcran />
      <ConfirmDialog
        open
        onOpenChange={rien}
        title="Envoyer les invitations ?"
        description="Les 12 personnes de la liste recevront un e-mail."
        confirmLabel="Envoyer"
        onConfirm={rien}
      />
    </Ecran>
  )
}

export default {
  titre: 'Confirmation',
  fiche: 'produit/composants/confirmation.md',
  Rendu,
  flottants: [
    { nom: 'danger', Rendu: Danger },
    { nom: 'principale', Rendu: Principale },
  ],
} satisfies Planche
