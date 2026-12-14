import { DefinitionList, Status, Tag } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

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
    </Rangees>
  )
}

export default {
  titre: 'Liste de définitions',
  fiche: 'produit/composants/liste-de-definitions.md',
  Rendu,
} satisfies Planche
