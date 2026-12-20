import { Button, Notice } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Les quatre tons : un carré et un titre dans la couleur du ton, le texte à l’encre, sur la surface. */
export function Tons() {
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-3">
      <Notice tone="info" title="L’import est en cours.">
        Les leads apparaîtront dans la liste dans quelques minutes.
      </Notice>
      <Notice tone="success" title="L’import est terminé.">
        1 284 leads ajoutés, 12 doublons écartés.
      </Notice>
      <Notice tone="warning" title="La relance est en retard." action={<Button>Relancer</Button>}>
        Le rendez-vous était prévu hier.
      </Notice>
      <Notice
        tone="error"
        title="Le fichier n’est pas importé."
        action={<Button>Choisir un autre fichier</Button>}
      >
        La colonne Téléphone manque : ajoutez-la puis réessayez.
      </Notice>
    </div>
  )
}

/** Un titre seul, sans texte. */
export function TitreSeul() {
  return <Notice tone="info" title="L’import commence dans un instant." />
}

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="Les quatre tons"
        note="carré et titre du ton, texte à l’encre, sur la surface, sans fond d’état"
      >
        <Plateau>
          <Tons />
        </Plateau>
      </Rangee>
      <Rangee titre="Titre seul">
        <Plateau>
          <TitreSeul />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Avis', fiche: 'produit/composants/avis.md', Rendu } satisfies Planche
