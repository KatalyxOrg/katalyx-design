import { Skeleton } from '../packages/design/src/react/index.ts'
import { Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Des lignes de Table en chargement : immobiles, masquées au lecteur d’écran, la zone occupée. */
export function LignesDeTable() {
  return (
    <div
      role="region"
      aria-label="Leads en cours de chargement"
      aria-busy="true"
      className="flex w-full max-w-[720px] flex-col gap-2 rounded-k border border-trait bg-surface p-3"
    >
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="flex items-center gap-4">
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-4 w-[120px]" />
          <Skeleton className="ml-auto h-4 w-[80px]" />
        </div>
      ))}
    </div>
  )
}

/** Un titre et un paragraphe en chargement. */
export function TitreEtParagraphe() {
  return (
    <div
      role="region"
      aria-label="Fiche en cours de chargement"
      aria-busy="true"
      className="flex w-full max-w-[480px] flex-col gap-2"
    >
      <Skeleton className="h-6 w-[240px]" />
      <Skeleton className="w-full" />
      <Skeleton className="w-full" />
      <Skeleton className="w-[60%]" />
    </div>
  )
}

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="Des lignes de Table"
        note="hauteur de ligne, immobiles, masqués au lecteur d’écran"
      >
        <Plateau>
          <LignesDeTable />
        </Plateau>
      </Rangee>
      <Rangee titre="Un titre et un paragraphe">
        <Plateau>
          <TitreEtParagraphe />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Squelette',
  fiche: 'produit/composants/squelette.md',
  Rendu,
} satisfies Planche
