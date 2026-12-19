import { Status, Tag } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Des Étiquettes : une marque neutre, qui classe. */
export function Etiquettes() {
  return (
    <>
      <Tag>Formation</Tag>
      <Tag>Conseil</Tag>
      <Tag>Salon 2026</Tag>
      <Tag>Recommandation</Tag>
    </>
  )
}

/** À côté d’un Statut : le Statut dit où en est le lead, l’Étiquette le classe. */
export function AvecUnStatut() {
  return (
    <span className="inline-flex items-center gap-3">
      <Status tone="success">Signé</Status>
      <Tag>Formation</Tag>
    </span>
  )
}

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee key={fond} titre={`Sur ${fond}`} note="une marque neutre, qui classe">
          <div
            className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : 'p-4'}
          >
            <Plateau>
              <Etiquettes />
              <AvecUnStatut />
            </Plateau>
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
