import { useState } from 'react'
import { type StatusCounter, StatusCounters } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Un compteur par statut : un clic filtre la liste, un second clic retire le filtre. */
export function Filtrer() {
  const [statut, setStatut] = useState<string | null>(null)
  return (
    <StatusCounters
      label="Filtrer par statut"
      value={statut}
      onValueChange={setStatut}
      items={[
        { value: 'a-rappeler', label: 'À rappeler', count: 1284, tone: 'strong' },
        { value: 'rendez-vous', label: 'Rendez-vous pris', count: 37, tone: 'info' },
        { value: 'signe', label: 'Signé', count: 12, tone: 'success' },
        { value: 'retard', label: 'Relance en retard', count: 5, tone: 'warning' },
        { value: 'invalide', label: 'Numéro invalide', count: 9, tone: 'error' },
        { value: 'archive', label: 'Archivé', count: 240, tone: 'neutral' },
      ]}
    />
  )
}

const rien = () => {}
const COMPTEURS: StatusCounter[] = [
  { value: 'a-rappeler', label: 'À rappeler', count: 1284, tone: 'strong' },
  { value: 'rendez-vous', label: 'Rendez-vous pris', count: 37, tone: 'info' },
  { value: 'signe', label: 'Signé', count: 12, tone: 'success' },
  { value: 'retard', label: 'Relance en retard', count: 5, tone: 'warning' },
  { value: 'invalide', label: 'Numéro invalide', count: 9, tone: 'error' },
  { value: 'archive', label: 'Archivé', count: 240, tone: 'neutral' },
]

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Sans filtre" note="chaque ton du Statut, jamais orange">
        <Filtrer />
      </Rangee>
      <Rangee titre="Un filtre choisi" note="sélection et trait indicateur orange">
        <StatusCounters
          label="Filtrer par statut"
          items={COMPTEURS}
          value="rendez-vous"
          onValueChange={rien}
        />
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Compteurs de statut',
  fiche: 'produit/composants/compteurs-de-statut.md',
  Rendu,
} satisfies Planche
