// Les visuels des Fondations (#121, récits 27 à 34) : ce que le site tire des tableaux de jetons
// d'une Fiche, et de la source DTCG pour les tailles par rendu, afin de montrer les valeurs au lieu de
// les lister. Aucune valeur n'est écrite dans le site : un visuel lit la Fiche que `pnpm design:tokens`
// a régénérée depuis la source, ou la source elle-même.
//
// Où se pose un visuel : à la place du tableau de jetons qu'il illustre, que le module de lecture
// donne avec sa famille (`<!-- jetons:debut <famille> -->`). `visuelDe` dit lequel ; une famille sans
// visuel garde son tableau. Le rendu est dans `site/app/composants/fondations/`.
import { contraste } from '../../chaine/contraste.ts'
import type { PageDeFiche, Tableau } from './fiche.ts'

export type Visuel =
  | 'nuancier'
  | 'paires'
  | 'polices'
  | 'echelle'
  | 'graisses'
  | 'reglette'
  | 'rayons'
  | 'elevation'
  | 'mouvement'
  | 'logo'
  | 'icones'

const VISUELS: Record<string, Visuel> = {
  'couleur-neutres': 'nuancier',
  'couleur-orange': 'nuancier',
  'couleur-pierre': 'nuancier',
  'couleur-etats': 'nuancier',
  'couleur-selection': 'nuancier',
  contraste: 'paires',
  'contraste-focus': 'paires',
  police: 'polices',
  'taille-texte': 'echelle',
  graisse: 'graisses',
  espace: 'reglette',
  intervalle: 'reglette',
  rayon: 'rayons',
  elevation: 'elevation',
  mouvement: 'mouvement',
  logo: 'logo',
  icone: 'icones',
}

/** Le visuel d'une famille de jetons, ou rien quand le tableau suffit. */
export const visuelDe = (famille: string): Visuel | undefined => VISUELS[famille]

// --- Les lignes -----------------------------------------------------------------------------------

export interface LigneDeJeton {
  jeton: string
  valeur: string
  /** La colonne qui dit à quoi sert le jeton, quand le tableau en a une. */
  emploi?: string
}

/**
 * Les lignes d'un tableau de jetons, chaque colonne trouvée par son en-tête : une Fiche peut ajouter
 * ou déplacer une colonne sans qu'un visuel prenne une valeur pour une autre.
 */
export function lignesDe(tableau: Tableau, emploi = 'Emploi'): LigneDeJeton[] {
  const colonne = (nom: string) => tableau.entetes.indexOf(nom)
  const [j, v, e] = [colonne('Jeton'), colonne('Valeur'), colonne(emploi)]
  return tableau.brut.map((ligne) => ({
    jeton: ligne[j] ?? '',
    valeur: ligne[v] ?? '',
    ...(e < 0 ? {} : { emploi: ligne[e] ?? '' }),
  }))
}

// --- Les mesures ----------------------------------------------------------------------------------

/** Un nombre de la Fiche, écrit à la française (`4,5`) ou à l'anglaise (`1.15`). */
const nombre = (texte: string) => Number(texte.replace(',', '.'))

/** Une dimension ou une durée telle que la Fiche l'écrit (`24 px`, `180 ms`), en nombre. */
export function mesure(valeur: string): number {
  const m = /^(-?[\d.,]+)\s*(px|ms)$/.exec(valeur.trim())
  if (!m) throw new Error(`mesure illisible : « ${valeur} »`)
  return nombre(m[1] ?? '')
}

/** Les quatre nombres d'une courbe `cubic-bezier(…)`. */
export function courbe(valeur: string): [number, number, number, number] {
  const m = /^cubic-bezier\(([^)]*)\)$/.exec(valeur.trim())
  const n = m?.[1]?.split(',').map((x) => Number(x.trim())) ?? []
  if (n.length !== 4 || n.some(Number.isNaN)) throw new Error(`courbe illisible : « ${valeur} »`)
  return n as [number, number, number, number]
}

// --- Les couleurs ---------------------------------------------------------------------------------

/** Les valeurs des nuanciers des Fiches données, par jeton (`couleur.neutre.950` → `#161110`). */
export function couleursDe(pages: PageDeFiche[]): Record<string, string> {
  const couleurs: Record<string, string> = {}
  for (const page of pages)
    for (const r of page.rubriques)
      for (const b of r.blocs)
        if (b.type === 'jetons' && visuelDe(b.famille) === 'nuancier')
          for (const [jeton = '', valeur = ''] of b.tableau.brut) couleurs[jeton] = valeur
  return couleurs
}

export interface Paire {
  texte: string
  fond: string
  /** Le seuil de la paire : 4,5 pour un texte, 3 pour un élément non textuel. */
  seuil: number
  ratio: number
  tient: boolean
  emploi: string
}

const ratioLu = (texte: string) => nombre(texte.replace(/:1$/, ''))

/** Les paires d'un tableau de contraste (colonnes Jeton, Sur, Seuil, Ratio, Tient, Emploi). */
export function pairesDe(tableau: Tableau): Paire[] {
  return tableau.brut.map(
    ([texte = '', fond = '', seuil = '', ratio = '', tient = '', emploi = '']) => ({
      texte,
      fond,
      seuil: ratioLu(seuil),
      ratio: ratioLu(ratio),
      tient: tient === 'oui',
      emploi,
    }),
  )
}

/** Les seuils WCAG 2 que la Fiche Couleur nomme : un texte, un élément non textuel. */
const SEUIL_TEXTE = 4.5
const SEUIL_NON_TEXTUEL = 3

export interface Verification {
  ratio: number
  atteint: 'texte' | 'non-textuel' | 'aucun'
  /** La paire déclarée par une Fiche, s'il y en a une : seule une paire déclarée se pose. */
  declaree?: Paire
}

/** Le vérificateur de contraste (récit 29) : le ratio de deux jetons, et s'ils forment une paire déclarée. */
export function verifierPaire(
  texte: string,
  fond: string,
  couleurs: Record<string, string>,
  paires: Paire[],
): Verification {
  const ratio = contraste(couleurs[texte] ?? '', couleurs[fond] ?? '')
  const declaree = paires.find((p) => p.texte === texte && p.fond === fond)
  return {
    ratio,
    atteint: ratio >= SEUIL_TEXTE ? 'texte' : ratio >= SEUIL_NON_TEXTUEL ? 'non-textuel' : 'aucun',
    ...(declaree ? { declaree } : {}),
  }
}

// --- Les tailles de texte par rendu ---------------------------------------------------------------

/** `diapo-lecture` : la diapositive en densité « lecture » (ADR 0019). */
export type Rendu = 'produit' | 'a4' | 'diapo' | 'diapo-lecture' | 'ecran' | 'web'

export interface RoleDeTaille {
  /** Le rôle sans son rendu : `titre-1`, `texte`, `corps`… */
  role: string
  rendu: Rendu
  /** Le cran de `dimension.taille-texte-N`, au plus large pour un rôle fluide. */
  cran: number
  /** Le cran au plus étroit d'un rôle fluide du web. */
  depuis?: number
  /** La variable CSS d'un rôle du web, que la feuille du site porte : le rendu fluide réel. */
  variable?: string
}

const CRAN = /^\{dimension\.taille-texte-(\d+)\}$/
const CRAN_FLUIDE = /^dimension\.taille-texte-(\d+)$/
const RENDUS_EDITORIAUX = ['a4', 'diapo', 'diapo-lecture', 'ecran', 'web'] as const

/**
 * Les rôles de taille de texte des deux Déclinaisons, tels que la source les écrit : chacun est un
 * alias d'un cran de l'échelle du Socle (`taille-titre-1-a4` → `{dimension.taille-texte-11}`).
 */
export function rolesDeTaille(source: { editorial: unknown; produit: unknown }): RoleDeTaille[] {
  const lire = (fichier: unknown, declinaison: 'editorial' | 'produit') =>
    Object.entries((fichier ?? {}) as Record<string, Record<string, unknown>>).flatMap(
      ([nom, jeton]): RoleDeTaille[] => {
        const cran = CRAN.exec(String(jeton.$value ?? ''))
        if (!nom.startsWith('taille-') || !cran) return []
        const sansPrefixe = nom.slice('taille-'.length)
        let role = sansPrefixe
        let rendu: Rendu = 'produit'
        if (declinaison === 'editorial') {
          const r = RENDUS_EDITORIAUX.find((r) => sansPrefixe.endsWith(`-${r}`))
          if (!r) return []
          role = sansPrefixe.slice(0, -r.length - 1)
          rendu = r
        }
        const extension = (jeton.$extensions as Record<string, { fluide?: string }> | undefined)?.[
          'fr.katalyx.design'
        ]
        const depuis = CRAN_FLUIDE.exec(extension?.fluide ?? '')
        return [
          {
            role,
            rendu,
            cran: Number(cran[1]),
            ...(depuis ? { depuis: Number(depuis[1]) } : {}),
            ...(rendu === 'web' ? { variable: `--k-${nom}` } : {}),
          },
        ]
      },
    )
  return [...lire(source.editorial, 'editorial'), ...lire(source.produit, 'produit')]
}

// --- Le logo --------------------------------------------------------------------------------------

/** Le rapport de la zone de protection, tel que la Fiche Logo l'écrit (« 1,618 fois la hauteur du X »). */
export function zoneDeProtection(page: PageDeFiche): number {
  for (const r of page.rubriques)
    for (const b of r.blocs)
      if (b.type === 'html') {
        const m = /([\d]+,[\d]+) fois la hauteur du X/.exec(b.html)
        if (m) return nombre(m[1] ?? '')
      }
  throw new Error(`${page.chemin} : la zone de protection n’est pas écrite`)
}

/** La hauteur d'un SVG du paquet sur sa largeur, d'après ses attributs. */
export function hauteurSurLargeur(svg: string): number {
  const largeur = /<svg[^>]*\swidth="([\d.]+)"/.exec(svg)?.[1]
  const hauteur = /<svg[^>]*\sheight="([\d.]+)"/.exec(svg)?.[1]
  if (!largeur || !hauteur) throw new Error('SVG sans largeur ni hauteur')
  return Number(hauteur) / Number(largeur)
}
