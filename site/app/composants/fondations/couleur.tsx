// La Couleur (récits 27 et 28) : le nuancier des rampes, et chaque paire de contraste déclarée, son
// « Aa » de la couleur du texte sur le fond, son ratio et son seuil. Les couleurs viennent des
// tableaux de la Fiche Couleur, que `pnpm design:tokens` réécrit depuis la source.
import type { Tableau } from '../../../lib/fiche.ts'
import { lignesDe, type Paire } from '../../../lib/fondations.ts'

/** Un nombre à la française : `4,5`. */
export const enFrancais = (n: number, decimales = 2) =>
  n
    .toFixed(decimales)
    .replace(/\.?0+$/, '')
    .replace('.', ',')

export function Nuancier({ tableau }: { tableau: Tableau }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-5 p-0 md:grid-cols-4">
      {lignesDe(tableau).map(({ jeton, valeur, emploi }) => (
        <li key={jeton} className="min-w-0">
          <div
            aria-hidden
            className="h-8 border border-trait"
            style={{ backgroundColor: valeur }}
          />
          <p className="m-0 mt-2 font-code text-legende break-words">{jeton}</p>
          <p className="m-0 font-code text-legende text-texte-secondaire">{valeur}</p>
          <p className="m-0 mt-1 text-legende text-texte-secondaire">{emploi}</p>
        </li>
      ))}
    </ul>
  )
}

/** Si une paire tient son seuil : un carré et un libellé, jamais la couleur seule. */
export function Verdict({ tient, seuil }: { tient: boolean; seuil: number }) {
  return (
    <span className="inline-flex items-baseline gap-2 font-grasse">
      <span
        aria-hidden
        className={`inline-block size-2 shrink-0 ${tient ? 'bg-succes' : 'bg-erreur'}`}
      />
      {tient ? 'Tient' : 'Ne tient pas'} son seuil de {enFrancais(seuil)}:1
    </span>
  )
}

export function Paires({
  paires,
  couleurs,
}: {
  paires: Paire[]
  couleurs: Record<string, string>
}) {
  return (
    <ul className="m-0 list-none border-t border-trait p-0">
      {paires.map((p) => (
        <li
          key={`${p.texte} ${p.fond}`}
          className="flex items-center gap-4 border-b border-trait py-3"
        >
          {/* L'échantillon : un « Aa » de la couleur du texte sur le fond, dessiné en SVG (une paire
              qui ne tient pas se montre telle quelle). La paire est dite en texte à côté. */}
          <svg
            aria-hidden
            viewBox="0 0 64 64"
            className="size-9 shrink-0 border border-trait"
            style={{ backgroundColor: couleurs[p.fond] }}
          >
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              fill={couleurs[p.texte]}
              className="font-titre text-titre-3 font-grasse"
            >
              Aa
            </text>
          </svg>
          <div className="min-w-0 flex-1 text-legende">
            <p className="m-0">
              <code className="font-code">{p.texte}</code> sur{' '}
              <code className="font-code">{p.fond}</code>
            </p>
            <p className="m-0 flex flex-wrap gap-x-4">
              <span className="font-grasse">{enFrancais(p.ratio)}:1</span>
              <Verdict tient={p.tient} seuil={p.seuil} />
            </p>
            <p className="m-0 text-texte-secondaire">{p.emploi}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
