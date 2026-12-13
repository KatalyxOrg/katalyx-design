import { Status, Tag } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const ETIQUETTES = ['Formation', 'Conseil', 'Salon 2026', 'Recommandation']

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee key={fond} titre={`Sur ${fond}`} note="une marque neutre, qui classe">
          <div
            className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : 'p-4'}
          >
            <Exemples>
              {ETIQUETTES.map((e) => (
                <Exemple key={e} nom={e}>
                  <Tag>{e}</Tag>
                </Exemple>
              ))}
              <Exemple nom="à côté d’un Statut">
                <span className="inline-flex items-center gap-3">
                  <Status tone="success">Signé</Status>
                  <Tag>Formation</Tag>
                </span>
              </Exemple>
            </Exemples>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default {
  titre: 'Étiquette',
  fiche: 'produit/composants/etiquette.md',
  Rendu,
} satisfies Planche
