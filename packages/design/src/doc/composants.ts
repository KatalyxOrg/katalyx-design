// Les Composants Éditoriaux livrés par le paquet (ADR 0016) : leur feuille (`doc/document.css`,
// puis un fichier par Composant dans `doc/composants/`, dans l'ordre des noms), leur JavaScript
// d'interactivité (`doc/interactivite.js`) et les logos qu'un document pose par un marqueur.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface Composants {
  css: string
  js: string
}

export function lireLesComposants(paquet: string): Composants {
  const doc = join(paquet, 'doc')
  const dossier = join(doc, 'composants')
  const feuilles = readdirSync(dossier)
    .filter((f) => f.endsWith('.css'))
    .sort()
    .map((f) => readFileSync(join(dossier, f), 'utf8').trim())
  return {
    css: [readFileSync(join(doc, 'document.css'), 'utf8').trim(), ...feuilles].join('\n\n'),
    js: readFileSync(join(doc, 'interactivite.js'), 'utf8'),
  }
}

/** Les logos du paquet qu'un document peut poser : `logo-noir`, `logo-blanc`, `symbole-noir`, `symbole-blanc`. */
export function lireLesLogos(paquet: string): Map<string, string> {
  const dossier = join(paquet, 'logos')
  return new Map(
    readdirSync(dossier)
      .filter((f) => f.endsWith('.svg'))
      .sort()
      .map((f) => [
        f.replace(/\.svg$/, ''),
        `data:image/svg+xml;base64,${readFileSync(join(dossier, f)).toString('base64')}`,
      ]),
  )
}

const MARQUEUR = /<img\b[^>]*\bdata-k-logo=["']?([^"'\s>]*)["']?[^>]*>/gi

/**
 * Le document dont chaque `<img data-k-logo="<nom>">` reçoit le logo en data URI (son `src` est
 * remplacé ou ajouté). Rendre deux fois donne le même HTML. Un nom inconnu est rendu tel quel et
 * renvoyé dans `inconnus`.
 */
export function poserLesLogos(
  html: string,
  logos: Map<string, string>,
): { html: string; inconnus: string[] } {
  const inconnus: string[] = []
  const pose = html.replace(MARQUEUR, (balise, nom: string) => {
    const source = logos.get(nom)
    if (source === undefined) {
      inconnus.push(nom)
      return balise
    }
    const sansSource = balise.replace(/\s+src=("[^"]*"|'[^']*'|[^\s>]+)/i, '')
    return sansSource.replace(/^<img\b/i, `<img src="${source}"`)
  })
  return { html: pose, inconnus }
}

/**
 * Les illustrations des présentations (#126, ADR 0019), par nom : le SVG de
 * `illustrations/<nom>.svg`, que la chaîne a copié de `assets/illustrations/` après en avoir
 * contrôlé le contrat de format. Un paquet sans illustrations n'en a aucune.
 */
export function lireLesIllustrations(paquet: string): Map<string, string> {
  const dossier = join(paquet, 'illustrations')
  if (!existsSync(dossier)) return new Map()
  return new Map(
    readdirSync(dossier)
      .filter((f) => f.endsWith('.svg'))
      .sort()
      .map((f) => [f.replace(/\.svg$/, ''), readFileSync(join(dossier, f), 'utf8').trim()]),
  )
}

/** La balise ouvrante d'un élément qui porte `data-k-illustration`. */
const MARQUEUR_D_ILLUSTRATION =
  /<([a-zA-Z][\w-]*)\b([^>]*?\bdata-k-illustration\s*=\s*["']?([^"'\s>]*)["']?[^>]*?)\/?>/gi

/** La valeur d'un attribut d'une balise, s'il y est. */
function attribut(attributs: string, nom: string): string | undefined {
  const m = new RegExp(`(?:^|\\s)${nom}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(
    attributs,
  )
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : undefined
}

const guillemets = (valeur: string) => valeur.replaceAll('"', '&quot;')

/**
 * Le document dont chaque élément `data-k-illustration="<nom>"` est remplacé par le SVG de
 * l'illustration, en ligne, pour que ses couleurs suivent les rôles (`currentColor`). Le SVG porte
 * la classe `k-illustration` (avec celles de l'élément source), son `id` et son nom ; il est
 * décoratif (`aria-hidden`), ou une image nommée (`role="img"`) si la source porte un
 * `aria-label`. Seul un élément vide se remplace, ou le SVG d'un rendu précédent : rendre deux fois
 * donne le même HTML. Un nom inconnu est rendu tel quel et renvoyé dans `inconnus`.
 */
export function poserLesIllustrations(
  html: string,
  illustrations: Map<string, string>,
): { html: string; inconnus: string[] } {
  const inconnus: string[] = []
  let pose = ''
  let curseur = 0
  for (const m of html.matchAll(MARQUEUR_D_ILLUSTRATION)) {
    const [balise, element = '', attributs = '', nom = ''] = m
    const debut = m.index ?? 0
    if (debut < curseur) continue
    const svg = illustrations.get(nom)
    if (svg === undefined) {
      inconnus.push(nom)
      continue
    }
    // La fin de l'élément remplacé : sa balise fermante, juste après, ou celle du SVG déjà posé.
    let fin = debut + balise.length
    const reste = html.slice(fin)
    const fermeture =
      element.toLowerCase() === 'svg'
        ? /^[\s\S]*?<\/svg\s*>/i.exec(reste)
        : new RegExp(`^\\s*</${element}\\s*>`, 'i').exec(reste)
    if (fermeture) fin += fermeture[0].length
    else if (!balise.endsWith('/>') && element.toLowerCase() !== 'svg') {
      // Un élément qui a un contenu n'est pas un emplacement d'illustration : il reste tel quel.
      continue
    }
    const classes = ['k-illustration', ...(attribut(attributs, 'class') ?? '').split(/\s+/)]
      .filter((c, i, toutes) => c !== '' && toutes.indexOf(c) === i)
      .join(' ')
    const id = attribut(attributs, 'id')
    const nomAccessible = attribut(attributs, 'aria-label')?.trim()
    const enTete = [
      `class="${guillemets(classes)}"`,
      ...(id ? [`id="${guillemets(id)}"`] : []),
      `data-k-illustration="${nom}"`,
      nomAccessible ? `role="img" aria-label="${guillemets(nomAccessible)}"` : 'aria-hidden="true"',
    ].join(' ')
    pose += html.slice(curseur, debut) + svg.replace(/^<svg\b/, `<svg ${enTete}`)
    curseur = fin
  }
  return { html: pose + html.slice(curseur), inconnus }
}
