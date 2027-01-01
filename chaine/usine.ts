// L'usine des jetons (ADR 0009, 0014) : lire la source DTCG de `tokens/`, la contrôler, puis
// produire en mémoire tout ce qui en découle. `produire` ne touche pas au disque ; `designTokens`
// (la commande `pnpm design:tokens`) n'écrit que si aucun contrôle n'échoue. Le test de dérive
// compare `produire` aux fichiers versionnés.
//
// Ce que l'usine produit, en chemins relatifs à la racine du dépôt :
// - `packages/design/produit.css`, `tailwind.css`, `editorial.css`, `editorial-web.css` et
//   `tailwind-editorial.css` ;
// - `packages/design/logos/*` (logos déclinés, dont le PNG des e-mails) ;
// - `packages/design/illustrations/*`, les illustrations, deux images par source, sur un Disque de
//   papier et un de Pierre, après le contrôle de leur contrat de format (#147) ;
// - `packages/design/motif/*`, le X du symbole en images, une pour un fond clair et une pour l'encre
//   (#149) ;
// - `packages/design/src/email/valeurs.ts`, les valeurs du gabarit des e-mails et la version ;
// - `packages/design/src/garde-fous/niveaux.json`, le niveau de chaque règle des trois `regles.md`,
//   que `katalyx-design verifier` lit dans un Support, où la doc n'est pas ;
// - `packages/design/LICENSE` et `TRADEMARKS.md`, copiés de la racine ;
// - les Fiches de `docs/design-system/`, colonnes de valeurs réécrites entre leurs balises ;
// - `skills/design-system/doc/`, copie de `docs/design-system/`.
// Les polices ne sont pas produites ici : le script `polices` les écrit, avec un manifeste
// d'empreintes que l'usine lit pour écrire les `@font-face`.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { verifierContrastes, verifierSource, verifierValeursSombres } from './controles.ts'
import { taillePng, valeursEmail } from './email.ts'
import { BALISE, reecrireFiche } from './fondations.ts'
import { illustrationsLivrees } from './illustrations.ts'
import { lireSource } from './lire.ts'
import { logosDeclines } from './logos.ts'
import { motifsLivres } from './motif.ts'
import { niveauxDesRegles } from './niveaux.ts'
import {
  editorialCss,
  editorialWebCss,
  type PoliceLivree,
  produitCss,
  tailwindCss,
  tailwindEditorialCss,
} from './sorties.ts'

export const PAQUET = 'packages/design'
export const DOC = 'docs/design-system'
export const COPIE_DE_LA_DOC = 'skills/design-system/doc'
export const MANIFESTE_DES_POLICES = `${PAQUET}/polices/manifeste.json`
export const VALEURS_EMAIL = `${PAQUET}/src/email/valeurs.ts`
export const NIVEAUX = `${PAQUET}/src/garde-fous/niveaux.json`

/**
 * Les dossiers dont l'usine possède tout le contenu : un fichier qu'elle ne produit plus y est
 * retiré, et le test de dérive y refuse un fichier en trop.
 */
export const DOSSIERS_PRODUITS = [
  COPIE_DE_LA_DOC,
  `${PAQUET}/logos`,
  `${PAQUET}/illustrations`,
  `${PAQUET}/motif`,
]

export type Contenu = string | Uint8Array

export interface Production {
  /** Les contrôles en échec : s'il y en a, rien ne doit être écrit. */
  fautes: string[]
  /** Chaque fichier produit, par chemin relatif à la racine. */
  fichiers: Map<string, Contenu>
}

/** Tous les fichiers d'un dossier, en chemins relatifs à `racine`, triés. */
export function fichiersDe(racine: string, dossier: string): string[] {
  const absolu = join(racine, dossier)
  if (!existsSync(absolu)) return []
  return readdirSync(absolu, { recursive: true, encoding: 'utf8' })
    .map((f) => join(dossier, f))
    .filter((f) => statSync(join(racine, f)).isFile())
    .sort()
}

function policesLivrees(racine: string): PoliceLivree[] {
  const chemin = join(racine, MANIFESTE_DES_POLICES)
  if (!existsSync(chemin)) return []
  return (JSON.parse(readFileSync(chemin, 'utf8')) as { sorties: PoliceLivree[] }).sorties
}

export async function produire(racine: string): Promise<Production> {
  const source = await lireSource(join(racine, 'tokens'))
  // Les paires de contraste ne se calculent que sur une source bien formée.
  const forme = [...verifierSource(source), ...verifierValeursSombres(source)]
  const fautes = forme.length > 0 ? forme : verifierContrastes(source)
  const illustrations = illustrationsLivrees(join(racine, 'assets/illustrations'), source)
  const motifs = motifsLivres(join(racine, 'assets/logos'), source)
  fautes.push(...illustrations.fautes, ...motifs.fautes)
  const fichiers = new Map<string, Contenu>()
  if (fautes.length > 0) return { fautes, fichiers }

  const polices = policesLivrees(racine)
  fichiers.set(`${PAQUET}/produit.css`, produitCss(source, polices))
  fichiers.set(`${PAQUET}/tailwind.css`, tailwindCss(source))
  fichiers.set(`${PAQUET}/editorial.css`, editorialCss(source, polices))
  fichiers.set(`${PAQUET}/editorial-web.css`, editorialWebCss(source, polices))
  fichiers.set(`${PAQUET}/tailwind-editorial.css`, tailwindEditorialCss(source))
  const logos = logosDeclines(join(racine, 'assets/logos'))
  for (const [chemin, contenu] of logos) fichiers.set(`${PAQUET}/${chemin}`, contenu)
  for (const [chemin, contenu] of [...illustrations.fichiers, ...motifs.fichiers])
    fichiers.set(`${PAQUET}/${chemin}`, contenu)
  // Les valeurs de l'e-mail : seulement avec son logo (un dépôt d'essai sans logos n'en a pas).
  const logoEmail = logos.get('logos/logo-email.png')
  if (logoEmail instanceof Uint8Array) {
    const paquet = join(racine, PAQUET, 'package.json')
    const version = existsSync(paquet)
      ? (JSON.parse(readFileSync(paquet, 'utf8')) as { version: string }).version
      : '0.0.0'
    const email = valeursEmail(source, version, taillePng(logoEmail))
    fautes.push(...email.fautes)
    fichiers.set(VALEURS_EMAIL, email.module)
  }
  const niveaux = niveauxDesRegles(racine)
  if (niveaux !== undefined) fichiers.set(NIVEAUX, niveaux)
  for (const texte of ['LICENSE', 'TRADEMARKS.md'])
    if (existsSync(join(racine, texte)))
      fichiers.set(`${PAQUET}/${texte}`, readFileSync(join(racine, texte), 'utf8'))

  // La doc : les Fiches réécrites, puis la copie de toute la doc, Fiches réécrites comprises.
  for (const chemin of fichiersDe(racine, DOC)) {
    let contenu: Contenu = readFileSync(join(racine, chemin))
    if (chemin.endsWith('.md') && BALISE.test(contenu.toString())) {
      const fiche = reecrireFiche(contenu.toString(), relative(DOC, chemin), source)
      fautes.push(...fiche.fautes.map((f) => `${chemin} : ${f}`))
      contenu = fiche.texte
      fichiers.set(chemin, contenu)
    }
    fichiers.set(join(COPIE_DE_LA_DOC, relative(DOC, chemin)), contenu)
  }
  return fautes.length > 0 ? { fautes, fichiers: new Map() } : { fautes, fichiers }
}

const identique = (racine: string, chemin: string, contenu: Contenu) => {
  const absolu = join(racine, chemin)
  return existsSync(absolu) && Buffer.from(contenu).equals(readFileSync(absolu))
}

/** Les écarts entre une production et le disque : fichiers à écrire, et fichiers en trop. */
export function ecarts(racine: string, production: Production) {
  const aEcrire = [...production.fichiers].filter(([c, v]) => !identique(racine, c, v))
  const enTrop = DOSSIERS_PRODUITS.flatMap((d) => fichiersDe(racine, d)).filter(
    (c) => !production.fichiers.has(c),
  )
  return { aEcrire: aEcrire.map(([c]) => c), enTrop }
}

/** `pnpm design:tokens` : contrôle, puis écrit ce qui a changé et retire ce qui n'est plus produit. */
export async function designTokens(
  racine: string,
): Promise<{ fautes: string[]; ecrits: string[] }> {
  const production = await produire(racine)
  if (production.fautes.length > 0) return { fautes: production.fautes, ecrits: [] }
  const { aEcrire, enTrop } = ecarts(racine, production)
  for (const chemin of aEcrire) {
    mkdirSync(dirname(join(racine, chemin)), { recursive: true })
    writeFileSync(join(racine, chemin), production.fichiers.get(chemin) as Contenu)
  }
  for (const chemin of enTrop) rmSync(join(racine, chemin))
  return { fautes: [], ecrits: [...aEcrire, ...enTrop] }
}
