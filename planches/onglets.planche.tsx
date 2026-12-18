import { TabLinks, Tabs } from '../packages/design/src/react/index.ts'
import { Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const rien = () => {}
const ONGLETS = [
  { value: 'infos', label: 'Informations', content: <p className="m-0">Société et contact.</p> },
  { value: 'appels', label: 'Appels (3)', content: <p className="m-0">Trois appels.</p> },
  { value: 'notes', label: 'Notes', content: <p className="m-0">Aucune note.</p> },
  {
    value: 'fichiers',
    label: 'Fichiers',
    content: <p className="m-0">Deux fichiers.</p>,
    disabled: true,
  },
]

function Rendu() {
  return (
    <Rangees>
      {(['fond', 'surface'] as const).map((fond) => (
        <Rangee
          key={fond}
          titre={`Sur ${fond}`}
          note="choisi : souligné à l’encre ; Fichiers : désactivé"
        >
          <div className={fond === 'surface' ? 'rounded-k border border-trait bg-surface p-4' : ''}>
            <div className="flex flex-col gap-5">
              <Tabs
                label="Fiche du lead"
                items={ONGLETS}
                value="infos"
                onValueChange={rien}
                className="max-w-[480px]"
              />
              <Tabs
                label="Fiche du lead, notes"
                items={ONGLETS}
                value="notes"
                onValueChange={rien}
                className="max-w-[480px]"
              />
            </div>
          </div>
        </Rangee>
      ))}
      <Rangee
        titre="Onglets à adresses"
        note="des liens, au même dessin : la vue courante porte aria-current, la page rend sa vue"
      >
        <TabLinks
          label="Vues de la session"
          className="max-w-[480px]"
          links={[
            { label: 'Informations', href: '#infos' },
            { label: 'Séances (4)', href: '#seances', current: true },
            { label: 'Stagiaires', href: '#stagiaires' },
            { label: 'Documents', href: '#documents' },
          ]}
        />
      </Rangee>
    </Rangees>
  )
}

export default { titre: 'Onglets', fiche: 'produit/composants/onglets.md', Rendu } satisfies Planche
