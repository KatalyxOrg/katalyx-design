// Les données du site, lues une fois au build dans le dépôt du même commit (récit 56) : les Fiches
// de `docs/design-system/`, leur inventaire, le Glossaire et le logo du paquet. Le build se lance
// depuis `site/` : le dépôt est son parent.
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
  type Terme,
} from './fiche.ts'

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

export const pageDe = (partie: string, slug: string) => PAGES.get(`/${partie}/${slug}/`)
export const toutesLesPages = () => [...PAGES.values()]
export const terme = (nom: string) => TERMES.find((t) => t.terme === nom)

/** L'entrée d'un élément nommé par sa Fiche, par son nom ou par un de ses identifiants. */
export function entreeNommee(partie: Partie, nom: string): Entree | undefined {
  return ENTREES.find((e) => e.partie === partie && (e.nom === nom || e.identifiants.includes(nom)))
}

/** Un logo du paquet, en adresse `data:`, posé tel que livré. */
export function logo(nom: 'logo-noir' | 'logo-blanc'): string {
  const svg = readFileSync(join(DEPOT, 'packages/design/logos', `${nom}.svg`))
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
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
