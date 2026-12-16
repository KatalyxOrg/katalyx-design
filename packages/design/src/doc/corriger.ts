// `katalyx-doc --corriger` (#39) : les espaces insécables que la vérification 11 exige, posées dans
// la source. Seules les fautes d'espace se corrigent sans jugement ; un guillemet droit ou un point
// médian se réécrit à la main. La source n'est pas reconstruite depuis le DOM : on lit son texte
// balise par balise et on ne touche qu'aux espaces, le reste du fichier garde ses octets.
//
// Comme la vérification 11 : seul le texte français compte, hors code et hors scripts.

const INSECABLE = ' '
const EST_INSECABLE = /[  ]/
const ORDINAIRE = /[ \t\r\n]/
const PONCTUATION = /[;:!?]/

/** Le contenu de ces éléments n'est pas du texte du document, ou n'est pas du français. */
const EXCLUS = new Set(['script', 'style', 'noscript', 'template', 'code', 'pre', 'kbd', 'samp'])
/** Leur contenu se lit tel quel jusqu'à la balise fermante : un `<` n'y ouvre rien. */
const BRUTS = new Set(['script', 'style'])
const VIDES = new Set(
  'area base br col embed hr img input link meta param source track wbr'.split(' '),
)
/** Une balise en ligne ne coupe pas un nombre : `<strong>1 800</strong> €`. Toute autre le coupe. */
const EN_LIGNE = new Set(
  'a abbr b bdi bdo cite data del dfn em i ins mark q s small span strong sub sup time u var wbr'.split(
    ' ',
  ),
)

/** Un morceau de la source : un caractère de texte, une entité, ou une balise (`c` vide). */
interface Unite {
  source: string
  /** Le caractère affiché ; une entité sans rapport avec la typographie vaut une lettre. */
  c: string
  francais: boolean
}

/** Ce qui sépare deux blocs dans la suite des caractères : ni espace, ni chiffre, ni ponctuation. */
const COUPURE = '\u0000'

const ENTITES: Record<string, string> = {
  nbsp: ' ',
  laquo: '«',
  raquo: '»',
  euro: '€',
  colon: ':',
  excl: '!',
  quest: '?',
  semi: ';',
  percnt: '%',
}

function caractereDe(entite: string): string {
  const nom = entite.slice(1, -1)
  const code = /^#x([\da-f]+)$/i.exec(nom)?.[1]
  const decimal = /^#(\d+)$/.exec(nom)?.[1]
  const point = code ? Number.parseInt(code, 16) : decimal ? Number(decimal) : undefined
  if (point === undefined) return ENTITES[nom] ?? 'x'
  return point > 0 && point <= 0xffff ? String.fromCharCode(point) : 'x'
}

function decouper(html: string): Unite[] {
  const unites: Unite[] = []
  const pile: { nom: string; exclu: boolean; francais: boolean }[] = []
  const balise = (source: string, coupe: boolean) =>
    unites.push({ source, c: coupe ? COUPURE : '', francais: false })
  // Un commentaire, une déclaration, une balise et ses attributs entre guillemets, ou du texte.
  const motif =
    /<!--[\s\S]*?-->|<![^>]*>|<\/?([a-zA-Z][^\s/>]*)(?:"[^"]*"|'[^']*'|[^"'>])*>|&(?:#\d+|#[xX][\da-fA-F]+|[a-zA-Z]\w*);|[\s\S]/g
  for (let m = motif.exec(html); m; m = motif.exec(html)) {
    const source = m[0]
    const nom = m[1]?.toLowerCase()
    if (nom === undefined) {
      if (source.length > 1 && source.startsWith('<')) {
        balise(source, false)
        continue
      }
      const cadre = pile.at(-1)
      unites.push({
        source,
        c: source.length > 1 ? caractereDe(source) : source,
        francais: cadre !== undefined && cadre.francais && !cadre.exclu,
      })
      continue
    }
    balise(source, !EN_LIGNE.has(nom))
    if (source.startsWith('</')) {
      const ouverte = pile.findLastIndex((e) => e.nom === nom)
      if (ouverte >= 0) pile.length = ouverte
      continue
    }
    if (VIDES.has(nom) || source.endsWith('/>')) continue
    const parent = pile.at(-1)
    const lang = /\slang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(source)
    pile.push({
      nom,
      exclu: (parent?.exclu ?? false) || EXCLUS.has(nom),
      francais: lang
        ? /^fr\b/i.test(lang[1] ?? lang[2] ?? lang[3] ?? '')
        : (parent?.francais ?? false),
    })
    if (BRUTS.has(nom)) {
      const fin = html.slice(motif.lastIndex).search(new RegExp(`</${nom}`, 'i'))
      const brut =
        fin < 0 ? html.slice(motif.lastIndex) : html.slice(motif.lastIndex, motif.lastIndex + fin)
      balise(brut, false)
      motif.lastIndex += brut.length
    }
  }
  return unites
}

export interface Correction {
  html: string
  /** Le nombre d'espaces insécables posées. */
  nombre: number
}

/** Pose les espaces insécables manquantes ; `html` est rendu tel quel s'il n'y en a aucune. */
export function corrigerLesEspaces(html: string): Correction {
  const unites = decouper(html)
  // Les caractères affichés, sans les balises en ligne : chacun renvoie à son unité.
  const texte = unites.filter((u) => u.c !== '')
  let nombre = 0

  /** Remplace par une seule espace insécable les espaces ordinaires de `debut` à `fin` (exclue). */
  const poser = (debut: number, fin: number) => {
    for (let i = debut; i < fin; i++) {
      const u = texte[i] as Unite
      u.source = i === debut ? INSECABLE : ''
      u.c = INSECABLE
    }
    nombre++
  }
  const c = (i: number) => texte[i]?.c ?? COUPURE
  /** Le premier indice de la suite d'espaces ordinaires françaises qui finit juste avant `i`. */
  const debutDesEspaces = (i: number) => {
    let debut = i
    while (texte[debut - 1]?.francais && ORDINAIRE.test(c(debut - 1))) debut--
    return debut
  }

  for (let i = 0; i < texte.length; i++) {
    const u = texte[i] as Unite
    if (!u.francais) continue
    if (PONCTUATION.test(u.c) || u.c === '»') {
      const debut = debutDesEspaces(i)
      const avant = c(debut - 1)
      // Rien avant dans le bloc : il n'y a pas de mot à retenir.
      if (avant === COUPURE) continue
      if (debut < i) {
        poser(debut, i)
        continue
      }
      if (EST_INSECABLE.test(avant)) continue
      if (u.c !== '»') {
        if (PONCTUATION.test(avant)) continue
        if (u.c === ':' && /\d/.test(avant) && /\d/.test(c(i + 1))) continue
        if (dansUneUrl(texte, i)) continue
      }
      u.source = INSECABLE + u.source
      nombre++
    } else if (u.c === '«') {
      let fin = i + 1
      while (texte[fin]?.francais && ORDINAIRE.test(c(fin))) fin++
      if (c(fin) === COUPURE) continue
      if (fin > i + 1) poser(i + 1, fin)
      else if (!EST_INSECABLE.test(c(fin))) {
        u.source += INSECABLE
        nombre++
      }
    }
  }

  // Les nombres : entre les milliers, et avant l'unité. Mêmes motifs que la vérification 11.
  const suite = texte.map((u) => (u.francais ? u.c : COUPURE)).join('')
  for (const motif of [MILLIERS, UNITE]) {
    for (const m of suite.matchAll(new RegExp(motif, 'gu'))) {
      let dedans = false
      for (let i = m.index; i < m.index + m[0].length; i++) {
        const u = texte[i] as Unite
        if (!ORDINAIRE.test(u.c)) {
          dedans = false
          continue
        }
        u.source = dedans ? '' : INSECABLE
        if (!dedans) nombre++
        dedans = true
      }
    }
  }

  return { html: nombre === 0 ? html : unites.map((u) => u.source).join(''), nombre }
}

/** « 1 800 » : un à trois chiffres, puis des groupes de trois, dont une espace est ordinaire. */
export const MILLIERS =
  '(?<![\\p{L}\\d.,])\\d{1,3}(?:[ \\t\\r\\n\\u00a0\\u202f]+\\d{3})+(?![\\p{L}\\d])'
/** « 40 % », « 300 k€ » : une espace ordinaire entre un nombre et un symbole. */
export const UNITE = '\\d+[ \\t\\r\\n]+(?:[€$£%‰]|[kM]€|Md€|°C)'

function dansUneUrl(texte: Unite[], i: number): boolean {
  const borne = (c: string | undefined) => c === undefined || c === COUPURE || /\s/.test(c)
  let debut = i
  let fin = i
  while (!borne(texte[debut - 1]?.c)) debut--
  while (!borne(texte[fin]?.c)) fin++
  const mot = texte
    .slice(debut, fin)
    .map((u) => u.c)
    .join('')
  return /:\/\/|^www\./i.test(mot)
}
