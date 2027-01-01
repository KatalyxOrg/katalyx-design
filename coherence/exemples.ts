// Les balises d'exemple des Fiches (spec #117, récits 57 à 59) : une Fiche appelle un exemple par
// `<!-- exemple <composant>:<scène> -->`, dans la rubrique qu'il illustre. Un commentaire HTML :
// GitHub ne le montre pas, et l'Agent le lit comme les balises de jetons, sans rien y apprendre. Le
// module de lecture du site (`site/lib/fiche.ts`) en fait un bloc d'exemple.
//
// Le contrôle `exemples` : une Fiche Prête de Composant ou de Modèle porte au moins une balise
// (récit 58) ; chaque balise est bien formée et cite une scène qui existe (récit 59). Les scènes de
// Produit vivent dans les Planches (`planches/scenes.ts`), celles d'Éditorial sont les fragments
// de balisage `k-` du site (`site/lib/fragments.ts`), ou une illustration nommée.

import { fichiersDeScenes, lireScenes } from '../planches/scenes.ts'
import { fichierDeFragments, ILLUSTRATIONS, lireFragments } from '../site/lib/fragments.ts'
import { type Declinaison, type Doc, fiches, frontMatter, texte } from './doc.ts'

const NOM = '[a-z0-9]+(?:-[a-z0-9]+)*'

/** Une balise bien formée : un composant et une scène, en kebab-case. */
const BALISE = new RegExp(String.raw`^<!--\s*exemple\s+(${NOM}):(${NOM})\s*-->$`)

/** Tout commentaire qui se veut une balise d'exemple, bien formé ou non. */
const COMMENTAIRE = /<!--\s*exemple\b[\s\S]*?-->/g

export interface Balise {
  composant: string
  scene: string
}

/** La balise d'un commentaire HTML, s'il en est une bien formée. */
export function lireBalise(commentaire: string): Balise | undefined {
  const m = BALISE.exec(commentaire.trim())
  return m ? { composant: m[1] ?? '', scene: m[2] ?? '' } : undefined
}

export const FORME_DE_BALISE = '<!-- exemple <composant>:<scène> -->'

/**
 * Le résolveur des scènes d'une Déclinaison : pour un composant, les noms de ses scènes, ou les
 * fichiers où on les a cherchées en vain. `lire` lit un fichier depuis la racine du dépôt.
 */
type Resolveur = (
  composant: string,
  lire: (chemin: string) => string | undefined,
) => { noms: string[] } | { cherches: string[] }

/** Les scènes d'un premier fichier qui existe, lues par `lireNoms`. */
const dansLesFichiers =
  (fichiers: (composant: string) => string[], lireNoms: (source: string) => string[]): Resolveur =>
  (composant, lire) => {
    const cherches = fichiers(composant)
    const source = cherches.map(lire).find((s) => s !== undefined)
    return source === undefined ? { cherches } : { noms: lireNoms(source) }
  }

const fragments = dansLesFichiers(
  (composant) => [fichierDeFragments(composant)],
  (source) => lireFragments(source).map((f) => f.nom),
)

/** Où chaque Déclinaison range ses scènes. */
const SCENES: Partial<Record<Declinaison, Resolveur>> = {
  produit: dansLesFichiers(fichiersDeScenes, (source) => lireScenes(source).map((s) => s.nom)),
  editorial: (composant, lire) => {
    const illustrations = ILLUSTRATIONS[composant]
    const lus = fragments(composant, lire)
    if (!illustrations) return lus
    return { noms: [...illustrations, ...('noms' in lus ? lus.noms : [])] }
  },
}

/** Les commentaires `<!-- exemple … -->` d'une Fiche, hors blocs de code, avec leur ligne. */
function commentaires(md: string): { brut: string; ligne: number }[] {
  let cloture: string | undefined
  const sansCode = md
    .split('\n')
    .map((ligne) => {
      const ouverture = /^\s*(```|~~~)/.exec(ligne)?.[1]
      if (cloture) {
        if (ouverture === cloture) cloture = undefined
        return ''
      }
      if (ouverture) cloture = ouverture
      return ouverture ? '' : ligne
    })
    .join('\n')
  return [...sansCode.matchAll(COMMENTAIRE)].map((m) => ({
    brut: m[0],
    ligne: sansCode.slice(0, m.index).split('\n').length,
  }))
}

export function verifierExemples(doc: Doc): string[] {
  const fautes: string[] = []
  for (const fiche of fiches(doc)) {
    const ou = fiche.partie === 'socle' ? undefined : SCENES[fiche.partie]
    if (!ou || fiche.type === 'fondation') continue
    const trouvees = commentaires(fiche.contenu)
    const statut = texte(frontMatter(fiche.contenu)?.champs ?? {}, 'statut')
    if (statut === 'Prête' && trouvees.length === 0)
      fautes.push(`${fiche.chemin} : Fiche Prête sans balise d’exemple (${FORME_DE_BALISE})`)
    for (const { brut, ligne } of trouvees) {
      const ici = `${fiche.chemin}:${ligne}`
      const balise = lireBalise(brut)
      if (!balise) {
        fautes.push(
          `${ici} : balise d’exemple mal formée, attendu ${FORME_DE_BALISE} en minuscules : ${brut}`,
        )
        continue
      }
      const trouve = ou(balise.composant, (chemin) => doc.lire(chemin))
      if ('cherches' in trouve) {
        fautes.push(
          `${ici} : aucune scène pour « ${balise.composant} » : ni ${trouve.cherches.join(' ni ')}`,
        )
        continue
      }
      const { noms } = trouve
      if (!noms.includes(balise.scene))
        fautes.push(
          `${ici} : la scène « ${balise.scene} » n’existe pas pour « ${balise.composant} » (scènes : ${noms.join(', ')})`,
        )
    }
  }
  return fautes
}
