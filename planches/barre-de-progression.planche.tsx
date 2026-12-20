import { ProgressBar } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** De zéro à complet, la valeur écrite ; `valueText` la dit en mots. */
export function Valeurs() {
  return (
    <div className="flex w-[280px] flex-col gap-5">
      <ProgressBar label="Import des leads" value={0} />
      <ProgressBar label="Import des leads" value={42} />
      <ProgressBar label="Appels du jour" value={12} max={40} valueText="12 appels sur 40" />
      <ProgressBar label="Import des leads" value={100} />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee key={fond} titre={`Sur ${fond}`} note="remplissage à l’encre, valeur écrite">
          <div className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : ''}>
            <Plateau>
              <Valeurs />
            </Plateau>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default {
  titre: 'Barre de progression',
  fiche: 'produit/composants/barre-de-progression.md',
  Rendu,
} satisfies Planche
