import { Button, Notice } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="Les quatre tons"
        note="carré et titre du ton, texte à l’encre, sur la surface, sans fond d’état"
      >
        <div className="flex max-w-[720px] flex-col gap-3">
          <Notice tone="info" title="L’import est en cours.">
            Les leads apparaîtront dans la liste dans quelques minutes.
          </Notice>
          <Notice tone="success" title="L’import est terminé.">
            1 284 leads ajoutés, 12 doublons écartés.
          </Notice>
          <Notice
            tone="warning"
            title="La relance est en retard."
            action={<Button>Relancer</Button>}
          >
            Le rendez-vous était prévu hier.
          </Notice>
          <Notice
            tone="error"
            title="Le fichier n’est pas importé."
            action={<Button>Choisir un autre fichier</Button>}
          >
            La colonne Téléphone manque : ajoutez-la puis réessayez.
          </Notice>
          <Notice tone="info" title="Titre seul, sans texte." />
        </div>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Avis', fiche: 'produit/composants/avis.md', Rendu } satisfies Planche
