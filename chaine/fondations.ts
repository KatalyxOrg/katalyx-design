// Les tableaux de valeurs des Fiches de `docs/design-system/`, entre les balises
// `<!-- jetons:debut <famille> -->` et `<!-- jetons:fin -->`, réécrits depuis la source (ADR 0009).
// Seules les colonnes de valeurs (Valeur, Clair, Sombre) sont réécrites ; les colonnes rédigées
// restent telles qu'écrites. Un jeton absent de la source est une faute, et rien n'est écrit.
// La Déclinaison se lit dans le chemin de la Fiche : `editorial/`, `produit/`, sinon le Socle, qui
// ne nomme que des primitifs. Copié de la chaîne de Kather puis adapté.
import { type Declinaison, estPrimitif, type Jeton, type Source } from './lire.ts'
import { valeurCss } from './sorties.ts'

export const BALISE = /<!--\s*jetons:debut\b/

interface Mesure {
  value: number
  unit: string
}

/** Une valeur dans le format des Fiches : les mesures en clair, le reste en code. */
function valeur(j: Jeton): string {
  switch (j.type) {
    case 'dimension':
    case 'duration': {
      const { value, unit } = j.valeur as Mesure
      return `${value} ${unit}`
    }
    case 'number':
      return String(j.valeur)
    default:
      return `\`${valeurCss(j)}\``
  }
}

type Colonne = (clair: Jeton, sombre: Jeton | undefined) => string | undefined

const COLONNES: [RegExp, Colonne][] = [
  [/^Valeur$/, (j) => valeur(j)],
  [/^Clair$/, (j) => valeur(j)],
  [/^Sombre$/, (_, s) => s && valeur(s)],
]

const cellules = (ligne: string) =>
  ligne
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim())

const ligneDe = (c: string[]) => `|${c.map((x) => (x ? ` ${x} ` : ' ')).join('|')}|`

/** La Déclinaison d'une Fiche, lue dans son chemin relatif à `docs/design-system/`. */
export const declinaisonDe = (chemin: string): Declinaison | undefined =>
  /^(editorial|produit)\//.exec(chemin)?.[1] as Declinaison | undefined

export function reecrireFiche(
  texte: string,
  chemin: string,
  source: Source,
): { texte: string; fautes: string[] } {
  const declinaison = declinaisonDe(chemin)
  const clair = source.appliquer({ declinaison: declinaison ?? 'produit', theme: 'clair' })
  const sombre =
    declinaison === 'produit' ? source.appliquer({ declinaison, theme: 'sombre' }) : undefined
  const fautes: string[] = []
  let famille: string | undefined
  let entete: string[] | undefined
  const lignes = texte.split('\n').map((ligne) => {
    const debut = /<!--\s*jetons:debut\s+(\S+)\s*-->/.exec(ligne)
    if (debut) {
      famille = debut[1]
      entete = undefined
      return ligne
    }
    if (/<!--\s*jetons:fin\s*-->/.test(ligne)) {
      famille = undefined
      return ligne
    }
    if (famille === undefined || !ligne.startsWith('|')) return ligne
    const c = cellules(ligne)
    if (entete === undefined) {
      entete = c
      return ligne
    }
    if (c.every((x) => /^:?-+:?$/.test(x))) return ligne
    const nom = (c[0] ?? '').replace(/`/g, '')
    const j = clair.get(nom)
    // Une Fiche du Socle ne nomme que des primitifs, communs à toutes les permutations.
    if (!j || (declinaison === undefined && !estPrimitif(nom))) {
      fautes.push(`${famille} : \`${nom}\` n’est pas un jeton de la source`)
      return ligne
    }
    const nouvelles = c.map((cellule, i) => {
      const colonne = COLONNES.find(([titre]) => titre.test(entete?.[i] ?? ''))?.[1]
      return (i > 0 && colonne?.(j, sombre?.get(j.nom))) || cellule
    })
    return ligneDe(nouvelles)
  })
  return { texte: lignes.join('\n'), fautes }
}
