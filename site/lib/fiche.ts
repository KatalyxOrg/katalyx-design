// Le module de lecture de Fiche (spec #117) : une Fiche de `docs/design-system/` entre, un modèle
// de page sort. Les pages du site ne lisent jamais le Markdown elles-mêmes ; elles mettent en page
// les blocs typés que ce module leur donne. Le même module donne l'inventaire de toutes les Fiches
// (l'arbre, l'index, la recherche) et le Glossaire.
//
// Ce qu'il fait au texte de la Fiche, et rien d'autre : il lit l'en-tête, découpe les rubriques
// (`##`) en blocs, extrait les règles en données, lit les tableaux de jetons avec leur famille,
// masque l'histoire des arbitrages (« Tranché », les colonnes « Écartée », la provenance des
// valeurs) et réécrit les liens (une Fiche vers sa page, le reste vers GitHub). Le texte reste
// celui de la Fiche : le site ajoute la mise en scène, jamais un second texte (ADR 0018).
//
// Ajouter une sorte de bloc : un membre de plus dans `Bloc`, reconnu dans `decouper`, puis rendu
// par `site/app/composants/blocs.tsx`.
import { posix } from 'node:path'
import { Marked, type Token, type Tokens } from 'marked'
import {
  DECLINAISONS,
  DOSSIERS,
  type Doc,
  fiches,
  frontMatter,
  liste,
  nomDeFichier,
  PARTIES,
  type Partie,
  partieDe,
  type TypeFiche,
  texte,
} from '../../coherence/doc.ts'
import { lireBalise } from '../../coherence/exemples.ts'
import { lireInventaire } from '../../coherence/inventaires.ts'
import paquet from '../../packages/design/package.json' with { type: 'json' }

export type { Partie }
export type Sorte = TypeFiche
export type Niveau = 'Floor' | 'Reflex' | 'Finish'

/** La version du paquet : celle que le site documente (récit 63). */
export const VERSION: string = paquet.version
export const DEPOT_GITHUB = 'https://github.com/KatalyxOrg/katalyx-design'
/** La racine des fichiers du dépôt sur GitHub, au tag de la version documentée. */
export const GITHUB = `${DEPOT_GITHUB}/blob/v${VERSION}/`

export const SORTES: readonly Sorte[] = ['fondation', 'composant', 'modele']
export { PARTIES }

export interface Regle {
  sorte: 'Règle' | 'À faire' | 'À éviter'
  niveau: Niveau
  verificateurs: string
  identifiant?: string
  /** L'énoncé, en HTML, commençant par une majuscule. */
  html: string
}

export interface Tableau {
  /** Les cellules en HTML. */
  entetes: string[]
  lignes: string[][]
  /** Les cellules en texte, sans accents graves : les valeurs des jetons. */
  brut: string[][]
}

export type Bloc =
  | { type: 'html'; html: string }
  | { type: 'sous-titre'; titre: string; ancre: string }
  | { type: 'regles'; regles: Regle[] }
  | { type: 'jetons'; famille: string; tableau: Tableau }
  | { type: 'tableau'; tableau: Tableau }
  | { type: 'code'; langue: string; code: string }
  /** Une balise `<!-- exemple <composant>:<scène> -->` : l'exemple vivant, à sa place. */
  | { type: 'exemple'; composant: string; scene: string }

/** Un contrôle du bac à sable, tiré d'une ligne du tableau du Contrat d'API (récit 36). */
export type Controle =
  | { prop: string; sorte: 'choix'; valeurs: string[]; defaut?: string }
  | { prop: string; sorte: 'case'; defaut: boolean }
  | { prop: string; sorte: 'champ'; defaut?: string }

export interface Rubrique {
  /** `01`, `02`… dans l'ordre de la Fiche. */
  numero: string
  titre: string
  /** L'ancre que GitHub donne au titre : un lien `fiche.md#ancre` mène au même endroit. */
  ancre: string
  blocs: Bloc[]
}

export interface PageDeFiche {
  partie: Partie
  sorte: Sorte
  slug: string
  /** Le chemin de la Fiche depuis la racine du dépôt. */
  chemin: string
  /** Son adresse dans le site. */
  adresse: string
  /** La Fiche source sur GitHub. */
  source: string
  nom: string
  statut: string
  /** Le résumé, en HTML. */
  resume: string
  identifiants: string[]
  plateformes: string[]
  rendus: string[]
  lies: string[]
  /** Le nom de la remplaçante d'une Fiche Dépréciée (champ `remplacant` de l'en-tête). */
  remplacant?: string
  rubriques: Rubrique[]
  /** Les props du Contrat d'API qu'un contrôle sait régler, dans l'ordre du tableau. */
  controles: Controle[]
  /** Les règles Floor de la Fiche, pour l'Aplat « Ce qui ne se négocie pas ». */
  floor: { aFaire: Regle[]; aEviter: Regle[] }
}

export interface Entree {
  partie: Partie
  sorte: Sorte
  slug: string
  nom: string
  /** Le statut de la Fiche, ou « À venir » pour une P2 de l'inventaire, sans Fiche ni page. */
  statut: string
  /** Le résumé, en HTML. */
  resume: string
  identifiants: string[]
  /** L'adresse de sa page ; aucune pour un élément à venir. */
  adresse?: string
}

export interface Contexte {
  /** La racine des fichiers du dépôt sur GitHub. */
  github: string
}

// --- Ancres et adresses ---------------------------------------------------------------------------

/** L'ancre d'un titre, calculée comme GitHub : un lien d'une Fiche vers une rubrique tient. */
export function ancre(titre: string): string {
  return titre
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-')
}

export const adresseDe = (partie: Partie, slug: string) => `/${partie}/${slug}/`

const FICHE = /^(socle|editorial|produit)\/(fondations|composants|modeles)\/([^/]+)\.md$/

/** Un lien de la Fiche : vers une autre Fiche, sa page du site ; le reste, GitHub. */
function reecrire(href: string, chemin: string, github: string): string {
  if (/^([a-z][a-z+.-]*:|#)/i.test(href)) return href
  const i = href.indexOf('#')
  const [cheminLien, diese] = i < 0 ? [href, ''] : [href.slice(0, i), href.slice(i)]
  const cible = posix.normalize(posix.join(posix.dirname(chemin), cheminLien))
  const fiche = FICHE.exec(cible)
  if (fiche) return `${adresseDe(fiche[1] as Partie, fiche[3] ?? '')}${diese}`
  return `${github}${posix.join('docs/design-system', cible)}${diese}`
}

// --- Ce qui est masqué ----------------------------------------------------------------------------

/** Les sous-titres d'une rubrique qui racontent un arbitrage : masqués jusqu'au titre suivant. */
const HISTOIRE = /^(Tranché|Ce qui a été (comparé et )?écarté)$/
/**
 * Les colonnes qui racontent d'où vient une valeur ou ce qu'on lui a préféré, avec ou sans précision
 * entre parenthèses (« Écartée (hallmark) », « Relevés repris (px) »).
 */
const COLONNES_MASQUEES = new Set(['Écartée', 'Provenance', 'Autre option', 'Relevés repris'])

/** Un renvoi aux prototypes de direction : `ED:l.73, 417`, `PR:l.92 à 93`, `ED:l.65 et suivantes`. */
const RENVOI = String.raw`(?:ED|PR):l\.\s?\d+(?:\s*(?:,|à|et)\s*\d+)*(?:\s+et suivantes)?`
const PARENTHESE_DE_RENVOIS = new RegExp(String.raw`\s*\(${RENVOI}(?:\s*[,;]\s*${RENVOI})*\)`, 'g')
const RENVOI_EN_FIN = new RegExp(String.raw`\s*[,;]\s*${RENVOI}`, 'g')
const RENVOI_EN_TETE = new RegExp(String.raw`${RENVOI}\s*[,;]?\s*`, 'g')

/** Le texte sans la provenance de ses valeurs. */
function sansProvenance(md: string): string {
  return md
    .replace(PARENTHESE_DE_RENVOIS, '')
    .replace(RENVOI_EN_FIN, '')
    .replace(RENVOI_EN_TETE, '')
}

// --- Les règles -----------------------------------------------------------------------------------

const REGLE =
  /^\*\*(Règle|À faire|À éviter)\*\* · (Floor|Reflex|Finish) · ([^:`]+?)(?: `([^`]+)`)? : ([\s\S]*)$/

const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1)

// --- La lecture -----------------------------------------------------------------------------------

function analyseur(chemin: string, github: string) {
  const md = new Marked({
    gfm: true,
    walkTokens(t) {
      if (t.type === 'link') t.href = reecrire(t.href, chemin, github)
    },
  })
  const inline = (texte: string) => md.parseInline(texte) as string
  return { md, inline }
}

/** Une cellule en texte : sans accents graves, un lien réduit à son libellé. */
const enTexte = (md: string) => md.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`/g, '')

/** Le texte seul d'un titre Markdown (sans accents graves ni emphase). */
const texteDuTitre = (titre: string) => titre.replace(/[`*_]/g, '').trim()

function lireTableau(t: Tokens.Table, inline: (texte: string) => string): Tableau {
  const gardees = t.header
    .map((c, i) => [texteDuTitre(c.text).replace(/\s*\([^)]*\)$/, ''), i] as const)
    .filter(([nom]) => !COLONNES_MASQUEES.has(nom))
    .map(([, i]) => i)
  return {
    entetes: gardees.map((i) => inline(t.header[i]?.text ?? '')),
    lignes: t.rows.map((r) => gardees.map((i) => inline(r[i]?.text ?? ''))),
    brut: t.rows.map((r) => gardees.map((i) => enTexte(r[i]?.text ?? ''))),
  }
}

/** Une liste, découpée en suites de puces ordinaires et de règles, dans l'ordre. */
function decouperListe(liste: Tokens.List, md: Marked, inline: (texte: string) => string): Bloc[] {
  type Suite = { regles: Regle[] } | { items: Tokens.ListItem[]; start: number }
  const suites: Suite[] = []
  const premier = typeof liste.start === 'number' ? liste.start : 1
  liste.items.forEach((item, i) => {
    const m = REGLE.exec(item.text)
    const derniere = suites.at(-1)
    if (m) {
      const regle: Regle = {
        sorte: m[1] as Regle['sorte'],
        niveau: m[2] as Niveau,
        verificateurs: (m[3] ?? '').trim(),
        ...(m[4] ? { identifiant: m[4] } : {}),
        html: inline(majuscule((m[5] ?? '').trim())),
      }
      if (derniere && 'regles' in derniere) derniere.regles.push(regle)
      else suites.push({ regles: [regle] })
    } else if (derniere && 'items' in derniere) derniere.items.push(item)
    else suites.push({ items: [item], start: premier + i })
  })
  return suites.map((s) =>
    'regles' in s
      ? { type: 'regles', regles: s.regles }
      : { type: 'html', html: md.parser([{ ...liste, start: s.start, items: s.items }]) },
  )
}

/** Les rubriques d'un corps de Fiche, et leurs blocs. */
function decouper(corps: string, chemin: string, github: string): Rubrique[] {
  const { md, inline } = analyseur(chemin, github)
  const jetons: Token[] = md.lexer(sansProvenance(corps))
  md.walkTokens(jetons, (t) => {
    if (t.type === 'link')
      (t as Tokens.Link).href = reecrire((t as Tokens.Link).href, chemin, github)
  })

  const rubriques: Rubrique[] = []
  const ancres = new Map<string, number>()
  const ancreUnique = (titre: string) => {
    const base = ancre(titre)
    const n = ancres.get(base) ?? 0
    ancres.set(base, n + 1)
    return n === 0 ? base : `${base}-${n}`
  }
  let courante: Rubrique | undefined
  let famille: string | undefined
  let masque = false

  for (const t of jetons) {
    if (t.type === 'heading') {
      const titre = texteDuTitre((t as Tokens.Heading).text)
      if (t.depth === 1) continue
      const id = ancreUnique(titre)
      if (t.depth === 2) {
        courante = {
          numero: String(rubriques.length + 1).padStart(2, '0'),
          titre,
          ancre: id,
          blocs: [],
        }
        rubriques.push(courante)
        masque = false
        continue
      }
      masque = HISTOIRE.test(titre)
      if (!masque && courante) courante.blocs.push({ type: 'sous-titre', titre, ancre: id })
      continue
    }
    if (!courante || masque || t.type === 'space') continue
    if (t.type === 'html') {
      const balise = lireBalise(t.raw)
      if (balise) {
        courante.blocs.push({ type: 'exemple', ...balise })
        continue
      }
      const debut = /jetons:debut\s+([\w-]+)/.exec(t.raw)
      if (debut) famille = debut[1]
      else if (/jetons:fin/.test(t.raw)) famille = undefined
      continue
    }
    if (t.type === 'table') {
      const tableau = lireTableau(t as Tokens.Table, inline)
      courante.blocs.push(
        famille ? { type: 'jetons', famille, tableau } : { type: 'tableau', tableau },
      )
      continue
    }
    if (t.type === 'code') {
      const code = t as Tokens.Code
      courante.blocs.push({ type: 'code', langue: code.lang ?? '', code: code.text })
      continue
    }
    if (t.type === 'list') {
      courante.blocs.push(...decouperListe(t as Tokens.List, md, inline))
      continue
    }
    courante.blocs.push({ type: 'html', html: md.parser([t]) })
  }
  return rubriques
}

/** Le modèle de page d'une Fiche, depuis son chemin dans `docs/design-system/` et son Markdown. */
export function lireFiche(
  chemin: string,
  source: string,
  contexte: Partial<Contexte> = {},
): PageDeFiche {
  const github = contexte.github ?? GITHUB
  const [, dossier = '', fichier = ''] = chemin.split('/')
  const partie = partieDe(chemin)
  const sorte = DOSSIERS[dossier]
  if (!partie || !sorte) throw new Error(`${chemin} : ce n’est pas une Fiche`)
  const slug = fichier.replace(/\.md$/, '')
  const lu = frontMatter(source)
  const champs = lu?.champs ?? {}
  const { inline } = analyseur(chemin, github)
  const rubriques = decouper(lu?.corps ?? source, chemin, github)
  const floor = rubriques
    .flatMap((r) => r.blocs.flatMap((b) => (b.type === 'regles' ? b.regles : [])))
    .filter((r) => r.niveau === 'Floor')
  const remplacant = texte(champs, 'remplacant')
  return {
    partie,
    sorte,
    slug,
    chemin: `docs/design-system/${chemin}`,
    adresse: adresseDe(partie, slug),
    source: `${github}docs/design-system/${chemin}`,
    nom: texte(champs, 'nom') ?? slug,
    statut: texte(champs, 'statut') ?? '',
    resume: inline(texte(champs, 'resume') ?? ''),
    identifiants: liste(champs, 'identifiant'),
    plateformes: liste(champs, 'plateformes'),
    rendus: liste(champs, 'rendus'),
    lies: liste(champs, 'lies'),
    ...(remplacant ? { remplacant } : {}),
    rubriques,
    controles: lireControles(rubriques),
    floor: {
      aFaire: floor.filter((r) => r.sorte !== 'À éviter'),
      aEviter: floor.filter((r) => r.sorte === 'À éviter'),
    },
  }
}

// --- Le Contrat d'API ----------------------------------------------------------------------------

const CONTRAT = "Contrat d'API"
const LITTERAL = /^'([^']*)'$/

/**
 * Les contrôles du bac à sable, lus dans le tableau du Contrat d'API : une union de littéraux
 * devient un choix, un `boolean` une case, une `string` un champ. Les autres props (un élément,
 * une fonction, un tableau d'objets) n'ont pas de contrôle : le fichier du bac à sable du
 * Composant les déclare s'il le faut.
 */
function lireControles(rubriques: Rubrique[]): Controle[] {
  const tableau = rubriques
    .find((r) => r.titre === CONTRAT)
    ?.blocs.flatMap((b) => (b.type === 'tableau' ? [b.tableau] : []))
    .find((t) => ['Prop', 'Type', 'Défaut'].every((h) => t.entetes.includes(h)))
  if (!tableau) return []
  const [prop, type, defaut] = ['Prop', 'Type', 'Défaut'].map((h) => tableau.entetes.indexOf(h))
  return tableau.brut.flatMap((ligne): Controle[] => {
    const nom = ligne[prop ?? 0] ?? ''
    const sorte = (ligne[type ?? 0] ?? '').replace(/\\\|/g, '|').trim()
    const parDefaut = (ligne[defaut ?? 0] ?? '').trim()
    if (!/^[a-zA-Z][\w-]*$/.test(nom)) return []
    const litteral = LITTERAL.exec(parDefaut)?.[1]
    if (sorte === 'boolean') return [{ prop: nom, sorte: 'case', defaut: parDefaut === 'true' }]
    if (sorte === 'string')
      return [
        { prop: nom, sorte: 'champ', ...(litteral !== undefined ? { defaut: litteral } : {}) },
      ]
    const valeurs = sorte.split('|').map((v) => LITTERAL.exec(v.trim())?.[1])
    if (valeurs.length < 2 || valeurs.some((v) => v === undefined)) return []
    return [
      {
        prop: nom,
        sorte: 'choix',
        valeurs: valeurs as string[],
        ...(litteral !== undefined ? { defaut: litteral } : {}),
      },
    ]
  })
}

// --- L'inventaire ---------------------------------------------------------------------------------

/** Les couches d'un inventaire qui ont une Fiche, et leur sorte. Les Formes vivent dans `katalyx-doc`. */
const COUCHES: Record<string, Sorte> = { Composant: 'composant', Modèle: 'modele' }

const parNom = (a: Entree, b: Entree) => a.nom.localeCompare(b.nom, 'fr')

/**
 * Toutes les Fiches, rangées par partie puis par sorte et par nom, chaque groupe suivi de ses P2
 * de l'inventaire, « À venir », sans page.
 */
export function inventaire(doc: Doc): Entree[] {
  const ecrites: Entree[] = fiches(doc).map((f) => {
    const champs = frontMatter(f.contenu)?.champs ?? {}
    const slug = posix.basename(f.chemin, '.md')
    return {
      partie: f.partie,
      sorte: f.type,
      slug,
      nom: texte(champs, 'nom') ?? slug,
      statut: texte(champs, 'statut') ?? '',
      resume: analyseur(f.chemin, GITHUB).inline(texte(champs, 'resume') ?? ''),
      identifiants: liste(champs, 'identifiant'),
      adresse: adresseDe(f.partie, slug),
    }
  })
  const aVenir: Entree[] = DECLINAISONS.flatMap((partie) =>
    lireInventaire(doc, partie).entrees.flatMap((e) => {
      const sorte = COUCHES[e.couche]
      if (e.priorite !== 'P2' || !sorte) return []
      return [
        {
          partie,
          sorte,
          slug: nomDeFichier(e.nom),
          nom: e.nom,
          statut: 'À venir',
          resume: '',
          identifiants: e.identifiants,
        },
      ]
    }),
  )
  return PARTIES.flatMap((partie) =>
    SORTES.flatMap((sorte) => {
      const du = (liste: Entree[]) =>
        liste.filter((e) => e.partie === partie && e.sorte === sorte).sort(parNom)
      return [...du(ecrites), ...du(aVenir)]
    }),
  )
}

// --- Le Glossaire ---------------------------------------------------------------------------------

export interface Terme {
  section: string
  terme: string
  ancre: string
  /** La définition, en HTML. */
  definition: string
  /** La définition en texte seul : le survol d'une pastille de niveau. */
  enClair: string
  /** Les mots à éviter, en texte. */
  aEviter?: string
}

/** Les termes du `GLOSSARY.md` du dépôt, dans leur ordre, avec leur section. */
export function lireGlossaire(source: string): Terme[] {
  const termes: Terme[] = []
  const md = new Marked({ gfm: true })
  let section = ''
  let courant: (Terme & { lignes: string[] }) | undefined
  const clore = () => {
    if (!courant) return
    const { lignes, ...terme } = courant
    const brut = lignes.join(' ').trim()
    termes.push({
      ...terme,
      definition: md.parseInline(brut) as string,
      enClair: brut.replace(/[`*_]/g, ''),
    })
    courant = undefined
  }
  for (const ligne of source.split('\n')) {
    const titre = /^## (.+)$/.exec(ligne)
    const terme = /^\*\*(.+?)\*\*:\s*$/.exec(ligne)
    const eviter = /^_Avoid_:\s*(.*)$/.exec(ligne)
    if (titre) {
      clore()
      section = titre[1]?.trim() ?? ''
    } else if (terme) {
      clore()
      const nom = terme[1] ?? ''
      courant = { section, terme: nom, ancre: ancre(nom), definition: '', enClair: '', lignes: [] }
    } else if (eviter && courant) courant.aEviter = eviter[1]?.trim()
    else if (ligne.trim() === '') clore()
    else courant?.lignes.push(ligne.trim())
  }
  clore()
  return termes
}

/** Le premier paragraphe du Glossaire, sous son titre : ce qu'est le design system, en HTML. */
export function introductionDuGlossaire(source: string): string {
  const paragraphe = source
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p !== '' && !p.startsWith('#'))
  return new Marked({ gfm: true }).parseInline(paragraphe ?? '') as string
}
