import { Status, type StatusTone } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const TONS: { ton: StatusTone; libelle: string }[] = [
  { ton: 'strong', libelle: 'À rappeler' },
  { ton: 'neutral', libelle: 'Archivé' },
  { ton: 'info', libelle: 'Rendez-vous pris' },
  { ton: 'success', libelle: 'Signé' },
  { ton: 'warning', libelle: 'Relance en retard' },
  { ton: 'error', libelle: 'Numéro invalide' },
]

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
            <Exemples>
              {TONS.map(({ ton, libelle }) => (
                <Exemple key={ton} nom={ton}>
                  <Status tone={ton}>{libelle}</Status>
                </Exemple>
              ))}
            </Exemples>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default { titre: 'Statut', fiche: 'produit/composants/statut.md', Rendu } satisfies Planche
