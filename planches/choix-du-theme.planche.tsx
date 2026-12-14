import { ThemeChoice } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

function Rendu() {
  return (
    <Rangees>
      {(['surface', 'surface-flottante'] as const).map((fond) => (
        <Rangee key={fond} titre={`Sur ${fond}`} note="le choix lu par le serveur est coché">
          <div
            className={
              fond === 'surface'
                ? 'rounded-k border border-trait bg-surface p-4'
                : 'rounded-k border border-trait-flottant bg-surface-flottante p-4'
            }
          >
            <Exemples>
              <Exemple nom="systeme" large>
                <ThemeChoice defaultValue="systeme" />
              </Exemple>
              <Exemple nom="clair" large>
                <ThemeChoice defaultValue="clair" />
              </Exemple>
              <Exemple nom="sombre" large>
                <ThemeChoice defaultValue="sombre" />
              </Exemple>
            </Exemples>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default {
  titre: 'Choix du thème',
  fiche: 'produit/composants/choix-du-theme.md',
  Rendu,
} satisfies Planche
