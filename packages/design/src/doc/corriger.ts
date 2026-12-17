// `katalyx-doc --corriger` (#39) : les espaces insécables que la vérification 11 exige, posées dans
// la source. Seules les fautes d'espace se corrigent sans jugement ; un guillemet droit ou un point
// médian se réécrit à la main.
//
// La source est lue par parse5, qui suit les règles de HTML comme Chrome et donne la place de chaque
// texte : on ne remplace que des espaces à ces places, le reste du fichier garde ses octets. Un
// texte dont la source ne redonne pas exactement le contenu affiché (CDATA, balisage réordonné par
// le parseur) sert de contexte, mais n'est jamais touché : la vérification 11 le signale.
//
// Comme la vérification 11 : seul le texte français compte, hors code et hors scripts.
import { type DefaultTreeAdapterTypes, parse, parseFragment } from 'parse5'

type Noeud = DefaultTreeAdapterTypes.Node
type Element = DefaultTreeAdapterTypes.Element

const INSECABLE = '\u00a0'
const EST_INSECABLE = /[\u00a0\u202f]/
const ORDINAIRE = /[ \t\r\n]/
const PONCTUATION = /[;:!?]/
/** Ce qui sépare deux blocs dans la suite des caractères : ni espace, ni chiffre, ni ponctuation. */
const COUPURE = '\u0000'
/** La frontière d'un élément en ligne, dans la suite lue pour les durées seulement. */
const FRONTIERE = '\u0001'

/** Leur contenu n'est pas du texte du document. */
const HORS_TEXTE = new Set(['script', 'style', 'noscript', 'template'])
/** Leur contenu n'est pas du français. */
const CODE = new Set(['code', 'pre', 'kbd', 'samp'])
/** Une balise en ligne ne coupe pas un nombre : `<strong>1 800</strong> €`. Toute autre le coupe. */
const EN_LIGNE = new Set(
  'a abbr b bdi bdo cite code data del dfn em i ins kbd label mark q s samp small span strong sub sup textPath time tspan u var wbr'.split(
    ' ',
  ),
)

/** Un caractère affiché, et sa place dans la source s'il peut y être corrigé. */
interface Caractere {
  c: string
  francais: boolean
  place?: { debut: number; fin: number }
}

const decoder = (entite: string) => {
  const noeud = parseFragment(entite).childNodes[0]
  return noeud && 'value' in noeud ? noeud.value : entite
}

/** Les caractères d'un texte, chacun avec sa place ; sans place si la source ne le redonne pas. */
function caracteresDe(valeur: string, html: string, debut: number, fin: number): Caractere[] {
  const lus: Caractere[] = []
  for (const m of html.slice(debut, fin).matchAll(/&#?\w+;?|\r\n|[\s\S]/g)) {
    const place = { debut: debut + m.index, fin: debut + m.index + m[0].length }
    const decode = m[0].length > 1 && m[0].startsWith('&') ? decoder(m[0]) : m[0]
    if (decode === m[0] && m[0].startsWith('&')) {
      // Une esperluette sans entité : des caractères ordinaires.
      for (let i = 0; i < m[0].length; i++)
        lus.push({
          c: m[0][i] as string,
          francais: true,
          place: { debut: place.debut + i, fin: place.debut + i + 1 },
        })
    } else if (decode.length === 1 || m[0] === '\r\n') {
      lus.push({ c: m[0] === '\r\n' ? '\n' : decode, francais: true, place })
    } else for (const c of decode.split('')) lus.push({ c, francais: true })
  }
  const rendu = lus.map((l) => (l.c === '\r' ? '\n' : l.c)).join('')
  return rendu === valeur ? lus : valeur.split('').map((c) => ({ c, francais: true }))
}

/** Les caractères affichés, et les places où un élément en ligne s'ouvre ou se ferme. */
function lire(html: string): { suite: Caractere[]; frontieres: Set<number> } {
  const suite: Caractere[] = []
  const frontieres = new Set<number>()
  const coupe = () => suite.push({ c: COUPURE, francais: false })
  const parcourir = (noeud: Noeud, francais: boolean, code: boolean) => {
    if (noeud.nodeName === '#text' && 'value' in noeud) {
      const place = noeud.sourceCodeLocation
      const lus = place
        ? caracteresDe(noeud.value, html, place.startOffset, place.endOffset)
        : noeud.value.split('').map((c) => ({ c, francais }))
      for (const l of lus) suite.push({ ...l, francais: francais && !code })
      return
    }
    if (!('childNodes' in noeud)) return
    const element = 'tagName' in noeud ? (noeud as Element) : undefined
    if (element && HORS_TEXTE.has(element.tagName)) return
    const lang = element?.attrs.find((a) => a.name === 'lang' && !a.prefix)?.value
    const enFrancais = lang === undefined ? francais : /^fr\b/i.test(lang)
    const bloc = element && !EN_LIGNE.has(element.tagName)
    if (bloc) coupe()
    else if (element) frontieres.add(suite.length)
    for (const enfant of noeud.childNodes)
      parcourir(enfant, enFrancais, code || (element !== undefined && CODE.has(element.tagName)))
    if (bloc) coupe()
    else if (element) frontieres.add(suite.length)
  }
  parcourir(parse(html, { sourceCodeLocationInfo: true }), false, false)
  return { suite, frontieres }
}

export interface Correction {
  html: string
  /** Le nombre d'espaces insécables posées. */
  nombre: number
}

/** Pose les espaces insécables manquantes ; `html` est rendu tel quel s'il n'y en a aucune. */
export function corrigerLesEspaces(html: string): Correction {
  const { suite: texte, frontieres } = lire(html)
  const retouches: { debut: number; fin: number; par: string }[] = []
  let nombre = 0
  const c = (i: number) => texte[i]?.c ?? COUPURE

  /** Remplace par une seule espace insécable les espaces ordinaires de `debut` à `fin` (exclue). */
  const poser = (debut: number, fin: number) => {
    const espaces = texte.slice(debut, fin)
    if (espaces.some((e) => e.place === undefined)) return
    espaces.forEach((e, i) => {
      if (e.place) retouches.push({ ...e.place, par: i === 0 ? INSECABLE : '' })
      e.c = INSECABLE
    })
    nombre++
  }
  const inserer = (position: number | undefined) => {
    if (position === undefined) return
    retouches.push({ debut: position, fin: position, par: INSECABLE })
    nombre++
  }
  const estEspace = (i: number) => texte[i]?.francais === true && ORDINAIRE.test(c(i))

  for (let i = 0; i < texte.length; i++) {
    if (!texte[i]?.francais) continue
    const signe = c(i)
    if (PONCTUATION.test(signe) || signe === '»') {
      let debut = i
      while (estEspace(debut - 1)) debut--
      const avant = c(debut - 1)
      // Rien avant dans le bloc : il n'y a pas de mot à retenir.
      if (avant === COUPURE) continue
      if (debut < i) {
        poser(debut, i)
        continue
      }
      if (EST_INSECABLE.test(avant)) continue
      if (signe !== '»') {
        if (PONCTUATION.test(avant)) continue
        if (signe === ':' && /\d/.test(avant) && /\d/.test(c(i + 1))) continue
        if (dansUneUrl(texte, i)) continue
      }
      inserer(texte[i]?.place?.debut)
    } else if (signe === '«') {
      let fin = i + 1
      while (estEspace(fin)) fin++
      if (c(fin) === COUPURE) continue
      if (fin > i + 1) poser(i + 1, fin)
      else if (!EST_INSECABLE.test(c(fin))) inserer(texte[i]?.place?.fin)
    }
  }

  // Les nombres : entre les milliers, et avant l'unité. Mêmes motifs que la vérification 11.
  const poserDansLaPlage = (debut: number, fin: number) => {
    for (let i = debut; i < fin; i++) {
      let bout = i
      while (bout < fin && ORDINAIRE.test(c(bout))) bout++
      if (bout > i) poser(i, bout)
    }
  }
  for (const motif of [MILLIERS, UNITE]) {
    const suite = texte.map((t) => (t.francais ? t.c : COUPURE)).join('')
    for (const m of suite.matchAll(new RegExp(motif, 'gu')))
      poserDansLaPlage(m.index, m.index + m[0].length)
  }
  // Les durées : la frontière d'un élément en ligne finit un mot (`<span>9 h 00</span><span>Accueil`),
  // car la feuille peut afficher l'élément en bloc. Elle est lue comme une espace insécable, sauf
  // devant une minuscule, qui continue le mot (`2 se<em>maines</em>`, `2 <em>h</em>ôtels`).
  const places: number[] = []
  let avecFrontieres = ''
  texte.forEach((t, i) => {
    if (frontieres.has(i) && !/\p{Ll}/u.test(t.c)) {
      avecFrontieres += FRONTIERE
      places.push(-1)
    }
    avecFrontieres += t.francais ? t.c : COUPURE
    places.push(i)
  })
  for (const m of avecFrontieres.matchAll(new RegExp(DUREE, 'gu'))) {
    const indicesDeLaDuree = places.slice(m.index, m.index + m[0].length).filter((p) => p >= 0)
    if (indicesDeLaDuree.length > 0)
      poserDansLaPlage(
        indicesDeLaDuree[0] as number,
        (indicesDeLaDuree[indicesDeLaDuree.length - 1] as number) + 1,
      )
  }

  // Les jalons : « J + 30 » s'écrit « J+30 », sans aucune espace (#87).
  const suite = texte.map((t) => (t.francais ? t.c : COUPURE)).join('')
  for (const m of suite.matchAll(new RegExp(JALON, 'gu'))) {
    const espaces = texte.slice(m.index, m.index + m[0].length).filter((t) => /\s/.test(t.c))
    if (espaces.length === 0 || espaces.some((e) => e.place === undefined)) continue
    for (const e of espaces) if (e.place) retouches.push({ ...e.place, par: '' })
    nombre++
  }

  let corrige = html
  for (const { debut, fin, par } of retouches.sort((a, b) => b.debut - a.debut || b.fin - a.fin))
    corrige = corrige.slice(0, debut) + par + corrige.slice(fin)
  return { html: corrige, nombre }
}

/** « 1 800 » : un à trois chiffres, puis des groupes de trois, dont une espace est ordinaire. */
export const MILLIERS =
  '(?<![\\p{L}\\d.,])\\d{1,3}(?:[ \\t\\r\\n\\u00a0\\u202f]+\\d{3})+(?![\\p{L}\\d])'
/** « 40 % », « 300 k€ » : une espace ordinaire entre un nombre et un symbole. */
export const UNITE = '\\d+[ \\t\\r\\n]+(?:[€$£%‰]|[kM]€|Md€|°C)'

/**
 * « 4 h 30 », « 2 jours », « 90 j » : un nombre et une unité de temps, en lettres ou en symbole, dont
 * une espace est ordinaire (#87). Les minutes d'une heure (« 4 h 30 ») sont prises avec elle.
 */
export const DUREE =
  '(?<![\\p{L}\\d.,])\\d+(?:,\\d+)?[ \\t\\r\\n\\u00a0\\u202f\\u0001]+(?:h[ \\t\\r\\n\\u00a0\\u202f\\u0001]+\\d{2}(?!\\d)|(?:h|min|s|j|jours?|semaines?|mois|ans?|heures?|minutes?|secondes?)(?![\\p{L}\\d-]))'
/** « J + 30 », « J - 7 » : un jalon écrit avec des espaces ; il s'écrit « J+30 ». */
export const JALON =
  '(?<![\\p{L}\\d])J[\\s\\u00a0\\u202f]*[+\\-−][\\s\\u00a0\\u202f]*\\d+(?![\\p{L}\\d])'

function dansUneUrl(texte: Caractere[], i: number): boolean {
  const borne = (c: string | undefined) => c === undefined || c === COUPURE || /\s/.test(c)
  let debut = i
  let fin = i
  while (!borne(texte[debut - 1]?.c)) debut--
  while (!borne(texte[fin]?.c)) fin++
  const mot = texte
    .slice(debut, fin)
    .map((t) => t.c)
    .join('')
  return /:\/\/|^www\./i.test(mot)
}
