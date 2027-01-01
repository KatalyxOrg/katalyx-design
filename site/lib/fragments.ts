// Les fragments Éditoriaux (spec #117, récits 45 à 47) : le pendant des scènes Produit pour les
// Composants et Modèles Éditoriaux, qui n'ont pas de Composants React (ADR 0016). Un fichier par
// Fiche, `site/fragments/<fiche>.html`, fait de fragments de balisage `k-`, chacun ouvert par un
// commentaire qui le nomme comme une scène :
//
//   <!-- fragment attention : La variante « attention » -->
//   <aside class="k-encadre k-encadre--attention">…</aside>
//
// Le nom (kebab-case) est celui de la balise d'exemple (`encadre:attention`), le texte après les
// deux-points le titre de l'exemple. Le balisage affiché sous l'exemple est exactement celui du
// fragment, et le cadre Éditorial (`site/cadres/editorial.ts`) le rend avec la feuille de
// `katalyx-doc`. Un fragment peut restreindre ses rendus entre crochets, quand il ne vaut que pour
// une partie de ceux de sa Fiche : `<!-- fragment diapo [diapo] : Le pied d'une diapositive -->`. Il
// y dit aussi la densité de sa présentation : `[diapo, densité lecture]` (ADR 0019).
//
// Sur le web, Éditorial n'a ni feuille `k-` ni Composant livré (ADR 0017) : un fragment `[web]` est
// écrit comme un site l'écrirait, en classes du pont `tailwind-editorial.css` (#149).

/** Les rendus qu'un exemple Éditorial montre. */
export const RENDUS = ['écran', 'A4', 'diapo', 'web'] as const
export type Rendu = (typeof RENDUS)[number]

/** Le fichier des fragments d'une Fiche, depuis la racine du dépôt. */
export const fichierDeFragments = (fiche: string) => `site/fragments/${fiche}.html`

/**
 * Les illustrations : une page de ce site qu'une Fiche Éditoriale cite à côté de ses fragments.
 * L'Accueil emploie l'Ouverture de page, dans sa variante sobre.
 */
export const ILLUSTRATIONS: Record<string, string[]> = { 'ouverture-de-page': ['accueil'] }

export interface FragmentLu {
  nom: string
  titre: string
  /** Les rendus du fragment, s'il restreint ceux de sa Fiche. */
  rendus?: Rendu[]
  /** Vrai si sa présentation est en densité « lecture ». */
  lecture?: true
  /** Le balisage, tel qu'écrit dans le fichier, sans sa marge. */
  code: string
}

const OUVERTURE =
  /^<!--\s*fragment\s+([a-z0-9]+(?:-[a-z0-9]+)*)\s*(?:\[([^\]]*)\])?\s*:\s*([\s\S]*?)\s*-->$/gm

/** Les fragments d'un fichier, dans leur ordre. */
export function lireFragments(source: string): FragmentLu[] {
  const ouvertures = [...source.matchAll(OUVERTURE)]
  return ouvertures.map((m, i) => {
    const debut = (m.index ?? 0) + m[0].length
    const fin = ouvertures[i + 1]?.index ?? source.length
    const rendus = m[2]
      ?.split(/[\s,]+/)
      .filter((r): r is Rendu => (RENDUS as readonly string[]).includes(r))
    return {
      nom: m[1] ?? '',
      titre: (m[3] ?? '').replace(/\s+/g, ' '),
      ...(rendus?.length ? { rendus } : {}),
      ...(/densité lecture/.test(m[2] ?? '') ? { lecture: true as const } : {}),
      code: source.slice(debut, fin).replace(/^\n+|\s+$/g, ''),
    }
  })
}

/**
 * Les rendus montrés d'un exemple : ceux du fragment, ou ceux de sa Fiche, hors web. Le balisage
 * `k-` n'y vaut pas : un exemple web est un fragment à part, qui le demande.
 */
export function rendusDe(fiche: string[], fragment?: Rendu[]): Rendu[] {
  const declares = RENDUS.filter(
    (r) => r !== 'web' && fiche.some((f) => f.toLowerCase() === r.toLowerCase()),
  )
  return fragment ? RENDUS.filter((r) => fragment.includes(r)) : declares
}

/** Ce qu'il faut d'une page pour trouver les Formes qui l'emploient. */
interface Element {
  sorte: string
  slug: string
  /** Les classes `k-` d'un Composant. */
  identifiants: string[]
}

export interface FormeLue {
  /** Le dossier de la Forme dans `skills/katalyx-doc/formes/`. */
  id: string
  nom: string
  /** Son document d'exemple. */
  html: string
}

const echapper = (texte: string) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Les Formes dont le document d'exemple emploie l'élément (récit 48) : un Composant par sa classe
 * `k-` posée sur un élément, un Modèle par le `data-k-modele` d'une de ses pages.
 */
export function formesQuiEmploient(element: Element, formes: FormeLue[]): string[] {
  const motifs =
    element.sorte === 'modele'
      ? [new RegExp(`data-k-modele="${echapper(element.slug)}"`)]
      : element.identifiants.map(
          (id) => new RegExp(`class="(?:[^"]*\\s)?${echapper(id)}(?:\\s[^"]*)?"`),
        )
  if (motifs.length === 0) return []
  return formes.filter((f) => motifs.some((m) => m.test(f.html))).map((f) => f.id)
}

/** Les blocs `@media` d'une feuille, à leur premier niveau, avec leur condition et leurs bornes. */
function medias(css: string): { debut: number; fin: number; condition: string; corps: string }[] {
  const blocs = []
  const motif = /@media\s+([^{]+)\{/g
  for (let m = motif.exec(css); m; m = motif.exec(css)) {
    let profondeur = 1
    let i = m.index + m[0].length
    while (i < css.length && profondeur > 0) {
      if (css[i] === '{') profondeur++
      else if (css[i] === '}') profondeur--
      i++
    }
    blocs.push({
      debut: m.index,
      fin: i,
      condition: (m[1] ?? '').trim(),
      corps: css.slice(m.index + m[0].length, i - 1),
    })
    motif.lastIndex = i
  }
  return blocs
}

/**
 * La feuille de `katalyx-doc` lue comme dans le rendu demandé, pour un cadre affiché à l'écran.
 * L'écran la garde telle quelle. L'A4 applique ce qui vaut à l'impression et retire ce qui vaut à
 * l'écran ; la diapositive retire l'impression. Ni l'une ni l'autre ne gardent un seuil de largeur :
 * leur page a une taille fixe, quelle que soit la largeur du cadre. Le web a sa propre feuille.
 */
export function feuilleDuRendu(css: string, rendu: Exclude<Rendu, 'web'>): string {
  if (rendu === 'écran') return css
  let resultat = ''
  let curseur = 0
  for (const bloc of medias(css)) {
    resultat += css.slice(curseur, bloc.debut)
    curseur = bloc.fin
    const impression = /^print\b/.test(bloc.condition)
    const largeur = /width/.test(bloc.condition)
    if (rendu === 'A4' && impression) resultat += bloc.corps.replace(/^\n|\n$/g, '')
    else if (rendu === 'diapo' && !impression && !largeur)
      resultat += css.slice(bloc.debut, bloc.fin)
  }
  return resultat + css.slice(curseur)
}
