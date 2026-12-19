// L'arbre de toutes les Fiches (récit 2) : par Socle et Déclinaison, puis par Fondations,
// Composants et Modèles. Les P2 de l'inventaire y figurent « À venir », sans lien (récit 13).
import { ENTREES } from '../../lib/donnees.ts'
import { PARTIES, SORTES, type Sorte } from '../../lib/fiche.ts'
import { NOMS_DES_PARTIES } from './habillage.tsx'

export const NOMS_DES_SORTES: Record<Sorte, string> = {
  fondation: 'Fondations',
  composant: 'Composants',
  modele: 'Modèles',
}

export function Arbre({ courante }: { courante?: string }) {
  const active = ENTREES.find((e) => e.adresse === courante)
  return (
    <nav aria-label="Toutes les Fiches" className="text-cellule">
      {PARTIES.map((partie) => (
        <div key={partie} className="mb-5">
          <p className="m-0 mb-2 font-titre text-corps font-grasse">
            <a href={`/${partie}/`} className="hover:underline">
              {NOMS_DES_PARTIES[partie]}
            </a>
          </p>
          {SORTES.map((sorte) => {
            const liste = ENTREES.filter((e) => e.partie === partie && e.sorte === sorte)
            if (liste.length === 0) return null
            const ouverte = active?.partie === partie && active.sorte === sorte
            return (
              <details key={sorte} open={ouverte} className="mb-1">
                <summary className="cursor-pointer py-1 font-grasse text-texte-secondaire">
                  {NOMS_DES_SORTES[sorte]}{' '}
                  <span className="font-normale">({liste.filter((e) => e.adresse).length})</span>
                </summary>
                <ul className="m-0 list-none p-0">
                  {liste.map((e) => {
                    const ici = e.adresse !== undefined && e.adresse === courante
                    return (
                      <li key={e.slug} className="py-1 pl-3">
                        {e.adresse ? (
                          <a
                            href={e.adresse}
                            aria-current={ici ? 'page' : undefined}
                            className={`flex items-baseline gap-2 ${ici ? 'font-grasse text-texte' : 'text-texte-secondaire hover:text-texte'}`}
                          >
                            <span
                              aria-hidden
                              className={`inline-block size-[0.45em] shrink-0 ${ici ? 'bg-accent' : ''}`}
                            />
                            {e.nom}
                          </a>
                        ) : (
                          <span className="flex items-baseline gap-2 text-texte-secondaire">
                            <span aria-hidden className="inline-block size-[0.45em] shrink-0" />
                            {e.nom}
                            <span className="border border-trait px-1 text-legende whitespace-nowrap">
                              À venir
                            </span>
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </details>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
