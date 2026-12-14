import { useEffect } from 'react'
import { Toaster, toast } from '../packages/design/src/react/index.ts'
import { Ecran } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

const GARDER = { duration: Number.POSITIVE_INFINITY }

/**
 * Les annonces restent affichées (`duration: Infinity`) et se déplient, pour la capture. sonner en
 * montre trois au plus : deux scènes couvrent les cinq tons.
 */
function Scene({ annoncer }: { annoncer: () => void }) {
  useEffect(annoncer, [])
  return (
    <Ecran>
      <FondDEcran />
      <Toaster expand />
    </Ecran>
  )
}

const Etats = () => (
  <Scene
    annoncer={() => {
      toast.warning('La relance de demain est en retard.', GARDER)
      toast.error('L’appel n’a pas abouti.', {
        ...GARDER,
        description: 'Vérifiez le numéro puis rappelez.',
      })
      toast.success('Le lead est créé.', GARDER)
    }}
  />
)

const Neutres = () => (
  <Scene
    annoncer={() => {
      toast('Trois leads sont archivés.', GARDER)
      toast.info('L’import continue en arrière-plan.', GARDER)
    }}
  />
)

export default {
  titre: 'Annonce',
  fiche: 'produit/composants/annonce.md',
  scenes: [
    { nom: 'etats', Rendu: Etats },
    { nom: 'neutre-et-info', Rendu: Neutres },
  ],
} satisfies Planche
