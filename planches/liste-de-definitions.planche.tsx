import { DefinitionList, Status, Tag } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Les données d’une fiche, en ligne : le terme à gauche, sa valeur à droite. */
export function EnLigne() {
  return (
    <div className="w-[480px] rounded-k border border-trait bg-surface p-4">
      <DefinitionList
        items={[
          { term: 'Société', description: 'Cabinet comptable' },
          { term: 'Téléphone', description: '02 99 00 00 00' },
          { term: 'Source', description: <Tag>Salon</Tag> },
          { term: 'Statut', description: <Status tone="info">Rendez-vous pris</Status> },
          { term: 'Dernier appel', description: '—' },
        ]}
      />
    </div>
  )
}

/** Empilée, dans une colonne étroite : le terme au-dessus de sa valeur. */
export function Empilee() {
  return (
    <div className="w-[280px] rounded-k border border-trait bg-surface p-4">
      <DefinitionList
        layout="stacked"
        items={[
          { term: 'Société', description: 'Cabinet comptable' },
          { term: 'Adresse e-mail', description: 'contact.cabinet-comptable@exemple.fr' },
        ]}
      />
    </div>
  )
}

const ITEMS = [
  { term: 'Société', description: 'Cabinet comptable' },
  { term: 'Téléphone', description: '02 99 00 00 00' },
  { term: 'Adresse e-mail', description: 'contact.cabinet-comptable@exemple.fr' },
  { term: 'Source', description: <Tag>Salon</Tag> },
  { term: 'Statut', description: <Status tone="info">Rendez-vous pris</Status> },
  { term: 'Dernier appel', description: '—' },
]

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Sur surface">
        <div className="rounded-k border border-trait bg-surface p-4">
          <Exemples>
            <Exemple nom="inline" large>
              <DefinitionList items={ITEMS} />
            </Exemple>
            <Exemple nom="stacked" large>
              <DefinitionList items={ITEMS} layout="stacked" />
            </Exemple>
          </Exemples>
        </div>
      </Rangee>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <EnLigne />
          <Empilee />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Liste de définitions',
  fiche: 'produit/composants/liste-de-definitions.md',
  Rendu,
} satisfies Planche
