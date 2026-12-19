import { SearchX, Users } from 'lucide-react'
import { Button, EmptyState } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Le premier usage, dans le cadre d’une Table : ce qui manque, et comment commencer. */
export function PremierUsage() {
  return (
    <div className="w-full max-w-[720px] rounded-k border border-trait bg-surface">
      <EmptyState
        icon={<Users />}
        title="Aucun lead pour l’instant"
        description="Importez un fichier ou créez votre premier lead."
        action={
          <>
            <Button>Créer un lead</Button>
            <Button variant="primary">Importer des leads</Button>
          </>
        }
      />
    </div>
  )
}

/** Un filtre qui ne trouve rien : l’action le retire. */
export function AucunResultat() {
  return (
    <div className="w-full max-w-[720px] rounded-k border border-trait bg-surface">
      <EmptyState
        icon={<SearchX />}
        title="Aucun lead à rappeler"
        description="Retirez le filtre pour revoir toute la campagne."
        action={<Button>Retirer le filtre</Button>}
      />
    </div>
  )
}

/** Un titre seul, dans un onglet. */
export function TitreSeul() {
  return <EmptyState title="Aucune note" headingLevel={3} />
}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Premier usage" note="dans le cadre d’une Table">
        <Plateau>
          <PremierUsage />
        </Plateau>
      </Rangee>
      <Rangee titre="Aucun résultat" note="un filtre ne trouve rien">
        <Plateau>
          <AucunResultat />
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

export default {
  titre: 'État vide',
  fiche: 'produit/composants/etat-vide.md',
  Rendu,
} satisfies Planche
