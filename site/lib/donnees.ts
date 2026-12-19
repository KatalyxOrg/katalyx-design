// Les données du site, lues une fois au build dans le dépôt du même commit (récit 56) : les Fiches
// de `docs/design-system/`, leur inventaire, le Glossaire et le logo du paquet. Le build se lance
// depuis `site/` : le dépôt est son parent. Seules les Nouveautés viennent d'ailleurs, des Releases
// de GitHub, avec leur repli hors ligne (`nouveautes.ts`).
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
  VERSION,
} from './fiche.ts'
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

/** Un logo du paquet, en adresse `data:`, posé tel que livré. */
export function logo(nom: 'logo-noir' | 'logo-blanc'): string {
  const svg = readFileSync(join(DEPOT, 'packages/design/logos', `${nom}.svg`))
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
}
