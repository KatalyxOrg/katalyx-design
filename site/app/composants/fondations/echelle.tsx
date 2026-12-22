'use client'
// L'échelle typographique (récit 30) : chaque cran rendu dans la police choisie parmi les trois du
// Socle, avec les rôles qui le prennent dans chaque rendu ; puis les rôles fluides du web, rendus par
// leur variable de la feuille du site, qui suit la largeur de la fenêtre.
import { useId, useState } from 'react'
import type { Rendu, RoleDeTaille } from '../../../lib/fondations.ts'

export interface Police {
  jeton: string
  nom: string
  /** La famille CSS : la variable du rôle de la feuille. */
  famille: string
  emploi: string
}

interface Cran {
  cran: number
  jeton: string
  /** En px, telle que la Fiche l'écrit. */
  taille: number
}

const RENDUS: Record<Rendu, string> = {
  produit: 'Produit',
  a4: 'A4',
  diapo: 'Diapositive',
  'diapo-lecture': 'Diapositive en densité lecture',
  ecran: 'Écran continu',
  web: 'Web',
}

/** Les rôles, aux noms de la Fiche Typographie (« Les rôles par rendu »). */
const ROLES: Record<string, string> = {
  texte: 'texte courant',
  corps: 'texte courant',
  legende: 'légende',
  cellule: 'cellule de table',
  chapo: 'chapo',
  'titre-3': 'titre de niveau 3',
  'titre-2': 'titre de niveau 2',
  'titre-1': 'titre de niveau 1',
  chiffre: 'chiffre clé',
  affiche: 'affiche',
  couverture: 'titre de couverture',
}

const nomDuRole = (role: string) => ROLES[role] ?? role
const EXEMPLE = 'Concret, net, proche'

export function EchelleInteractive({
  crans,
  polices,
  roles,
}: {
  crans: Cran[]
  polices: Police[]
  roles: RoleDeTaille[]
}) {
  const id = useId()
  const [police, setPolice] = useState(polices[0]?.jeton ?? '')
  const famille = polices.find((p) => p.jeton === police)?.famille
  const tailleDu = (cran: number) => crans.find((c) => c.cran === cran)?.taille
  const fluides = roles.filter((r) => r.depuis !== undefined)

  return (
    <div>
      <div
        role="group"
        aria-labelledby={`${id}-police`}
        className="flex flex-wrap items-center gap-3"
      >
        <span id={`${id}-police`} className="text-legende font-grasse">
          Police
        </span>
        <div className="flex flex-wrap">
          {polices.map((p) => (
            <button
              key={p.jeton}
              type="button"
              aria-pressed={police === p.jeton}
              onClick={() => setPolice(p.jeton)}
              className={`-ml-px min-h-6 border border-texte px-3 text-legende first:ml-0 ${police === p.jeton ? 'bg-aplat text-sur-aplat' : 'bg-fond text-texte'}`}
            >
              {p.nom}
            </button>
          ))}
        </div>
      </div>

      <ol className="m-0 mt-4 list-none border-t border-trait p-0">
        {crans.map((c) => {
          const ici = roles.filter((r) => r.cran === c.cran || r.depuis === c.cran)
          const parRendu = (Object.keys(RENDUS) as Rendu[])
            .map((rendu) => [rendu, ici.filter((r) => r.rendu === rendu)] as const)
            .filter(([, liste]) => liste.length > 0)
          return (
            <li
              key={c.jeton}
              className="grid gap-x-4 gap-y-1 border-b border-trait py-3 md:grid-cols-[8rem_minmax(0,1fr)]"
            >
              <p className="m-0 text-legende">
                <span className="font-grasse">Cran {c.cran}</span>{' '}
                <span className="text-texte-secondaire">{c.taille} px</span>
              </p>
              <div className="min-w-0">
                <p
                  className="m-0 overflow-hidden leading-titre text-ellipsis whitespace-nowrap"
                  style={{ fontFamily: famille, fontSize: `${c.taille}px` }}
                >
                  {EXEMPLE}
                </p>
                {parRendu.length > 0 && (
                  <dl className="m-0 mt-1 flex flex-wrap gap-x-4 text-legende text-texte-secondaire">
                    {parRendu.map(([rendu, liste]) => (
                      <div key={rendu} className="flex gap-1">
                        <dt className="font-grasse">{RENDUS[rendu]} :</dt>
                        <dd className="m-0">
                          {liste
                            .map((r) =>
                              r.depuis === undefined
                                ? nomDuRole(r.role)
                                : `${nomDuRole(r.role)} (${r.cran === c.cran ? 'au plus large' : 'au plus étroit'})`,
                            )
                            .join(', ')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {fluides.length > 0 && (
        <>
          <h4 className="m-0 mt-6 font-titre text-corps font-grasse">Les tailles fluides du web</h4>
          <p className="m-0 mt-1 text-legende text-texte-secondaire">
            Rendues à leur taille réelle : elles suivent la largeur de cette fenêtre.
          </p>
          <ul className="m-0 mt-3 list-none border-t border-trait p-0">
            {fluides.map((r) => (
              <li key={r.role} className="border-b border-trait py-3">
                <p
                  className="m-0 overflow-hidden leading-titre text-ellipsis whitespace-nowrap"
                  style={{ fontFamily: famille, fontSize: `var(${r.variable})` }}
                >
                  {EXEMPLE}
                </p>
                <p className="m-0 mt-1 text-legende text-texte-secondaire">
                  <span className="font-grasse text-texte">{nomDuRole(r.role)}</span> : du cran{' '}
                  {r.depuis} ({tailleDu(r.depuis ?? 0)} px) au cran {r.cran} ({tailleDu(r.cran)} px)
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
