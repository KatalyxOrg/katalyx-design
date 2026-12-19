// La doc du design system lue comme du texte (seam 2 de la spec #23) : les tests de cohérence
// lisent `docs/design-system/` à travers ce module, sans rien exécuter. Copié des garde-fous de
// Kather (`packages/design/garde-fous/doc.ts`), puis adapté au rangement par Déclinaison
// (ADR 0003) : `socle/`, `editorial/` et `produit/`, chacun avec ses Fiches et son `regles.md`.
import { type Dirent, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, posix } from 'node:path'

/** La racine de la doc, depuis la racine du dépôt. */
export const RACINE_DOC = 'docs/design-system'

// Turbopack ne donne pas `import.meta.dirname` au build du site, qui passe le dépôt à `lireDoc`.
export const DEPOT = import.meta.dirname === undefined ? '' : join(import.meta.dirname, '..')

export interface Doc {
  /** Les fichiers Markdown de la doc, par chemin POSIX relatif à `docs/design-system/`. */
  fichiers: Map<string, string>
  /**
   * Lit un fichier par son chemin POSIX depuis la racine du dépôt : `undefined` s'il n'existe pas,
   * une chaîne vide pour un dossier. Sert au skill, au paquet et aux plugins.
   */
  lire: (cheminDepot: string) => string | undefined
  /** Les fichiers d'un dossier du dépôt (noms seuls), vide s'il n'existe pas. */
  lister: (dossierDepot: string) => string[]
}

/** La doc du dépôt. Un dossier absent donne une doc vide : les tests passent dessus. */
export function lireDoc(depot = DEPOT): Doc {
  const fichiers = new Map<string, string>()
  const parcourir = (dossier: string) => {
    let entrees: Dirent[]
    try {
      entrees = readdirSync(join(depot, RACINE_DOC, dossier), { withFileTypes: true })
    } catch {
      return
    }
    for (const entree of entrees) {
      const chemin = dossier ? `${dossier}/${entree.name}` : entree.name
      if (entree.isDirectory()) parcourir(chemin)
      else if (entree.name.endsWith('.md'))
        fichiers.set(chemin, readFileSync(join(depot, RACINE_DOC, chemin), 'utf8'))
    }
  }
  parcourir('')
  return {
    fichiers,
    lire: (cheminDepot) => {
      const absolu = join(depot, cheminDepot)
      try {
        return statSync(absolu).isDirectory() ? '' : readFileSync(absolu, 'utf8')
      } catch {
        return undefined
      }
    },
    lister: (dossierDepot) => {
      try {
        return readdirSync(join(depot, dossierDepot)).sort()
      } catch {
        return []
      }
    },
  }
}

// --- Le rangement par Déclinaison -----------------------------------------------------------------

/** Les trois dossiers de la doc : le Socle et les deux Déclinaisons (ADR 0003). */
export const PARTIES = ['socle', 'editorial', 'produit'] as const
export type Partie = (typeof PARTIES)[number]
export type Declinaison = Exclude<Partie, 'socle'>
export const DECLINAISONS: readonly Declinaison[] = ['editorial', 'produit']

/** Le nom d'une partie dans une phrase. */
export const NOM_DE_PARTIE: Record<Partie, string> = {
  socle: 'le Socle',
  editorial: 'Éditorial',
  produit: 'Produit',
}

/** La partie d'un fichier de la doc, lue dans son chemin ; `undefined` à la racine de la doc. */
export function partieDe(chemin: string): Partie | undefined {
  const premier = chemin.split('/')[0] ?? ''
  return (PARTIES as readonly string[]).includes(premier) ? (premier as Partie) : undefined
}

// --- Fiches ---------------------------------------------------------------------------------------

export type TypeFiche = 'composant' | 'modele' | 'fondation'

export const STATUTS = ['Brouillon', 'Spécifiée', 'Prête', 'Dépréciée'] as const

/** Les statuts qui exigent toutes les rubriques remplies (définition du fini « Spécifiée »). */
export const STATUTS_FINIS = ['Spécifiée', 'Prête']

const FONDATION = [
  'Rôle',
  'Règles',
  'Échelle ou valeurs',
  'Accessibilité',
  'À faire / À éviter',
  'Jetons',
]

/**
 * Les rubriques fixes de chaque sorte de Fiche, dans leur ordre, par partie. Les Fondations sont
 * les mêmes partout (une Déclinaison peut avoir les siennes, pour ses rôles). Éditorial ajoute
 * « Impression » (les règles de saut de page) et décrit son « Balisage » ; Produit, son « Contrat
 * d'API ». Le Socle n'a ni Composant ni Modèle.
 */
/**
 * La rubrique d'une Fiche Éditoriale rendue sur le web (#109), juste après « Impression » : ce qui
 * change sur l'écran étroit, sous 48 rem.
 */
export const ECRAN_ETROIT = 'Écran étroit'

/** Les rubriques attendues d'une Fiche, selon sa partie, sa sorte et ses rendus. */
export function rubriquesAttendues(
  partie: Partie,
  type: TypeFiche,
  rendus: string[],
): string[] | undefined {
  const base = RUBRIQUES[partie][type]
  if (!base || partie !== 'editorial' || !rendus.includes('web')) return base
  return base.flatMap((r) => (r === 'Impression' ? [r, ECRAN_ETROIT] : [r]))
}

export const RUBRIQUES: Record<Partie, Partial<Record<TypeFiche, string[]>>> = {
  socle: { fondation: FONDATION },
  editorial: {
    fondation: FONDATION,
    composant: [
      'Usage',
      'Anatomie',
      'Variantes',
      'Comportement',
      'Impression',
      'Rédaction',
      'Accessibilité',
      'À faire / À éviter',
      'Jetons consommés',
      'Balisage',
    ],
    modele: [
      'Problème et usage',
      'Composition',
      'Disposition',
      'Impression',
      'Accessibilité',
      "Formes qui l'emploient",
      'À faire / À éviter',
    ],
  },
  produit: {
    fondation: FONDATION,
    composant: [
      'Usage',
      'Anatomie',
      'Variantes',
      'États',
      'Comportement',
      'Rédaction',
      'Accessibilité',
      'À faire / À éviter',
      'Jetons consommés',
      "Contrat d'API",
    ],
    modele: [
      'Problème et usage',
      'Composition',
      'Disposition',
      'Comportement',
      'Accessibilité',
      'Exemple',
      'À faire / À éviter',
    ],
  },
}

/** Les gabarits, et la sorte de Fiche dont ils donnent la forme. */
export const GABARITS: Record<string, { partie: Partie; type: TypeFiche }> = {
  'socle/_gabarits/fiche-fondation.md': { partie: 'socle', type: 'fondation' },
  'editorial/_gabarits/fiche-composant.md': { partie: 'editorial', type: 'composant' },
  'editorial/_gabarits/fiche-modele.md': { partie: 'editorial', type: 'modele' },
  'produit/_gabarits/fiche-composant.md': { partie: 'produit', type: 'composant' },
  'produit/_gabarits/fiche-modele.md': { partie: 'produit', type: 'modele' },
}

export const DOSSIERS: Record<string, TypeFiche> = {
  fondations: 'fondation',
  composants: 'composant',
  modeles: 'modele',
}

export interface Fiche {
  chemin: string
  partie: Partie
  type: TypeFiche
  contenu: string
}

/**
 * Les Fiches : tout `.md` de `<partie>/fondations/`, `<partie>/composants/` et `<partie>/modeles/`,
 * sauf les sommaires. Une Fiche rangée ailleurs est signalée par le test de la frontière.
 */
export function fiches(doc: Doc): Fiche[] {
  return [...doc.fichiers]
    .flatMap(([chemin, contenu]) => {
      const [premier, dossier, nom, ...reste] = chemin.split('/')
      const partie = partieDe(chemin)
      const type = dossier ? DOSSIERS[dossier] : undefined
      if (!partie || !premier || !type || !nom || reste.length > 0 || nom === 'README.md') return []
      return [{ chemin, partie, type, contenu }]
    })
    .sort((a, b) => a.chemin.localeCompare(b.chemin))
}

// --- Markdown -------------------------------------------------------------------------------------

/**
 * Le texte tel qu'un lecteur le voit : les blocs de code et les commentaires HTML sont effacés,
 * remplacés par des lignes vides pour garder les numéros de ligne.
 */
export function texteVisible(md: string): string {
  const sansCommentaires = md.replace(/<!--[\s\S]*?-->/g, (bloc) => bloc.replace(/[^\n]/g, ''))
  let cloture: string | undefined
  return sansCommentaires
    .split('\n')
    .map((ligne) => {
      const ouverture = /^\s*(```|~~~)/.exec(ligne)?.[1]
      if (cloture) {
        if (ouverture === cloture) cloture = undefined
        return ''
      }
      if (ouverture) {
        cloture = ouverture
        return ''
      }
      return ligne
    })
    .join('\n')
}

export type Champs = Record<string, string | string[]>

export interface FrontMatter {
  champs: Champs
  /** Le reste du fichier, précédé de lignes vides pour garder les numéros de ligne. */
  corps: string
}

/** Le front-matter YAML simple d'une Fiche (`cle: valeur`, listes `[a, b]` ou `- a`). */
export function frontMatter(md: string): FrontMatter | undefined {
  const lignes = md.split('\n')
  if (lignes[0]?.trim() !== '---') return undefined
  const fin = lignes.findIndex((ligne, i) => i > 0 && ligne.trim() === '---')
  if (fin < 0) return undefined
  const champs: Champs = {}
  let derniere: string | undefined
  for (const ligne of lignes.slice(1, fin)) {
    const element = /^\s+-\s+(.*)$/.exec(ligne)
    if (element && derniere) {
      const actuel = champs[derniere]
      champs[derniere] = [...(Array.isArray(actuel) ? actuel : []), valeurSimple(element[1] ?? '')]
      continue
    }
    const paire = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(ligne)
    if (!paire) continue
    const [, cle = '', brut = ''] = paire
    derniere = cle
    const valeur = brut.trim()
    if (valeur.startsWith('[') && valeur.endsWith(']'))
      champs[cle] = valeur
        .slice(1, -1)
        .split(',')
        .map(valeurSimple)
        .filter((v) => v !== '')
    else champs[cle] = valeur === '' ? [] : valeurSimple(valeur)
  }
  return { champs, corps: `${'\n'.repeat(fin + 1)}${lignes.slice(fin + 1).join('\n')}` }
}

function valeurSimple(brut: string): string {
  const v = brut.trim()
  return /^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v
}

/** Un champ du front-matter lu comme une liste (une valeur seule devient une liste d'un élément). */
export function liste(champs: Champs, cle: string): string[] {
  const valeur = champs[cle]
  if (valeur === undefined) return []
  return (Array.isArray(valeur) ? valeur : [valeur]).filter((v) => v !== '' && v !== '—')
}

export function texte(champs: Champs, cle: string): string | undefined {
  const valeur = champs[cle]
  return typeof valeur === 'string' ? valeur : undefined
}

export interface Rubrique {
  titre: string
  /** Numéro de ligne (à partir de 1) du titre. */
  ligne: number
  /** Le texte visible de la rubrique, sans son titre. */
  contenu: string
  /** Le premier numéro de ligne du contenu. */
  debut: number
}

/** Les rubriques (titres `## `) d'un texte Markdown, hors blocs de code et commentaires. */
export function rubriques(md: string): Rubrique[] {
  const resultat: Rubrique[] = []
  texteVisible(md)
    .split('\n')
    .forEach((ligne, i) => {
      const titre = /^## (.+?)\s*#*\s*$/.exec(ligne)?.[1]
      if (titre) resultat.push({ titre, ligne: i + 1, contenu: '', debut: i + 2 })
      else {
        const derniere = resultat.at(-1)
        if (derniere) derniere.contenu += `${ligne}\n`
      }
    })
  return resultat
}

export interface Tableau {
  entete: string[]
  lignes: { cellules: string[]; ligne: number }[]
  /** Numéro de ligne de l'en-tête. */
  ligne: number
}

/** Les tableaux GFM d'un texte (déjà débarrassé du code et des commentaires si besoin). */
export function tableaux(md: string, premiereLigne = 1): Tableau[] {
  const lignes = md.split('\n')
  const resultat: Tableau[] = []
  let i = 0
  while (i < lignes.length) {
    const entete = lignes[i] ?? ''
    const separation = lignes[i + 1] ?? ''
    if (entete.trim().startsWith('|') && /^\s*\|?\s*:?-{3,}/.test(separation)) {
      const tableau: Tableau = { entete: cellules(entete), lignes: [], ligne: i + premiereLigne }
      i += 2
      while (i < lignes.length && (lignes[i] ?? '').trim().startsWith('|')) {
        tableau.lignes.push({ cellules: cellules(lignes[i] ?? ''), ligne: i + premiereLigne })
        i++
      }
      resultat.push(tableau)
    } else i++
  }
  return resultat
}

function cellules(ligne: string): string[] {
  let corps = ligne.trim()
  if (corps.startsWith('|')) corps = corps.slice(1)
  if (corps.endsWith('|') && !corps.endsWith('\\|')) corps = corps.slice(0, -1)
  return corps.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))
}

/** Les mots entre accents graves d'une cellule ou d'une ligne : `` `a`, `b` `` → `['a', 'b']`. */
export function codes(texteBrut: string): string[] {
  return [...texteBrut.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '')
}

export interface LigneNommee {
  /** La cellule de chaque colonne attendue, par nom de colonne. */
  cellules: Record<string, string>
  ligne: number
}

export interface TableauxNommes {
  lignes: LigneNommee[]
  /** Les tableaux qui portent au moins deux colonnes attendues sans les porter toutes. */
  illisibles: { ligne: number; absentes: string[] }[]
}

/**
 * Les lignes des tableaux qui portent toutes les colonnes `attendues`, lues par nom de colonne :
 * l'ordre des colonnes et les colonnes en plus n'ont pas d'importance.
 */
export function tableauxNommes(md: string, attendues: string[], premiereLigne = 1): TableauxNommes {
  const resultat: TableauxNommes = { lignes: [], illisibles: [] }
  for (const t of tableaux(md, premiereLigne)) {
    const presentes = attendues.filter((nom) => t.entete.includes(nom))
    if (presentes.length < attendues.length) {
      if (presentes.length >= 2)
        resultat.illisibles.push({
          ligne: t.ligne,
          absentes: attendues.filter((nom) => !t.entete.includes(nom)),
        })
      continue
    }
    for (const { cellules, ligne } of t.lignes)
      resultat.lignes.push({
        cellules: Object.fromEntries(
          attendues.map((nom) => [nom, cellules[t.entete.indexOf(nom)] ?? '']),
        ),
        ligne,
      })
  }
  return resultat
}

/** Le nom de fichier d'une Fiche : le nom français en ASCII (« Zone de texte » → `zone-de-texte`). */
export function nomDeFichier(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** L'ancre qu'un titre reçoit sur GitHub (sans le suffixe des doublons). */
export function ancreDe(titre: string): string {
  return titre
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-')
}

/** Les ancres d'un fichier Markdown : ses titres, comme GitHub les numérote, et ses `id` explicites. */
export function ancresDe(md: string): Set<string> {
  const ancres = new Set<string>()
  const vues = new Map<string, number>()
  for (const ligne of texteVisible(md).split('\n')) {
    const titre = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(ligne)?.[1]
    if (!titre) continue
    const base = ancreDe(titre)
    const n = vues.get(base) ?? 0
    vues.set(base, n + 1)
    ancres.add(n === 0 ? base : `${base}-${n}`)
  }
  for (const [, id = ''] of md.matchAll(/\b(?:id|name)="([^"]+)"/g)) ancres.add(id.toLowerCase())
  return ancres
}

/** Résout un lien relatif depuis un fichier de la doc, en chemin POSIX depuis la racine du dépôt. */
export function resoudre(depuis: string, cible: string): string {
  return posix.normalize(posix.join(RACINE_DOC, posix.dirname(depuis), cible))
}

/**
 * Les liens d'un texte Markdown, hors code : liens directs `[t](cible)` et définitions de
 * référence `[f]: cible`, avec leur numéro de ligne.
 */
export function liens(md: string): { cible: string; ligne: number }[] {
  return texteVisible(md)
    .split('\n')
    .flatMap((ligne, i) => {
      const definition = /^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?/.exec(ligne)
      const sansCode = ligne.replace(/`[^`]*`/g, '')
      const cibles = definition
        ? [definition[2] ?? '']
        : [
            ...sansCode.matchAll(
              /\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g,
            ),
          ].map((m) => m[1] ?? '')
      return cibles.map((cible) => ({ cible, ligne: i + 1 }))
    })
}

/** Un lien vers un autre site (`https:`, `mailto:`…), qui ne se vérifie pas ici. */
export const estExterne = (cible: string) => /^[a-z][a-z0-9+.-]*:/i.test(cible)
