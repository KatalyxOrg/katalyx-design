// Les données du site, lues une fois au build dans le dépôt du même commit (récit 56) : les Fiches
// de `docs/design-system/`, leur inventaire, le Glossaire, le logo du paquet et ce que les visuels
// des Fondations lisent de la source des jetons. Le build se lance depuis `site/` : le dépôt est
// son parent. Seules les Nouveautés viennent d'ailleurs, des Releases de GitHub, avec leur repli
// hors ligne (`nouveautes.ts`).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fiches, lireDoc } from '../../coherence/doc.ts'
import {
  type Entree,
  introductionDuGlossaire,
  inventaire,
  lireFiche,
  lireGlossaire,
  type PageDeFiche,
  type Partie,
  type Tableau,
  type Terme,
  VERSION,
} from './fiche.ts'
import {
  couleursDe,
  hauteurSurLargeur,
  type Paire,
  pairesDe,
  type RoleDeTaille,
  rolesDeTaille,
  visuelDe,
  zoneDeProtection,
} from './fondations.ts'
import { chargerNouveautes, type Nouveautes } from './nouveautes.ts'

const DEPOT = join(process.cwd(), '..')
const doc = lireDoc(DEPOT)
const glossaireSource = readFileSync(join(DEPOT, 'GLOSSARY.md'), 'utf8')

export const ENTREES: Entree[] = inventaire(doc)
const PAGES = new Map<string, PageDeFiche>(
  fiches(doc).map((f) => {
    const page = lireFiche(f.chemin, f.contenu)
    return [page.adresse, page]
  }),
)
export const TERMES: Terme[] = lireGlossaire(glossaireSource)
export const INTRODUCTION: string = introductionDuGlossaire(glossaireSource)

/** Les Nouveautés, lues une fois par build. Le workflow `publier` les exige (pas de repli). */
export const NOUVEAUTES: Nouveautes = await chargerNouveautes({
  version: VERSION,
  jeton: process.env.GITHUB_TOKEN,
  exigees: process.env.KATALYX_NOUVEAUTES_EXIGEES === '1',
})

export const pageDe = (partie: string, slug: string) => PAGES.get(`/${partie}/${slug}/`)
export const toutesLesPages = () => [...PAGES.values()]
export const terme = (nom: string) => TERMES.find((t) => t.terme === nom)

/** L'entrée d'un élément nommé par sa Fiche, par son nom ou par un de ses identifiants. */
export function entreeNommee(partie: Partie, nom: string): Entree | undefined {
  return ENTREES.find((e) => e.partie === partie && (e.nom === nom || e.identifiants.includes(nom)))
}

export type NomDeLogo = 'logo-noir' | 'logo-blanc' | 'logo-encre' | 'symbole-noir' | 'symbole-blanc'

const svgDuLogo = (nom: NomDeLogo) =>
  readFileSync(join(DEPOT, 'packages/design/logos', `${nom}.svg`))

/** Un logo du paquet, en adresse `data:`, posé tel que livré. */
export function logo(nom: NomDeLogo): string {
  return `data:image/svg+xml;base64,${svgDuLogo(nom).toString('base64')}`
}

// --- Les jetons consommés -------------------------------------------------------------------------

type Jetons = { [nom: string]: Jetons | string | undefined; $value?: string }

/** Les rôles d'une Déclinaison et la primitive que chacun référence : `accent` → `couleur.orange.aplat`. */
function primitivesDesRoles(fichier: string): Map<string, string> {
  const roles = new Map<string, string>()
  const parcourir = (groupe: Jetons, prefixe: string) => {
    for (const [nom, valeur] of Object.entries(groupe)) {
      if (nom.startsWith('$') || typeof valeur !== 'object') continue
      const reference = /^\{(.+)\}$/.exec(String(valeur.$value ?? ''))?.[1]
      if (reference) roles.set(`${prefixe}${nom}`, reference)
      else parcourir(valeur, `${prefixe}${nom}.`)
    }
  }
  parcourir(JSON.parse(readFileSync(join(DEPOT, fichier), 'utf8')) as Jetons, '')
  return roles
}

const ROLES = {
  editorial: primitivesDesRoles('tokens/editorial.tokens.json'),
  produit: primitivesDesRoles('tokens/produit.tokens.json'),
}

/** La Fondation qui donne chaque primitive dans un de ses tableaux de jetons. */
const FONDATION_DES_PRIMITIVES = new Map<string, string>(
  [...PAGES.values()]
    .filter((p) => p.sorte === 'fondation')
    .flatMap((p) =>
      p.rubriques.flatMap((r) =>
        r.blocs.flatMap((b) =>
          b.type === 'jetons'
            ? b.tableau.brut.map((l): [string, string] => [l[0] ?? '', p.adresse])
            : [],
        ),
      ),
    ),
)

/** La page de la Fondation d'un jeton consommé par un Composant de la Déclinaison (récit 43). */
export function fondationDuJeton(partie: Partie, jeton: string): string | undefined {
  if (partie === 'socle') return undefined
  const primitive = ROLES[partie].get(jeton)
  return primitive ? FONDATION_DES_PRIMITIVES.get(primitive) : undefined
}

/** La hauteur d'un logo du paquet sur sa largeur. */
export const proportionDuLogo = (nom: NomDeLogo) => hauteurSurLargeur(svgDuLogo(nom).toString())

/**
 * La part de la hauteur d'un fichier qu'occupe le X : tout le symbole, qui est le X ; dans le
 * logotype, la ligne des capitales, 144 des 240 unités de son fichier (la ligne de base dessous).
 */
export const partDuX = (nom: NomDeLogo) => (nom.startsWith('symbole') ? 1 : 144 / 240)

// --- Les visuels des Fondations (#121) ------------------------------------------------------------

const fondation = (slug: string) => {
  const page = pageDe('socle', slug)
  if (!page) throw new Error(`la Fondation ${slug} manque`)
  return page
}

/** Le tableau de jetons d'une famille, dans une Fondation. */
export function jetonsDe(slug: string, famille: string): Tableau {
  for (const r of fondation(slug).rubriques)
    for (const b of r.blocs) if (b.type === 'jetons' && b.famille === famille) return b.tableau
  throw new Error(`${slug} n’a pas de jetons ${famille}`)
}

/** Les couleurs des nuanciers de la Fiche Couleur, par jeton. */
export const COULEURS: Record<string, string> = couleursDe([fondation('couleur')])

/** Toutes les paires de contraste déclarées par les Fiches : le vérificateur les reconnaît. */
export const PAIRES: Paire[] = toutesLesPages().flatMap((p) =>
  p.rubriques.flatMap((r) =>
    r.blocs.flatMap((b) =>
      b.type === 'jetons' && visuelDe(b.famille) === 'paires' ? pairesDe(b.tableau) : [],
    ),
  ),
)

const lireJetons = (nom: string): unknown =>
  JSON.parse(readFileSync(join(DEPOT, 'tokens', `${nom}.tokens.json`), 'utf8'))

/** Les rôles de taille de texte de chaque rendu, lus dans la source DTCG. */
export const ROLES_DE_TAILLE: RoleDeTaille[] = rolesDeTaille({
  editorial: lireJetons('editorial'),
  produit: lireJetons('produit'),
})

/** Le rapport de la zone de protection du logo, lu dans la Fiche Logo. */
export const ZONE_DE_PROTECTION: number = zoneDeProtection(fondation('logo'))
