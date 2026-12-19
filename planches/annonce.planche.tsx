import { useEffect } from 'react'
import { Button, Toaster, toast } from '../packages/design/src/react/index.ts'
import { Ecran, Plateau, Rangee, Rangees } from './commun.tsx'
import { FondDEcran } from './fond.tsx'
import type { Planche } from './planche.ts'

/** Une action, puis l’Annonce qui dit son résultat, en bas de l’écran ; le Toaster est posé une fois. */
export function Annoncer() {
  return (
    <>
      <Button onClick={() => toast.success('Le lead est créé.')}>Créer le lead</Button>
      <Button
        onClick={() =>
          toast.error('L’appel n’a pas abouti.', {
            description: 'Vérifiez le numéro puis rappelez.',
          })
        }
      >
        Appeler
      </Button>
      <Toaster />
    </>
  )
}

/** Les Scènes, fermées : ouvert, ce qui flotte se capture dans les `flottants` ci-dessous. */
function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Annoncer />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

const GARDER = { duration: Number.POSITIVE_INFINITY }

/**
 * Les annonces restent affichées (`duration: Infinity`) et se déplient, pour la capture. sonner en
 * montre trois au plus : deux états flottants couvrent les cinq tons.
 */
function Annonces({ annoncer }: { annoncer: () => void }) {
  useEffect(annoncer, [])
  return (
    <Ecran>
      <FondDEcran />
      <Toaster expand />
    </Ecran>
  )
}

const Etats = () => (
  <Annonces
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
  <Annonces
    annoncer={() => {
      toast('Trois leads sont archivés.', GARDER)
      toast.info('L’import continue en arrière-plan.', GARDER)
    }}
  />
)

export default {
  titre: 'Annonce',
  fiche: 'produit/composants/annonce.md',
  Rendu,
  flottants: [
    { nom: 'etats', Rendu: Etats },
    { nom: 'neutre-et-info', Rendu: Neutres },
  ],
} satisfies Planche
