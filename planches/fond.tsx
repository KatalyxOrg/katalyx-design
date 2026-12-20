// L'écran derrière ce qui flotte, dans les états flottants : un titre et quelques lignes, pour voir le voile
// et l'ombre posés sur quelque chose.
import { Status } from '../packages/design/src/react/index.ts'

const LIGNES: [string, string, 'strong' | 'info' | 'success'][] = [
  ['Atelier de menuiserie', 'Rennes', 'strong'],
  ['Cabinet comptable', 'Nantes', 'info'],
  ['Agence immobilière', 'Brest', 'success'],
]

export function FondDEcran() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0 font-titre text-titre-1 leading-titre font-grasse tracking-titre">
        Leads
      </h1>
      <div className="max-w-[720px] rounded-k border border-trait bg-surface">
        {LIGNES.map(([societe, ville, ton]) => (
          <div
            key={societe}
            className="flex h-ligne items-center gap-4 border-b border-trait px-3 text-corps leading-corps last:border-b-0"
          >
            <span className="flex-1">{societe}</span>
            <span className="w-[120px] text-texte-secondaire">{ville}</span>
            <Status tone={ton}>
              {ton === 'strong' ? 'À rappeler' : ton === 'info' ? 'Rendez-vous pris' : 'Signé'}
            </Status>
          </div>
        ))}
      </div>
    </div>
  )
}
