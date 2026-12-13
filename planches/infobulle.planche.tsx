import { Phone } from 'lucide-react'
import { Button, Tooltip } from '../packages/design/src/react/index.ts'
import { Ecran } from './commun.tsx'
import type { Planche } from './planche.ts'

function Dessus() {
  return (
    <Ecran>
      <div className="pt-7">
        <Tooltip content="Appeler le décideur" defaultOpen>
          <Button icon={<Phone />} aria-label="Appeler" />
        </Tooltip>
      </div>
    </Ecran>
  )
}

function Dessous() {
  return (
    <Ecran>
      <Tooltip
        content="Le score suit les rendez-vous des 30 derniers jours."
        side="bottom"
        defaultOpen
      >
        <Button variant="ghost">Score</Button>
      </Tooltip>
    </Ecran>
  )
}

export default {
  titre: 'Infobulle',
  fiche: 'produit/composants/infobulle.md',
  scenes: [
    { nom: 'dessus', Rendu: Dessus },
    { nom: 'dessous', Rendu: Dessous },
  ],
} satisfies Planche
