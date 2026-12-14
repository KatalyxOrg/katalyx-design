import { SegmentedControl } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const VUES = [
  { value: 'liste', label: 'Liste' },
  { value: 'tableau', label: 'Tableau' },
  { value: 'agenda', label: 'Agenda' },
]

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee
          key={fond}
          titre={`Sur ${fond}`}
          note="le segment coché prend la sélection et la demi-grasse"
        >
          <div className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : ''}>
            <Exemples>
              <Exemple nom="premier coché">
                <SegmentedControl label="Vue" options={VUES} defaultValue="liste" />
              </Exemple>
              <Exemple nom="dernier coché">
                <SegmentedControl label="Vue" options={VUES} defaultValue="agenda" />
              </Exemple>
              <Exemple nom="nom masqué">
                <SegmentedControl
                  label="Période"
                  hideLabel
                  options={[
                    { value: 'jour', label: 'Jour' },
                    { value: 'semaine', label: 'Semaine' },
                  ]}
                  defaultValue="semaine"
                />
              </Exemple>
              <Exemple nom="segment désactivé">
                <SegmentedControl
                  label="Vue"
                  options={[...VUES, { value: 'carte', label: 'Carte', disabled: true }]}
                  defaultValue="tableau"
                />
              </Exemple>
              <Exemple nom="fullWidth" large>
                <SegmentedControl
                  label="Thème"
                  fullWidth
                  options={[
                    { value: 'systeme', label: 'Système' },
                    { value: 'clair', label: 'Clair' },
                    { value: 'sombre', label: 'Sombre' },
                  ]}
                  defaultValue="systeme"
                />
              </Exemple>
            </Exemples>
          </div>
        </Rangee>
      ))}
    </Rangees>
  )
}

export default {
  titre: 'Choix segmenté',
  fiche: 'produit/composants/choix-segmente.md',
  Rendu,
} satisfies Planche
