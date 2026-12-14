import { Button, Card, DefinitionList } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="Un conteneur seul"
        note="un trait, le rayon, un retrait ; le titre est celui de l’appelant"
      >
        <div className="flex flex-wrap items-start gap-4">
          <Card as="section" aria-labelledby="carte-rdv" className="w-[320px]">
            <h2
              id="carte-rdv"
              className="m-0 font-titre text-titre-3 leading-sous-titre font-demi-grasse"
            >
              Prochain rendez-vous
            </h2>
            <DefinitionList
              layout="stacked"
              items={[
                { term: 'Date', description: 'Lundi 12 janvier, 10 h' },
                { term: 'Lieu', description: 'Visioconférence' },
              ]}
            />
            <div>
              <Button>Déplacer</Button>
            </div>
          </Card>
          <Card className="w-[320px]">
            <p className="m-0">Une Carte sans titre : un simple paragraphe regroupé.</p>
          </Card>
        </div>
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Carte', fiche: 'produit/composants/carte.md', Rendu } satisfies Planche
