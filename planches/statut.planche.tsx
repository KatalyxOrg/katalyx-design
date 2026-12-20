import { Status } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Les six tons : un carré et un libellé de la même couleur, sans fond ; jamais d’orange. */
export function Tons() {
  return (
    <>
      <Status tone="strong">À rappeler</Status>
      <Status tone="neutral">Archivé</Status>
      <Status tone="info">Rendez-vous pris</Status>
      <Status tone="success">Signé</Status>
      <Status tone="warning">Relance en retard</Status>
      <Status tone="error">Numéro invalide</Status>
    </>
  )
}

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee
          key={fond}
          titre={`Sur ${fond}`}
          note="carré et libellé de la même couleur, sans fond"
        >
          <div
            className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : 'p-4'}
          >
            <Plateau>
              <Tons />
            </Plateau>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default { titre: 'Statut', fiche: 'produit/composants/statut.md', Rendu } satisfies Planche
