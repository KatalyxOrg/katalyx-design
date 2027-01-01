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
  ouvreLeDocument,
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

/** La version d'une illustration sur un Disque de Pierre, pour un site ; un document n'en a pas besoin. */
const SUR_PIERRE = /-pierre\.svg$/

/**
 * Les illustrations du paquet (#147, ADR 0022), par nom : le SVG de `illustrations/<nom>.svg`, que
 * l'usine a tiré de `assets/illustrations/`. Un paquet sans illustrations n'en a aucune.
 */
export function lireLesIllustrations(paquet: string): Map<string, string> {
  const dossier = join(paquet, 'illustrations')
  if (!existsSync(dossier)) return new Map()
  return new Map(
    readdirSync(dossier)
      .filter((f) => f.endsWith('.svg') && !SUR_PIERRE.test(f))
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
 * Le SVG d'une illustration, en ligne, pour que son Disque suive le fond où il est posé. Il
 * porte la classe `k-illustration` (avec celles de l'élément source), son `id` et son nom ; il est
 * décoratif (`aria-hidden`), ou une image nommée (`role="img"`) si la source porte un `aria-label`. Son
 * rang dans le document rend propre à chaque pose l'identifiant de sa découpe.
 */
function dessinerLIllustration(svg: string, nom: string, element: Element, rang: number): string {
  const nomAccessible = attribut(element, 'aria-label')?.trim()
  const enTete = `<svg class="${classesAvec(['k-illustration'], element)}"${idDe(element)} data-k-illustration="${nom}" ${
    nomAccessible ? `role="img" aria-label="${echapper(nomAccessible)}"` : 'aria-hidden="true"'
  }`
  const decoupe = `k-illustration-${nom}`
  return svg
    .replace(/^<svg\b/, () => enTete)
    .replace(`id="${decoupe}"`, `id="${decoupe}-${rang}"`)
    .replace(`url(#${decoupe})`, `url(#${decoupe}-${rang})`)
}

/**
 * Le Motif (ADR 0021), une Signature du Socle : le X du symbole en pleines formes. Ses tracés sont
 * ceux de `logos/symbole-noir.svg`, sans les disques du symbole ; un test garde l'égalité.
 */
const DIAGONALES = [
  {
    classe: 'k-motif__encre',
    d: 'M147.471 74.6037C152.169 78.8191 156.051 83.9168 158.825 89.6682L220.257 0.032678H194.647L147.471 74.6363V74.6037ZM81.7325 147.247C77.2631 143.129 73.5438 138.228 70.8686 132.705L0.62793 236H25.6184L81.7325 147.247ZM99.8719 64.4082C86.3981 68.7543 75.4362 78.7865 69.8899 91.6616L5.94575 0H58.8628L99.8719 64.4082ZM127.015 158.586C140.424 155.155 151.614 146.136 158.009 134.208L228.609 236H175.365L127.048 158.586H127.015Z',
  },
  {
    classe: 'k-motif__orange',
    d: 'M179.183 0H169.329L128.973 64.1794C131.648 64.9964 134.193 66.0094 136.64 67.2512L179.15 0H179.183Z',
  },
  {
    classe: 'k-motif__orange',
    d: 'M41.0825 236H51.2287L99.8066 157.769C97.2619 156.952 94.8151 155.939 92.4662 154.729L41.0825 236Z',
  },
]
/** Le symbole fait 229 × 236. */
const LARGEUR_DU_SYMBOLE = 229

interface PlaceDuMotif {
  variante: string
  format: 'presentation' | 'a4'
  /** Le X dans la page, en px : sa largeur, puis son coin haut gauche. */
  x: { largeur: number; gauche: number; haut: number }
  /** La hauteur où il s'arrête, quand la page porte autre chose dessous (le sommaire d'un A4). */
  bas?: number
}

/** Les places du Motif : le Modèle de la page fixe donne sa variante et son cadrage. */
const PLACES_DU_MOTIF: Record<string, PlaceDuMotif> = {
  'diapositive-d-ouverture': {
    variante: 'ouverture',
    format: 'presentation',
    x: { largeur: 1500, gauche: 278, haut: -368 },
  },
  'diapositive-intercalaire': {
    variante: 'intercalaire',
    format: 'presentation',
    x: { largeur: 1500, gauche: 168, haut: -368 },
  },
  'diapositive-en-une-phrase': {
    variante: 'phrase',
    format: 'presentation',
    x: { largeur: 1000, gauche: 640, haut: -160 },
  },
  'derniere-page': {
    variante: 'derniere-page',
    format: 'presentation',
    x: { largeur: 1500, gauche: 278, haut: -368 },
  },
  'premiere-page': {
    variante: 'couverture',
    format: 'a4',
    x: { largeur: 1050, gauche: -4, haut: -172 },
    bas: 710,
  },
}
const VARIANTES_DU_MOTIF = Object.values(PLACES_DU_MOTIF).map((p) => p.variante)
/** Les Modèles d'un format qui portent le Motif, pour un message. */
const lesModeles = (format: PlaceDuMotif['format']) =>
  Object.entries(PLACES_DU_MOTIF)
    .filter(([, p]) => p.format === format)
    .map(([modele]) => modele)
    .join('", "')
const PAGES_DU_MOTIF = { presentation: [1280, 720], a4: [794, 1123] } as const

/**
 * Le Motif en ligne, à la taille de sa page fixe : son `viewBox` place le X, et la page le coupe. À
 * fond perdu (`data-k-fond-perdu`, que la vérification 3 ne mesure pas) et caché aux lecteurs d'écran.
 */
function dessinerLeMotif({ variante, format, x, bas }: PlaceDuMotif, element: Element): string {
  const unite = LARGEUR_DU_SYMBOLE / x.largeur
  const [largeur, hauteur] = PAGES_DU_MOTIF[format]
  const cadre = [-x.gauche * unite, -x.haut * unite, largeur * unite, hauteur * unite]
  const formes = DIAGONALES.map((f) => `<path class="${f.classe}" d="${f.d}"/>`).join('')
  const coupe =
    bas === undefined ? '' : ` style="clip-path: inset(0 0 ${100 - (bas / hauteur) * 100}% 0)"`
  return `<svg class="${classesAvec(['k-motif', `k-motif--${variante}`], element)}" data-k-motif="${variante}" data-k-fond-perdu aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="${cadre.map((n) => Number(n.toFixed(3))).join(' ')}" preserveAspectRatio="xMinYMin slice"${coupe}>${formes}</svg>`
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
/** Le Modèle de la couverture d'un A4 (ADR 0021). */
const COUVERTURE_A4 = 'premiere-page'

/** Vrai si ce Disque ouvre une Section d'un A4 : il suit son premier titre, donc elle n'en a qu'un. */
function ouvreUneSection(disque: Element | undefined): boolean {
  const section = disque && parentDeClasse(disque, 'k-section')
  if (!section) return false
  const blocs = contenu(section).filter((n): n is Element => 'attrs' in n)
  const titre = blocs.findIndex((b) => classes(b).includes('k-section__titre'))
  return titre >= 0 && blocs[titre + 1] === disque
}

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
 * - un élément vide `data-k-illustration="<nom>"` ou `data-k-clavier="<état>"` est remplacé par son
 *   dessin ; `data-k-motif` aussi, enfant direct d'une page fixe dont le Modèle (`data-k-modele`) dit
 *   sa place : hors de ses places, il est refusé (`motif-hors-place`) ;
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
  let illustrationsPosees = 0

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

  const elements = lireLesElements(html)
  // Un fragment n'a pas de racine : sa page dit seule la place du Motif.
  const racine = elements.find((e) => e.tagName === 'html')
  const format = racine && (attribut(racine, 'data-k-format') ?? 'a4')

  const couvertures = elements.filter((e) => attribut(e, 'data-k-modele') === COUVERTURE_A4)
  /** La couverture d'un A4 : la page qui l'annonce, si elle ouvre le document et qu'elle est seule. */
  const estLaCouverture = (page: Element | undefined) =>
    page !== undefined &&
    couvertures.length === 1 &&
    couvertures[0] === page &&
    ouvreLeDocument(page)

  /** Le dessin d'un marqueur, ou le refus de sa valeur ou de sa place. */
  const dessiner = {
    'data-k-illustration': (nom: string, element: Element) => {
      const svg = illustrations.get(nom)
      if (svg === undefined)
        return {
          refus: `illustration inconnue : data-k-illustration="${nom}" (les illustrations du paquet sont ${[...illustrations.keys()].join(', ')})`,
        }
      const disque = parentDeClasse(element, 'k-disque')
      if (
        format === 'a4' &&
        !(
          disque &&
          contenu(disque).length === 1 &&
          (estLaCouverture(parentDeClasse(disque, 'k-page')) || ouvreUneSection(disque))
        )
      )
        return {
          refus: `data-k-illustration hors de sa place dans un document a4 : une illustration s'y pose seule dans un Disque, celui de la Première page (.k-page data-k-modele="${COUVERTURE_A4}", la première du document, une seule fois) ou celui qui ouvre une Section (.k-disque juste après .k-section__titre) (ADR 0022)`,
        }
      return { dessin: dessinerLIllustration(svg, nom, element, ++illustrationsPosees) }
    },
    'data-k-motif': (variante: string, element: Element) => {
      if (variante !== '' && !VARIANTES_DU_MOTIF.includes(variante))
        return {
          refus: `motif inconnu : data-k-motif="${variante}" (les variantes du Motif sont ${VARIANTES_DU_MOTIF.join(', ')} ; sans valeur, le Modèle de la page la donne)`,
        }
      const page = parentDeClasse(element, 'k-page')
      const modele = page && attribut(page, 'data-k-modele')
      const place = modele === undefined ? undefined : PLACES_DU_MOTIF[modele]
      if (
        !place ||
        (format && place.format !== format) ||
        (format === 'a4' && !estLaCouverture(page)) ||
        (variante && place.variante !== variante)
      )
        return {
          refus: `data-k-motif hors de sa place${modele === undefined ? '' : ` (data-k-modele="${modele}")`} : il se pose en enfant direct d'une page fixe, sur l'ouverture, l'intercalaire, la phrase-clé ou la dernière page d'une présentation (data-k-modele="${lesModeles('presentation')}"), ou sur la couverture d'un A4 (data-k-modele="${lesModeles('a4')}", la première page du document, une seule fois) (motif-hors-place, ADR 0021)`,
        }
      return { dessin: dessinerLeMotif(place, element) }
    },
    'data-k-clavier': (etat: string, element: Element) => {
      if (!ETATS.includes(etat))
        return {
          refus: `clavier inconnu : data-k-clavier="${etat}" (les états du Clavier sont ${ETATS.join(', ')})`,
        }
      if (format === 'a4')
        return {
          refus:
            'data-k-clavier dans un document a4 : le Clavier est réservé aux présentations (data-k-format="presentation", ADR 0020)',
        }
      return { dessin: dessinerUnClavier(etat, element) }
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

  for (const element of elements) {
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
