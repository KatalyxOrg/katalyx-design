// Les tableaux de valeurs des Fiches de `docs/design-system/`, entre les balises
// `<!-- jetons:debut <famille> -->` et `<!-- jetons:fin -->`, réécrits depuis la source (ADR 0009).
// Seules les colonnes de valeurs (Valeur, Clair, Sombre) sont réécrites ; les colonnes rédigées
// restent telles qu'écrites. Un jeton absent de la source est une faute, et rien n'est écrit.
// Un tableau de paires de contraste porte en plus une colonne Sur (le fond, ou une pile de jetons
// séparés par « + ») et une colonne Seuil rédigées : la chaîne calcule Ratio (et Ratio sombre pour
// Produit), tronqué au centième, et Tient (« oui » si chaque ratio atteint le seuil).
// La Déclinaison se lit dans le chemin de la Fiche : `editorial/`, `produit/`, sinon le Socle, qui
// ne nomme que des primitifs. Copié de la chaîne de Kather puis adapté.
import { contraste } from './contraste.ts'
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
    case 'fontWeight':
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

const codes = (texte: string) => [...texte.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '')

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

/** Un ratio de contraste comme l'écrit la doc : tronqué au centième, jamais arrondi vers le haut. */
const ratioEcrit = (r: number) => `${(Math.floor(r * 100) / 100).toFixed(2).replace('.', ',')}:1`

/** Un seuil rédigé (`4,5:1`, `3:1`), ou `undefined` s'il est illisible. */
function seuilLu(cellule: string): number | undefined {
  const m = /^(\d+(?:,\d+)?)\s*:\s*1$/.exec(cellule.trim())
  return m ? Number((m[1] ?? '').replace(',', '.')) : undefined
}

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
  // Une Fiche du Socle ne nomme que des primitifs, communs à toutes les permutations.
  const connu = (nom: string) => clair.has(nom) && (declinaison !== undefined || estPrimitif(nom))
  const inconnu = (nom: string) => `${famille} : \`${nom}\` n’est pas un jeton de la source`

  /** Les ratios d'une ligne de paire, par colonne, ou `undefined` si la ligne n'en est pas une. */
  function ratios(j: Jeton, c: string[]): Map<string, number> | undefined {
    const i = entete?.indexOf('Sur') ?? -1
    if (i < 0) return undefined
    const fonds = codes(c[i] ?? '')
    const absents = fonds.filter((f) => !connu(f))
    if (fonds.length === 0 || absents.length > 0) {
      fautes.push(...(fonds.length === 0 ? [inconnu(c[i] ?? '')] : absents.map(inconnu)))
      return undefined
    }
    const css = (jetons: Map<string, Jeton>, nom: string) =>
      valeurCss(jetons.get(nom) as Jeton) ?? ''
    const calcul = (jetons: Map<string, Jeton>) =>
      contraste(
        css(jetons, j.nom),
        fonds.map((f) => css(jetons, f)),
      )
    const resultat = new Map([['Ratio', calcul(clair)]])
    if (sombre) resultat.set('Ratio sombre', calcul(sombre))
    return resultat
  }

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
    if (!j || !connu(nom)) {
      fautes.push(inconnu(nom))
      return ligne
    }
    const paire = ratios(j, c)
    const iSeuil = entete.indexOf('Seuil')
    const seuil = iSeuil < 0 ? undefined : seuilLu(c[iSeuil] ?? '')
    if (paire && iSeuil >= 0 && seuil === undefined)
      fautes.push(`${famille} : seuil « ${c[iSeuil]} » illisible (forme : 4,5:1)`)
    const nouvelles = c.map((cellule, i) => {
      const titre = entete?.[i] ?? ''
      if (i === 0) return cellule
      if (paire?.has(titre)) return ratioEcrit(paire.get(titre) as number)
      if (titre === 'Tient' && paire && seuil !== undefined)
        return [...paire.values()].every((r) => r >= seuil) ? 'oui' : 'non'
      const colonne = COLONNES.find(([t]) => t.test(titre))?.[1]
      return colonne?.(j, sombre?.get(j.nom)) || cellule
    })
    return ligneDe(nouvelles)
  })
  return { texte: lignes.join('\n'), fautes }
}
