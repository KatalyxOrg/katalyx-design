// Les Nouveautés du site (récits 16 et 17) : les Releases publiées du dépôt, lues au build dans
// l'API de GitHub. Le site ne montre que la dernière release (ADR 0018) : il garde les Releases
// publiées jusqu'à sa propre version, sans brouillon ni pré-version, pour qu'un même tag donne la
// même page. Les notes générées par GitHub sont en anglais (« What's Changed », « by @… in … ») :
// le site n'en garde que les titres des changements, leur lien et la comparaison.
//
// Hors ligne, sans jeton ou limitée par GitHub, la lecture se replie (`disponibles: false`) et le
// build continue : la page renvoie alors aux Releases sur GitHub. Au déploiement, `exigees` fait
// échouer le build plutôt que de publier un site sans ses Nouveautés.
import { DEPOT_GITHUB } from './fiche.ts'

export interface Changement {
  titre: string
  adresse: string
}

export interface Version {
  version: string
  /** La date de publication, `AAAA-MM-JJ`. */
  date: string
  adresse: string
  changements: Changement[]
  comparaison?: string
}

export interface Nouveautes {
  disponibles: boolean
  versions: Version[]
}

/** Les champs d'une Release que le site lit, tels que l'API de GitHub les rend. */
interface Release {
  tag_name: string
  draft: boolean
  prerelease: boolean
  published_at: string | null
  html_url: string
  body: string | null
}

const API = 'https://api.github.com/repos/KatalyxOrg/katalyx-design/releases?per_page=100'
export const RELEASES = `${DEPOT_GITHUB}/releases`

/** `1.6.0` en nombres, `undefined` pour une pré-version ou un tag d'une autre forme. */
function nombres(version: string): [number, number, number] | undefined {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version)
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : undefined
}

function comparer(a: [number, number, number], b: [number, number, number]): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
}

/** Un changement des notes générées : `* ✨ Titre by @auteur in https://…/pull/N`. */
const CHANGEMENT = /^\*\s+(.+?)\s+by\s+@\S+\s+in\s+(https:\/\/\S+)\s*$/
/** Une puce d'emoji en tête de titre (le gitmoji du commit de fusion). */
const EMOJI = /^[\p{Extended_Pictographic}\u{FE0F}\u{200D}\s]+/u

function lireNotes(corps: string): Pick<Version, 'changements' | 'comparaison'> {
  const changements: Changement[] = []
  let comparaison: string | undefined
  for (const ligne of corps.split(/\r?\n/)) {
    const changement = CHANGEMENT.exec(ligne.trim())
    if (changement)
      changements.push({
        titre: (changement[1] ?? '').replace(EMOJI, ''),
        adresse: changement[2] ?? '',
      })
    const lien = /\*\*Full Changelog\*\*:\s*(https:\/\/\S+)/.exec(ligne)
    if (lien) comparaison = lien[1]
  }
  return comparaison ? { changements, comparaison } : { changements }
}

/** Les versions publiées jusqu'à `version`, la plus récente d'abord. */
export function versionsDepuisReleases(releases: readonly Release[], version: string): Version[] {
  const plafond = nombres(version)
  if (!plafond) return []
  return releases
    .flatMap((r) => {
      const n = nombres(r.tag_name)
      if (r.draft || r.prerelease || !n || !r.published_at || comparer(n, plafond) > 0) return []
      return [{ n, r }]
    })
    .sort((a, b) => comparer(b.n, a.n))
    .map(({ n, r }) => ({
      version: n.join('.'),
      date: (r.published_at ?? '').slice(0, 10),
      adresse: r.html_url,
      ...lireNotes(r.body ?? ''),
    }))
}

interface Options {
  version: string
  jeton?: string | undefined
  exigees?: boolean
  recuperer?: (adresse: string, init?: RequestInit) => Promise<Response>
}

/** Les Nouveautés de `version`, lues dans l'API de GitHub, ou le repli. */
export async function chargerNouveautes({
  version,
  jeton,
  exigees = false,
  recuperer = fetch,
}: Options): Promise<Nouveautes> {
  const echec = (raison: string): Nouveautes => {
    if (exigees) throw new Error(`Les Nouveautés n’ont pas pu être lues : ${raison}`)
    return { disponibles: false, versions: [] }
  }
  let releases: Release[]
  try {
    const reponse = await recuperer(API, {
      headers: {
        accept: 'application/vnd.github+json',
        ...(jeton ? { authorization: `Bearer ${jeton}` } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    })
    if (!reponse.ok) return echec(`GitHub répond ${reponse.status}`)
    releases = (await reponse.json()) as Release[]
  } catch (erreur) {
    return echec(erreur instanceof Error ? erreur.message : String(erreur))
  }
  const versions = versionsDepuisReleases(releases, version)
  if (exigees && versions[0]?.version !== version)
    return echec(`aucune Release publiée pour la version ${version}`)
  return { disponibles: true, versions }
}
