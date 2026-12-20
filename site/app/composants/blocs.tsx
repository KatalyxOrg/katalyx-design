// Le rendu des blocs d'une Fiche, tels que le module de lecture les donne. Le HTML vient du texte des
// Fiches, converti au build : le site n'en écrit pas d'autre.
//
// Ajouter une sorte de bloc : un `case` de plus dans `RenduBloc`. Les visuels des Fondations (#121)
// s'accrochent au bloc `jetons`, par sa famille (`site/app/composants/fondations/`) ; les jetons
// consommés d'un Composant mènent à leur Fondation.
import { fondationDuJeton, terme } from '../../lib/donnees.ts'
import type { Bloc, Niveau, Partie, Regle, Tableau } from '../../lib/fiche.ts'
import { visuelDe } from '../../lib/fondations.ts'
import { ExempleFixe } from './exemples.tsx'
import { VisuelDeJetons } from './fondations/visuel.tsx'

/** La pastille d'un niveau, sa définition du Glossaire au survol (récits 21 et 22). */
export function Pastille({ niveau, surAplat = false }: { niveau: Niveau; surAplat?: boolean }) {
  const t = terme(niveau)
  const forme = surAplat
    ? niveau === 'Floor'
      ? 'bg-sur-aplat text-aplat'
      : 'border border-sur-aplat-secondaire text-sur-aplat'
    : niveau === 'Floor'
      ? 'bg-aplat text-sur-aplat'
      : niveau === 'Reflex'
        ? 'border border-texte text-texte'
        : 'border border-trait text-texte-secondaire'
  return (
    <a
      href={`/contribuer/niveaux/#${niveau.toLowerCase()}`}
      title={t ? `${niveau} : ${t.enClair}` : niveau}
      className={`inline-block whitespace-nowrap px-2 text-legende font-grasse no-underline ${forme}`}
    >
      {niveau}
    </a>
  )
}

/** Le vérificateur et l'identifiant d'une règle, repliés (récit 24). */
export function VerifiePar({ regle, surAplat = false }: { regle: Regle; surAplat?: boolean }) {
  return (
    <details
      className={`text-legende ${surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'}`}
    >
      <summary className="cursor-pointer">Vérifié par</summary>
      <p className="m-0">
        {regle.verificateurs}
        {regle.identifiant && (
          <>
             : <code className="font-code">{regle.identifiant}</code>
          </>
        )}
      </p>
    </details>
  )
}

export function Regles({ regles }: { regles: Regle[] }) {
  return (
    <ul className="my-4 flex list-none flex-col gap-4 p-0">
      {regles.map((r) => (
        <li key={r.html} className="grid gap-x-4 gap-y-1 md:grid-cols-[7rem_minmax(0,1fr)]">
          <div className="flex flex-wrap items-baseline gap-2 md:flex-col md:items-start md:gap-1">
            <span className="text-legende font-grasse">{r.sorte}</span>{' '}
            <Pastille niveau={r.niveau} />
          </div>
          <div className="min-w-0">
            <p className="prose-fiche m-0" dangerouslySetInnerHTML={{ __html: r.html }} />
            <VerifiePar regle={r} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function TableauHtml({
  tableau,
  famille,
  liens = [],
}: {
  tableau: Tableau
  famille?: string
  /** Le lien de la première cellule de chaque ligne, s'il en a un. */
  liens?: (string | undefined)[]
}) {
  return (
    // Un tableau large défile sur l'écran étroit ; il se prend au clavier pour défiler.
    <div className="prose-fiche my-4 overflow-x-auto" tabIndex={0} data-famille={famille}>
      <table>
        <thead>
          <tr>
            {tableau.entetes.map((h, i) => (
              <th key={i} dangerouslySetInnerHTML={{ __html: h }} />
            ))}
          </tr>
        </thead>
        <tbody>
          {tableau.lignes.map((ligne, i) => (
            <tr key={i}>
              {ligne.map((c, j) =>
                j === 0 && liens[i] ? (
                  <td key={j}>
                    <a href={liens[i]} dangerouslySetInnerHTML={{ __html: c }} />
                  </td>
                ) : (
                  <td key={j} dangerouslySetInnerHTML={{ __html: c }} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Un bloc de la page. `partie` est celle de la Fiche : un jeton consommé par un Composant mène à sa
 * Fondation, et un exemple se monte dans le cadre de sa Déclinaison.
 */
export function RenduBloc({ bloc, partie }: { bloc: Bloc; partie: Partie }) {
  switch (bloc.type) {
    case 'html':
      return <div className="prose-fiche" dangerouslySetInnerHTML={{ __html: bloc.html }} />
    case 'sous-titre':
      return (
        <h3 id={bloc.ancre} className="mt-6 mb-2 scroll-mt-4 font-titre text-titre-3 font-grasse">
          {bloc.titre}
        </h3>
      )
    case 'regles':
      return <Regles regles={bloc.regles} />
    case 'jetons':
      // Un visuel prend la place du tableau qu'il illustre, choisi par sa famille (#121).
      return visuelDe(bloc.famille) ? (
        <VisuelDeJetons famille={bloc.famille} tableau={bloc.tableau} />
      ) : (
        <TableauHtml
          tableau={bloc.tableau}
          famille={bloc.famille}
          liens={bloc.tableau.brut.map((l) => fondationDuJeton(partie, l[0] ?? ''))}
        />
      )
    case 'tableau':
      return <TableauHtml tableau={bloc.tableau} />
    case 'code':
      return (
        <pre className="my-4 overflow-x-auto bg-fond-discret p-4 text-cellule" tabIndex={0}>
          <code className="font-code">{bloc.code}</code>
        </pre>
      )
    case 'exemple':
      return <ExempleFixe composant={bloc.composant} scene={bloc.scene} partie={partie} />
  }
}
