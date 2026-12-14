import { SearchX, Users } from 'lucide-react'
import { Button, EmptyState } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Premier usage" note="dans le cadre d’une Table">
        <div className="max-w-[720px] rounded-k border border-trait bg-surface">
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
      </Rangee>
      <Rangee titre="Aucun résultat" note="un filtre ne trouve rien">
        <div className="max-w-[720px] rounded-k border border-trait bg-surface">
          <EmptyState
            icon={<SearchX />}
            title="Aucun lead à rappeler"
            description="Retirez le filtre pour revoir toute la campagne."
            action={<Button>Retirer le filtre</Button>}
          />
        </div>
      </Rangee>
      <Rangee titre="Titre seul">
        <EmptyState title="Aucune note" headingLevel={3} />
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'État vide',
  fiche: 'produit/composants/etat-vide.md',
  Rendu,
} satisfies Planche
