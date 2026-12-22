// Les Composants Éditoriaux livrés par le paquet (ADR 0016) : leur feuille (`doc/document.css`,
// puis un fichier par Composant dans `doc/composants/`, dans l'ordre des noms), leur JavaScript
// d'interactivité (`doc/interactivite.js`), et ce qu'un document pose par un marqueur : les logos,
// les illustrations, le Motif, le Clavier et les personnes d'un Schéma.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dessinerLeClavier, type Touche } from './clavier.ts'
import {
  attribut,
  baliseOuvrante,
  classes,
  contenu,
  type Element,
  echapper,
  lireLesElements,
  parentDeClasse,
  placeDeLEmplacement,
  type Retouche,
  retoucher,
} from './marqueurs.ts'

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

/** Les classes de l'élément source, après celles du Composant, sans doublon. */
const classesAvec = (propres: string[], element: Element) =>
  echapper([...new Set([...propres, ...classes(element)])].join(' '))

/** L'`id` de l'élément source, s'il en a un. */
const idDe = (element: Element) => {
  const id = attribut(element, 'id')
  return id ? ` id="${echapper(id)}"` : ''
}

/**
 * Le SVG d'une illustration, en ligne, pour que ses couleurs suivent les rôles (`currentColor`). Il
 * porte la classe `k-illustration` (avec celles de l'élément source), son `id` et son nom ; il est
 * décoratif (`aria-hidden`), ou une image nommée (`role="img"`) si la source porte un `aria-label`.
 */
function dessinerLIllustration(svg: string, nom: string, element: Element): string {
  const nomAccessible = attribut(element, 'aria-label')?.trim()
  const enTete = `<svg class="${classesAvec(['k-illustration'], element)}"${idDe(element)} data-k-illustration="${nom}" ${
    nomAccessible ? `role="img" aria-label="${echapper(nomAccessible)}"` : 'aria-hidden="true"'
  }`
  return svg.replace(/^<svg\b/, () => enTete)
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
const VARIANTES = Object.keys(VARIANTES_DU_MOTIF)

/**
 * Le Motif en ligne : à fond perdu (`data-k-fond-perdu`, que la vérification 3 ne mesure pas) et
 * caché aux lecteurs d'écran.
 */
function dessinerLeMotif(variante: string, element: Element): string {
  const propres = variante === 'droite' ? ['k-motif'] : ['k-motif', `k-motif--${variante}`]
  return `<svg class="${classesAvec(propres, element)}" data-k-motif="${variante}" data-k-fond-perdu aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 540" preserveAspectRatio="${VARIANTES_DU_MOTIF[variante]}">${DESSIN_DU_MOTIF}</svg>`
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
const ETATS = Object.keys(ETATS_DU_CLAVIER)

const LIBELLES_DES_TOUCHES: Record<Touche, string> = {
  equipes: 'Vos équipes',
  katalyx: 'Katalyx',
  validation: 'Votre validation',
}

const NOMS_PAR_DEFAUT = Object.values(ETATS_DU_CLAVIER).map((e) => e.nom)

/** Le dessin d'un Clavier déjà posé : la figure ne contient que lui et sa légende. */
function dessinDejaPose(figure: Element): Element | undefined {
  const [dessin, legende, ...reste] = contenu(figure) as Element[]
  return figure.tagName === 'figure' &&
    dessin?.tagName === 'svg' &&
    classes(dessin).includes('k-clavier__dessin') &&
    legende?.tagName === 'figcaption' &&
    reste.length === 0
    ? dessin
    : undefined
}

/**
 * Le Clavier : une figure qui porte le dessin en ligne, une image nommée, et sa légende, qui ne liste
 * que les touches présentes. La figure garde le marqueur, les classes et l'`id` de l'élément source ;
 * son `aria-label` passe au dessin.
 */
function dessinerUnClavier(etat: string, element: Element): string {
  const { part, nom } = ETATS_DU_CLAVIER[etat] as { part: number; nom: string }
  // Le nom que l'auteur a donné : sur l'élément source, ou sur le dessin d'un rendu précédent.
  const donne = [element, dessinDejaPose(element)]
    .map((e) => e && attribut(e, 'aria-label')?.trim())
    .find((n) => n && !NOMS_PAR_DEFAUT.includes(n))
  const { viewBox, formes, touches } = dessinerLeClavier(part)
  const legende = touches
    .map((t) => `<li class="k-clavier__cle k-clavier__cle--${t}">${LIBELLES_DES_TOUCHES[t]}</li>`)
    .join('')
  return `<figure class="${classesAvec(['k-clavier'], element)}"${idDe(element)} data-k-clavier="${etat}"><svg class="k-clavier__dessin" role="img" aria-label="${echapper(donne ?? nom)}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${formes}</svg><figcaption><ul class="k-clavier__legende">${legende}</ul></figcaption></figure>`
}

/**
 * La notice de Lucide, que sa licence demande dans toute copie : dans ce fichier, donc dans le
 * paquet, et dans le HTML livré qui porte l'icône, en commentaire.
 */
const LICENCE_DE_LUCIDE = `<!--
Icon "user" from Lucide (https://lucide.dev)

ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
-->`
/**
 * L'icône `user` de Lucide, au tracé près (`icones-hors-lucide`) : la seule que le paquet
 * redistribue, sous sa licence.
 */
const PERSONNE =
  '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
/** Au-delà, la rangée ne se compte plus d'un coup d'œil. */
const PERSONNES_AU_PLUS = 10
/** D'une icône à la suivante, sur la grille de 24 de Lucide. */
const PAS = 28

/** La rangée d'icônes d'un niveau du Schéma, avec la notice de Lucide si elle est la première. */
function rangeeDePersonnes(nombre: number, premiere: boolean): string {
  const icones = Array.from(
    { length: nombre },
    (_, i) => `<g transform="translate(${i * PAS} 0)">${PERSONNE}</g>`,
  ).join('')
  return `<svg class="k-schema__personnes" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${nombre * PAS - 4} 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${premiere ? LICENCE_DE_LUCIDE : ''}${icones}</svg>`
}

/** Un niveau du Schéma en deux flux : `.k-schema--flux > .k-schema__niveaux > li.k-schema__niveau`. */
const estUnNiveau = (element: Element) =>
  element.tagName === 'li' &&
  classes(element).includes('k-schema__niveau') &&
  parentDeClasse(parentDeClasse(element, 'k-schema__niveaux'), 'k-schema--flux') !== undefined

/** Les marqueurs qu'un dessin remplace : l'élément est un emplacement vide, pour un seul dessin. */
const DESSINS = ['data-k-illustration', 'data-k-motif', 'data-k-clavier'] as const
/** Réservés aux présentations (ADR 0019, 0020). */
export const MARQUEURS_DE_PRESENTATION: readonly string[] = DESSINS

export interface Pose {
  html: string
  /** Pourquoi un marqueur n'a pas pu être posé ; son élément est rendu tel quel. */
  refus: string[]
  /** Les marqueurs que portent les éléments du document, posés ou refusés. */
  marqueurs: Set<string>
}

/**
 * Le document dont chaque marqueur est posé, lu en un passage. Rendre deux fois donne le même HTML.
 *
 * - `<img data-k-logo="<nom>">` reçoit le logo en data URI (son `src` est remplacé ou ajouté) ;
 * - un élément vide `data-k-illustration="<nom>"`, `data-k-motif` (`droite` par défaut, ou `coin`)
 *   ou `data-k-clavier="<état>"` est remplacé par son dessin ;
 * - un niveau du Schéma en deux flux qui porte `data-k-personnes="<nombre>"` commence par autant
 *   d'icônes (#136), décoratives : elles disent la taille du niveau, que son nom et sa précision
 *   disent en texte.
 */
export function poserLesMarqueurs(
  html: string,
  { logos, illustrations }: { logos: Map<string, string>; illustrations: Map<string, string> },
): Pose {
  const retouches: Retouche[] = []
  const refus: string[] = []
  const marqueurs = new Set<string>()
  let licence = false

  const poserLeLogo = (element: Element, nom: string) => {
    const source = logos.get(nom)
    if (source === undefined)
      return refus.push(
        `logo inconnu : data-k-logo="${nom}" (les logos du paquet sont ${[...logos.keys()].join(', ')})`,
      )
    const { debut, fin } = baliseOuvrante(element)
    const src = element.sourceCodeLocation?.attrs?.src
    const sansSource = src
      ? html.slice(debut, src.startOffset).trimEnd() + html.slice(src.endOffset, fin)
      : html.slice(debut, fin)
    const par = sansSource.replace(/^<[^\s/>]+/, (balise) => `${balise} src="${source}"`)
    return retouches.push({ debut, fin, par })
  }

  const poserLesPersonnes = (element: Element, valeur: string) => {
    const nombre = /^\d+$/.test(valeur) ? Number(valeur) : 0
    if (!estUnNiveau(element) || nombre < 1 || nombre > PERSONNES_AU_PLUS)
      return refus.push(
        `data-k-personnes="${valeur}" refusé : un nombre entier de 1 à ${PERSONNES_AU_PLUS}, posé sur un niveau du Schéma en deux flux (.k-schema--flux > .k-schema__niveaux > li.k-schema__niveau)`,
      )
    const debut = baliseOuvrante(element).fin
    // La rangée d'un rendu précédent, en tête du niveau.
    const [premier] = contenu(element) as Element[]
    const dejaPosee = premier?.tagName === 'svg' && classes(premier).includes('k-schema__personnes')
    const fin = (dejaPosee && premier.sourceCodeLocation?.endOffset) || debut
    retouches.push({ debut, fin, par: rangeeDePersonnes(nombre, !licence) })
    licence = true
  }

  /** Le dessin d'un marqueur, ou le refus de sa valeur. */
  const dessiner = {
    'data-k-illustration': (nom: string, element: Element) => {
      const svg = illustrations.get(nom)
      return svg === undefined
        ? {
            refus: `illustration inconnue : data-k-illustration="${nom}" (les illustrations du paquet sont ${[...illustrations.keys()].join(', ')})`,
          }
        : { dessin: dessinerLIllustration(svg, nom, element) }
    },
    'data-k-motif': (variante: string, element: Element) =>
      variante === '' || VARIANTES.includes(variante)
        ? { dessin: dessinerLeMotif(variante || 'droite', element) }
        : {
            refus: `motif inconnu : data-k-motif="${variante}" (les variantes du Motif sont ${VARIANTES.join(', ')})`,
          },
    'data-k-clavier': (etat: string, element: Element) =>
      ETATS.includes(etat)
        ? { dessin: dessinerUnClavier(etat, element) }
        : {
            refus: `clavier inconnu : data-k-clavier="${etat}" (les états du Clavier sont ${ETATS.join(', ')})`,
          },
  }

  const poserLeDessin = (element: Element, marqueur: (typeof DESSINS)[number], valeur: string) => {
    const pose = dessiner[marqueur](valeur, element)
    if (pose.dessin === undefined) return refus.push(pose.refus)
    const place = placeDeLEmplacement(html, element, (e) =>
      marqueur === 'data-k-clavier' ? dessinDejaPose(e) !== undefined : e.tagName === 'svg',
    )
    if (place === undefined)
      return refus.push(
        `${marqueur}${valeur === '' ? '' : `="${valeur}"`} sur un <${element.tagName}> qui a un contenu : le marqueur se pose sur un élément vide, que katalyx-doc remplace par le dessin`,
      )
    return retouches.push({ ...place, par: pose.dessin })
  }

  for (const element of lireLesElements(html)) {
    const logo = element.tagName === 'img' ? attribut(element, 'data-k-logo') : undefined
    if (logo !== undefined) {
      marqueurs.add('data-k-logo')
      poserLeLogo(element, logo)
    }
    const personnes = attribut(element, 'data-k-personnes')
    if (personnes !== undefined) {
      marqueurs.add('data-k-personnes')
      poserLesPersonnes(element, personnes)
    }
    const dessins = DESSINS.filter((d) => attribut(element, d) !== undefined)
    for (const d of dessins) marqueurs.add(d)
    const [dessin] = dessins
    if (dessins.length > 1)
      refus.push(
        `${dessins.join(' et ')} sur le même <${element.tagName}> : un emplacement porte un seul dessin`,
      )
    else if (dessin) poserLeDessin(element, dessin, attribut(element, dessin) ?? '')
  }
  return { html: retoucher(html, retouches), refus, marqueurs }
}
