import { ProgressBar } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee key={fond} titre={`Sur ${fond}`} note="remplissage à l’encre, valeur écrite">
          <div className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : ''}>
            <Exemples>
              <Exemple nom="0" large>
                <ProgressBar label="Import des leads" value={0} />
              </Exemple>
              <Exemple nom="42" large>
                <ProgressBar label="Import des leads" value={42} />
              </Exemple>
              <Exemple nom="valueText" large>
                <ProgressBar
                  label="Appels du jour"
                  value={12}
                  max={40}
                  valueText="12 appels sur 40"
                />
              </Exemple>
              <Exemple nom="complet" large>
                <ProgressBar label="Import des leads" value={100} />
              </Exemple>
            </Exemples>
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
