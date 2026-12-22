// Les Composants Éditoriaux livrés par le paquet (ADR 0016) : leur feuille (`doc/document.css`,
// puis un fichier par Composant dans `doc/composants/`, dans l'ordre des noms), leur JavaScript
// d'interactivité (`doc/interactivite.js`) et les logos qu'un document pose par un marqueur.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dessinerLeClavier, type Touche } from './clavier.ts'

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

/** La valeur d'un attribut d'une balise, s'il y est. */
function attribut(attributs: string, nom: string): string | undefined {
  const m = new RegExp(`(?:^|\\s)${nom}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(
    attributs,
  )
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : undefined
}

const guillemets = (valeur: string) => valeur.replaceAll('"', '&quot;')

/** Les classes de l'élément source, après celles du Composant, sans doublon. */
const classesAvec = (propres: string[], attributs: string) =>
  [...propres, ...(attribut(attributs, 'class') ?? '').split(/\s+/)]
    .filter((c, i, toutes) => c !== '' && toutes.indexOf(c) === i)
    .join(' ')

/**
 * Remplace chaque élément qui porte l'attribut `marqueur` par ce que `fabriquer` donne de sa valeur
 * et de ses attributs. Seul un élément vide se remplace, ou ce qu'un rendu précédent a posé : le
 * `<svg>` lui-même, ou ce que `dejaPose` reconnaît juste après la balise ouvrante, passé à
 * `fabriquer`. Rendre deux fois donne le même HTML. Une valeur dont `fabriquer` ne fait rien est
 * rendue telle quelle et renvoyée dans `inconnus`.
 */
function remplacerLesMarqueurs(
  html: string,
  marqueur: string,
  fabriquer: (valeur: string, attributs: string, precedent: string) => string | undefined,
  dejaPose?: RegExp,
): { html: string; inconnus: string[] } {
  const balises = new RegExp(
    `<([a-zA-Z][\\w-]*)\\b([^>]*?\\s${marqueur}(?:\\s*=\\s*["']?([^"'\\s>]*)["']?)?(?=[\\s/>])[^>]*?)\\/?>`,
    'gi',
  )
  const inconnus: string[] = []
  let pose = ''
  let curseur = 0
  for (const m of html.matchAll(balises)) {
    const [balise, element = '', attributs = '', valeur = ''] = m
    const debut = m.index ?? 0
    if (debut < curseur) continue
    // La fin de l'élément remplacé : sa balise fermante, juste après, ou celle du SVG déjà posé.
    const svg = element.toLowerCase() === 'svg'
    let fin = debut + balise.length
    const suite = html.slice(fin)
    const precedent = dejaPose?.exec(suite)
    const fermeture =
      precedent ??
      (svg ? /^[\s\S]*?<\/svg\s*>/i : new RegExp(`^\\s*</${element}\\s*>`, 'i')).exec(suite)
    if (fermeture) fin += fermeture[0].length
    // Un élément qui a un contenu n'est pas un emplacement : il reste tel quel.
    else if (!balise.endsWith('/>') && !svg) continue
    const remplacant = fabriquer(valeur, attributs, precedent?.[0] ?? '')
    if (remplacant === undefined) {
      inconnus.push(valeur)
      continue
    }
    pose += html.slice(curseur, debut) + remplacant
    curseur = fin
  }
  return { html: pose + html.slice(curseur), inconnus }
}

/**
 * Le document dont chaque élément `data-k-illustration="<nom>"` est remplacé par le SVG de
 * l'illustration, en ligne, pour que ses couleurs suivent les rôles (`currentColor`). Le SVG porte
 * la classe `k-illustration` (avec celles de l'élément source), son `id` et son nom ; il est
 * décoratif (`aria-hidden`), ou une image nommée (`role="img"`) si la source porte un
 * `aria-label`. Un nom inconnu est rendu tel quel et renvoyé dans `inconnus`.
 */
export function poserLesIllustrations(
  html: string,
  illustrations: Map<string, string>,
): { html: string; inconnus: string[] } {
  return remplacerLesMarqueurs(html, 'data-k-illustration', (nom, attributs) => {
    const svg = illustrations.get(nom)
    if (svg === undefined) return undefined
    const id = attribut(attributs, 'id')
    const nomAccessible = attribut(attributs, 'aria-label')?.trim()
    const enTete = [
      `class="${guillemets(classesAvec(['k-illustration'], attributs))}"`,
      ...(id ? [`id="${guillemets(id)}"`] : []),
      `data-k-illustration="${nom}"`,
      nomAccessible ? `role="img" aria-label="${guillemets(nomAccessible)}"` : 'aria-hidden="true"',
    ].join(' ')
    return svg.replace(/^<svg\b/, `<svg ${enTete}`)
  })
}

/**
 * Le Motif du symbole (#127, ADR 0019), la sixième Signature du Socle : les diagonales du X, à la
 * pente du symbole (64 / 50), et un disque orange, dessinés pour la moitié droite d'une diapositive
 * (480 × 540 pt). Des formes pleines, sans trait : la feuille `k-motif.css` les teinte.
 */
const DESSIN_DU_MOTIF = [
  '<polygon class="k-motif__forme" points="330,-20 450,-20 -3,560 -123,560"/>',
  '<polygon class="k-motif__forme" points="560,-20 604,-20 151,560 107,560"/>',
  '<polygon class="k-motif__forme" points="250,560 294,560 747,-20 703,-20"/>',
  '<circle class="k-motif__disque" cx="340" cy="170" r="35"/>',
].join('')

/** Les variantes de placement du Motif, et l'ancrage de son dessin. */
const VARIANTES_DU_MOTIF: Record<string, string> = {
  droite: 'xMaxYMid slice',
  coin: 'xMaxYMax slice',
}
export const VARIANTES = Object.keys(VARIANTES_DU_MOTIF)

/**
 * Le document dont chaque élément `data-k-motif` (`droite` par défaut, ou `coin`) est remplacé par
 * le Motif en ligne : à fond perdu (`data-k-fond-perdu`, que la vérification 3 ne mesure pas) et
 * caché aux lecteurs d'écran. Une variante inconnue est renvoyée dans `inconnus`.
 */
export function poserLesMotifs(html: string): { html: string; inconnus: string[] } {
  return remplacerLesMarqueurs(html, 'data-k-motif', (valeur, attributs) => {
    const variante = valeur === '' ? 'droite' : valeur
    const ancrage = VARIANTES_DU_MOTIF[variante]
    if (ancrage === undefined) return undefined
    const classes = classesAvec(
      variante === 'droite' ? ['k-motif'] : ['k-motif', `k-motif--${variante}`],
      attributs,
    )
    return `<svg class="${guillemets(classes)}" data-k-motif="${variante}" data-k-fond-perdu aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 540" preserveAspectRatio="${ancrage}">${DESSIN_DU_MOTIF}</svg>`
  })
}

/**
 * Les états du Clavier (#134, ADR 0020) : la part de la largeur que tiennent les équipes du client,
 * et le nom accessible du dessin, que l'auteur peut remplacer par un `aria-label`.
 */
const ETATS_DU_CLAVIER: Record<string, { part: number; nom: string }> = {
  'vos-equipes': {
    part: 1,
    nom: 'Vos équipes tiennent tout le clavier, et la touche Entrée est votre validation',
  },
  partage: {
    part: 0.6,
    nom: 'Vos équipes et Katalyx se partagent le clavier, et la touche Entrée est votre validation',
  },
  katalyx: {
    part: 0,
    nom: 'Katalyx tient tout le clavier, sauf la touche Entrée, qui est votre validation',
  },
}
export const ETATS = Object.keys(ETATS_DU_CLAVIER)

const LIBELLES_DES_TOUCHES: Record<Touche, string> = {
  equipes: 'Vos équipes',
  katalyx: 'Katalyx',
  validation: 'Votre validation',
}

/** Le contenu d'un Clavier déjà posé, jusqu'à la fin de sa figure. */
const CLAVIER_POSE = /^\s*<svg class="k-clavier__dessin"[^>]*>[\s\S]*?<\/figure\s*>/i

/**
 * Le document dont chaque élément `data-k-clavier="<état>"` est remplacé par le Clavier : une figure
 * qui porte le dessin en ligne, une image nommée, et sa légende, qui ne liste que les touches
 * présentes. La figure garde le marqueur, les classes et l'`id` de l'élément source ; son
 * `aria-label` passe au dessin. Un état inconnu, ou absent, est renvoyé dans `inconnus`.
 */
export function poserLesClaviers(html: string): { html: string; inconnus: string[] } {
  const nomsParDefaut = Object.values(ETATS_DU_CLAVIER).map((e) => e.nom)
  return remplacerLesMarqueurs(
    html,
    'data-k-clavier',
    (etat, attributs, precedent) => {
      if (!Object.hasOwn(ETATS_DU_CLAVIER, etat)) return undefined
      const { part, nom } = ETATS_DU_CLAVIER[etat] as { part: number; nom: string }
      // Le nom que l'auteur a donné : sur l'élément source, ou sur le dessin d'un rendu précédent.
      const donne = [
        attribut(attributs, 'aria-label'),
        attribut(/^\s*<svg([^>]*)>/i.exec(precedent)?.[1] ?? '', 'aria-label'),
      ].find((n) => n !== undefined && n.trim() !== '' && !nomsParDefaut.includes(n))
      const id = attribut(attributs, 'id')
      const { viewBox, formes, touches } = dessinerLeClavier(part)
      const enTete = [
        `class="${guillemets(classesAvec(['k-clavier'], attributs))}"`,
        ...(id ? [`id="${guillemets(id)}"`] : []),
        `data-k-clavier="${etat}"`,
      ].join(' ')
      const legende = touches
        .map(
          (t) => `<li class="k-clavier__cle k-clavier__cle--${t}">${LIBELLES_DES_TOUCHES[t]}</li>`,
        )
        .join('')
      return `<figure ${enTete}><svg class="k-clavier__dessin" role="img" aria-label="${guillemets(donne?.trim() ?? nom)}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${formes}</svg><figcaption><ul class="k-clavier__legende">${legende}</ul></figcaption></figure>`
    },
    CLAVIER_POSE,
  )
}

/**
 * L'icône `user` de Lucide, au tracé près (`icones-hors-lucide`) : la seule que le paquet
 * redistribue, sous sa licence.
 *
 * ISC License. Copyright (c) 2026 Lucide Icons and Contributors. Permission to use, copy, modify,
 * and/or distribute this software for any purpose with or without fee is hereby granted, provided
 * that the above copyright notice and this permission notice appear in all copies. THE SOFTWARE IS
 * PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING
 * ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
 * LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS
 * ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
const PERSONNE =
  '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
/** Au-delà, la rangée ne se compte plus d'un coup d'œil. */
export const PERSONNES_AU_PLUS = 10
/** D'une icône à la suivante, sur la grille de 24 de Lucide. */
const PAS = 28

/** La rangée d'icônes d'un niveau du Schéma. */
function rangeeDePersonnes(nombre: number): string {
  const icones = Array.from(
    { length: nombre },
    (_, i) => `<g transform="translate(${i * PAS} 0)">${PERSONNE}</g>`,
  ).join('')
  return `<svg class="k-schema__personnes" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${nombre * PAS - 4} 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icones}</svg>`
}

/**
 * Le document dont chaque niveau du Schéma en deux flux qui porte `data-k-personnes="<nombre>"`
 * commence par autant d'icônes (#136), décoratives : elles disent la taille du niveau, que son nom
 * et sa précision disent en texte. Rendre deux fois donne le même HTML. Un nombre hors de 1 à 10,
 * ou un marqueur posé ailleurs que sur un niveau, est renvoyé dans `inconnus`.
 */
export function poserLesPersonnes(html: string): { html: string; inconnus: string[] } {
  const inconnus: string[] = []
  const pose = html.replace(
    /(<[a-z][\w-]*\b([^>]*\sdata-k-personnes(?=[\s=/>])[^>]*)>)(?:\s*<svg class="k-schema__personnes"[\s\S]*?<\/svg>)?/gi,
    (tout, balise: string, attributs: string) => {
      const valeur = attribut(attributs, 'data-k-personnes') ?? ''
      const nombre = /^\d+$/.test(valeur) ? Number(valeur) : 0
      const niveau = (attribut(attributs, 'class') ?? '').split(/\s+/).includes('k-schema__niveau')
      if (!niveau || nombre < 1 || nombre > PERSONNES_AU_PLUS) {
        inconnus.push(valeur)
        return tout
      }
      return `${balise}${rangeeDePersonnes(nombre)}`
    },
  )
  return { html: pose, inconnus }
}
