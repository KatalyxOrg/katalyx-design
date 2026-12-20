// La Typographie (récit 30) : les trois polices, l'échelle rendue dans chacune avec ses rôles par
// rendu (dont les tailles fluides du web), et les graisses. Les familles sont les rôles `--k-police-*`
// de la feuille du site, les tailles et les graisses viennent des tableaux de la Fiche, les rôles par
// rendu de la source des jetons.
import { jetonsDe, ROLES_DE_TAILLE } from '../../../lib/donnees.ts'
import type { Tableau } from '../../../lib/fiche.ts'
import { lignesDe, mesure } from '../../../lib/fondations.ts'
import { EchelleInteractive, type Police } from './echelle.tsx'

/** `police.titre` → la variable du rôle de la feuille, `--k-police-titre`. */
const variableDePolice = (jeton: string) => `var(--k-police-${jeton.replace(/^police\./, '')})`

const polices = (tableau: Tableau): Police[] =>
  lignesDe(tableau).map(({ jeton, valeur, emploi }) => ({
    jeton,
    nom: valeur.replace(/"/g, ''),
    famille: variableDePolice(jeton),
    emploi: emploi ?? '',
  }))

export function Polices({ tableau }: { tableau: Tableau }) {
  return (
    <ul className="m-0 list-none border-t border-trait p-0">
      {polices(tableau).map((p) => (
        <li key={p.jeton} className="border-b border-trait py-4">
          <p className="m-0 text-titre-2 leading-titre" style={{ fontFamily: p.famille }}>
            {p.nom}
          </p>
          <p className="m-0 mt-2 text-legende">
            <code className="font-code">{p.jeton}</code>
            <span className="text-texte-secondaire"> : {p.emploi}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}

export function Echelle({ tableau }: { tableau: Tableau }) {
  const crans = lignesDe(tableau).map(({ jeton, valeur }) => ({
    cran: Number(/(\d+)$/.exec(jeton)?.[1]),
    jeton,
    taille: mesure(valeur),
  }))
  // L'échelle se choisit dans les trois polices de la Fiche (son tableau `police`).
  return (
    <EchelleInteractive
      crans={crans}
      polices={polices(jetonsDe('typographie', 'police'))}
      roles={ROLES_DE_TAILLE}
    />
  )
}

export function Graisses({ tableau }: { tableau: Tableau }) {
  return (
    <ul className="m-0 list-none border-t border-trait p-0">
      {lignesDe(tableau).map(({ jeton, valeur, emploi }) => (
        <li key={jeton} className="border-b border-trait py-3">
          <p className="m-0 font-titre text-titre-3" style={{ fontWeight: Number(valeur) }}>
            Concret, net, proche
          </p>
          <p className="m-0 mt-1 text-legende">
            <code className="font-code">{jeton}</code> <span className="font-grasse">{valeur}</span>
            <span className="text-texte-secondaire"> : {emploi}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}
