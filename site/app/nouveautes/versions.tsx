// Les versions publiées, telles que les Releases les donnent (récit 17), pour la page Nouveautés et
// pour l'Accueil. Sans Releases lues au build (hors ligne, sans jeton), le repli renvoie à GitHub.
import type { Nouveautes, Version } from '../../lib/nouveautes.ts'
import { RELEASES } from '../../lib/nouveautes.ts'

const DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

export const dateDe = (v: Version) => DATE.format(new Date(`${v.date}T00:00:00Z`))

export function Changements({ version }: { version: Version }) {
  if (version.changements.length === 0)
    return (
      <p className="m-0">
        Cette version n’a pas de note détaillée.{' '}
        {version.comparaison && (
          <a href={version.comparaison} className="text-accent-texte underline">
            Comparer la {version.version} avec la version précédente
          </a>
        )}
      </p>
    )
  return (
    <ul className="m-0 p-0">
      {version.changements.map((c) => (
        <li key={c.adresse}>
          <a href={c.adresse}>{c.titre}</a>
        </li>
      ))}
    </ul>
  )
}

export function Repli() {
  return (
    <p className="m-0">
      Les notes de version n’ont pas pu être lues à la construction de ce site. Elles sont dans{' '}
      <a href={RELEASES} className="text-accent-texte underline">
        les Releases sur GitHub
      </a>
      .
    </p>
  )
}

/** Les `nombre` dernières versions, en liste courte. */
export function DernieresVersions({
  nouveautes,
  nombre,
}: {
  nouveautes: Nouveautes
  nombre: number
}) {
  if (!nouveautes.disponibles) return <Repli />
  return (
    <div className="grid gap-7 md:grid-cols-3">
      {nouveautes.versions.slice(0, nombre).map((v) => (
        <div
          key={v.version}
          className="prose-fiche flex flex-col gap-2 border-t-2 border-texte pt-4"
        >
          <h3 className="m-0 font-titre text-titre-3 font-grasse">Version {v.version}</h3>
          <p className="m-0 text-legende text-texte-secondaire">Publiée le {dateDe(v)}</p>
          <Changements version={v} />
        </div>
      ))}
    </div>
  )
}
