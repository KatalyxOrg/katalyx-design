import { Phone } from 'lucide-react'
import { Button, Tooltip } from '../packages/design/src/react/index.ts'
import { Ecran, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Au survol ou au focus d’un Bouton fait d’une icône, l’Infobulle montre son nom. */
export function IconeSeule() {
  return (
    <Tooltip content="Appeler le décideur">
      <Button icon={<Phone />} aria-label="Appeler le décideur" />
    </Tooltip>
  )
}

/** Sous un libellé court : une précision, jamais une information qu’on ne trouve que là. */
export function Precision() {
  return (
    <Tooltip content="Le score suit les rendez-vous des 30 derniers jours." side="bottom">
      <Button variant="ghost">Score</Button>
    </Tooltip>
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <IconeSeule />
          <Precision />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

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
  Rendu,
  flottants: [
    { nom: 'dessus', Rendu: Dessus },
    { nom: 'dessous', Rendu: Dessous },
  ],
} satisfies Planche
