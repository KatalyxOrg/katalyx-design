import { ConfirmDialog } from '../packages/design/src/react/index.ts'
import { Ecran } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}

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
  scenes: [
    { nom: 'danger', Rendu: Danger },
    { nom: 'principale', Rendu: Principale },
  ],
} satisfies Planche
