// Les Composants Éditoriaux : la doc, le code du paquet et les exemples des Formes d'accord (récits
// 42 et 59, ADR 0016). Chaque Composant P1 de `editorial/inventaire.md` a sa feuille dans le paquet
// (`packages/design/doc/composants/<identifiant>.css`), et le paquet ne livre rien d'autre ; une
// feuille ne nomme que les classes de son Composant, ou celles d'un autre Composant P1 qu'elle
// accompagne ; le Balisage d'une Fiche et l'exemple d'une Forme n'emploient que des classes que le
// paquet définit (une Forme se fait avec les seuls Composants P1, récit 44) ; et chaque
// Composant et chaque Modèle P1 figure dans le document d'exemple d'au moins une Forme. Un Modèle
// se repère dans un exemple par `data-k-modele="<nom de sa Fiche>"` sur ce qui le compose.
import { type Doc, fiches, frontMatter, liste, nomDeFichier } from './doc.ts'
import { lireInventaire } from './inventaires.ts'

export const COMPOSANTS_DU_PAQUET = 'packages/design/doc/composants'
export const FORMES = 'skills/katalyx-doc/formes'
const FEUILLE_DU_DOCUMENT = 'packages/design/doc/document.css'
/** Les classes `k-` qui ne sont pas des Composants : la page fixe, posée par `katalyx-doc`. */
const HORS_COMPOSANTS = ['k-page']
/**
 * Les Composants que `katalyx-doc` injecte depuis un marqueur (#126, #127, #134) : un document ne les
 * écrit pas par leur classe, mais par leur attribut, que l'exemple d'une Forme montre.
 */
const INJECTES: Record<string, string> = {
  'k-illustration': 'data-k-illustration',
  'k-motif': 'data-k-motif',
  'k-clavier': 'data-k-clavier',
}

const bloc = (classe: string) => classe.replace(/(__|--).*$/, '')

/** Les classes `k-` définies par une feuille (en sélecteur). */
const classesDefinies = (css: string) =>
  new Set(
    [...css.matchAll(/\.(k-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)].map((m) => m[1] ?? ''),
  )

/** Les classes `k-` employées par du HTML (`class="…"`). */
const classesEmployees = (html: string) =>
  new Set(
    [...html.matchAll(/\bclass="([^"]*)"/g)]
      .flatMap((m) => (m[1] ?? '').split(/\s+/))
      .filter((c) => c.startsWith('k-')),
  )

/** Le texte brut d'une rubrique `## titre` (blocs de code compris), jusqu'à la rubrique suivante. */
function rubriqueBrute(md: string, titre: string): string {
  const lignes = md.split('\n')
  const debut = lignes.findIndex((l) => l.trim() === `## ${titre}`)
  if (debut < 0) return ''
  const fin = lignes.findIndex((l, i) => i > debut && /^## /.test(l))
  return lignes.slice(debut + 1, fin < 0 ? undefined : fin).join('\n')
}

/**
 * Les Composants dont l'orange est un fond (« Où va quoi » d'`editorial/regles.md`, ADR 0021). En
 * grand, le Disque (intercalaire, phrase-clé, chiffre décisif) ; en petit, le Billet, la barre
 * décisive, les repères, la bande diagonale, un numéro ou une étiquette.
 */
const ORANGE_EN_FOND = [
  'k-disque',
  'k-chiffres',
  'k-billet',
  'k-barres',
  'k-puces',
  'k-surtitre',
  'k-schema',
  'k-bandeau',
  'k-panneau',
  'k-colonnes',
  'k-feuilles',
  'k-etapes',
  'k-grille',
  'k-section',
  'k-comparaison',
  'k-diffusion',
]
/** Les Composants dont un bloc en recouvre un autre : eux seuls prennent l'ombre des documents. */
const OMBRE_DU_RECOUVREMENT = [
  'k-feuilles',
  'k-cartouche',
  'k-couverture',
  'k-figure',
  'k-phrase',
  'k-comparaison',
  'k-schema',
]
/** Le Disque, celui d'un numéro ou d'un chiffre décisif : des ronds entiers (`50%`), jamais un coin arrondi. */
const RONDS = [
  'k-disque',
  'k-feuilles',
  'k-etapes',
  'k-grille',
  'k-section',
  'k-chiffres',
  'k-schema',
]

/**
 * Les règles d'`editorial/regles.md` que la feuille du paquet peut tenir par construction : la
 * relecture les juge dans un document, ce test dans le code livré.
 */
function reglesDeLaFeuille(chemin: string, id: string, css: string): string[] {
  const fautes: string[] = []
  for (const [, propriete = '', valeur = ''] of css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)) {
    const declaration = `« ${propriete}: ${valeur.trim()} »`
    const faute = (regle: string, suite = '') =>
      fautes.push(`${chemin} : ${regle} : ${declaration}${suite}`)
    const recouvre =
      propriete === 'box-shadow' &&
      valeur.trim() === 'var(--k-ombre-recouvrement)' &&
      OMBRE_DU_RECOUVREMENT.includes(id)
    if (/^(box-shadow|text-shadow)$/.test(propriete) && valeur.trim() !== 'none' && !recouvre)
      faute('ombre-editorial')
    else if (/drop-shadow\(/.test(valeur)) faute('ombre-editorial')
    const rond = valeur.trim() === '50%' && RONDS.includes(id)
    if (/radius$/.test(propriete) && !/^(0|var\(--k-rayon\))$/.test(valeur.trim()) && !rond)
      faute('rayon-editorial')
    if (/^list-style(-type)?$/.test(propriete) && /\b(disc|circle)\b/.test(valeur))
      faute('puces-rondes')
    if (
      /^border-(left|inline-start)$/.test(propriete) &&
      !/var\(--k-(trait|sur-accent)\)|^0$/.test(valeur.trim())
    )
      faute('filet-gauche-pastel')
    if (/^background(-color)?$/.test(propriete) && /var\(--k-accent\)/.test(valeur))
      if (!ORANGE_EN_FOND.includes(id))
        faute('aplat-orange-diapo', ' hors des emplois que nomme editorial/regles.md')
  }
  return fautes
}

/**
 * `exemplesAVenir` : les Composants P1 (par leur identifiant) et les Modèles P1 (par le nom de leur
 * Fiche) qu'aucun exemple de Forme ne montre encore (`coherence/a-venir.ts`).
 */
export function verifierComposantsEditoriaux(doc: Doc, exemplesAVenir: string[] = []): string[] {
  const inventaire = 'editorial/inventaire.md'
  const { contenu, entrees } = lireInventaire(doc, 'editorial')
  if (contenu === undefined) return []
  const fautes: string[] = []
  const p1 = entrees.filter((e) => e.priorite === 'P1')
  const composants = p1.filter((e) => e.couche === 'Composant')
  const identifiants = new Set(composants.flatMap((e) => e.identifiants))

  // Une feuille par Composant P1, et aucune autre.
  const feuilles = doc.lister(COMPOSANTS_DU_PAQUET).filter((f) => f.endsWith('.css'))
  for (const e of composants)
    for (const id of e.identifiants)
      if (!feuilles.includes(`${id}.css`))
        fautes.push(
          `${inventaire}:${e.ligne} : le Composant P1 « ${e.nom} » n’a pas de feuille ${COMPOSANTS_DU_PAQUET}/${id}.css`,
        )
  const definies = new Set<string>(classesDefinies(doc.lire(FEUILLE_DU_DOCUMENT) ?? ''))
  for (const fichier of feuilles) {
    const chemin = `${COMPOSANTS_DU_PAQUET}/${fichier}`
    const id = fichier.replace(/\.css$/, '')
    if (!identifiants.has(id)) {
      fautes.push(
        `${chemin} : « ${id} » n’est pas un Composant P1 de ${inventaire} : le paquet ne livre que des P1`,
      )
      continue
    }
    const css = doc.lire(chemin) ?? ''
    for (const classe of classesDefinies(css)) {
      definies.add(classe)
      const b = bloc(classe)
      if (b !== id && !identifiants.has(b) && !HORS_COMPOSANTS.includes(b))
        fautes.push(`${chemin} : classe « ${classe} » : ni ${id} ni un autre Composant P1`)
    }
    fautes.push(...reglesDeLaFeuille(chemin, id, css))
  }

  // Le Balisage des Fiches n'emploie que des classes du paquet.
  for (const f of fiches(doc).filter((f) => f.partie === 'editorial' && f.type === 'composant')) {
    const champs = frontMatter(f.contenu)?.champs ?? {}
    // Une Fiche dont le Composant n'a pas de feuille est déjà signalée par l'inventaire.
    if (!liste(champs, 'identifiant').some((id) => feuilles.includes(`${id}.css`))) continue
    for (const classe of classesEmployees(rubriqueBrute(f.contenu, 'Balisage')))
      if (!definies.has(classe) && !HORS_COMPOSANTS.includes(classe))
        fautes.push(
          `${f.chemin} : le Balisage emploie « ${classe} », que la feuille du paquet ne définit pas`,
        )
  }

  // Un exemple de Forme n'emploie que les classes du paquet : les seuls Composants P1 (récit 44).
  const parForme = doc
    .lister(FORMES)
    .map((forme) => ({
      chemin: `${FORMES}/${forme}/exemple.html`,
      html: doc.lire(`${FORMES}/${forme}/exemple.html`),
    }))
    .filter((e): e is { chemin: string; html: string } => e.html !== undefined)
  // Un Composant P1 sans feuille est déjà signalé par l'inventaire.
  const sansFeuille = (classe: string) =>
    identifiants.has(bloc(classe)) && !feuilles.includes(`${bloc(classe)}.css`)
  for (const { chemin, html } of parForme)
    for (const classe of [...classesEmployees(html)].sort())
      if (!definies.has(classe) && !HORS_COMPOSANTS.includes(classe) && !sansFeuille(classe))
        fautes.push(`${chemin} : « ${classe} » n’est pas une classe des Composants du paquet`)

  // Chaque Composant et chaque Modèle P1 figure dans un exemple de Forme.
  const exemples = parForme.map((e) => e.html).join('\n')
  const employees = classesEmployees(exemples)
  for (const [id, marqueur] of Object.entries(INJECTES))
    if (new RegExp(`\\s${marqueur}\\b`).test(exemples)) employees.add(id)
  for (const e of composants)
    for (const id of e.identifiants) {
      const aVenir = exemplesAVenir.includes(id)
      if (!employees.has(id) && !aVenir)
        fautes.push(
          `${inventaire}:${e.ligne} : « ${e.nom} » (${id}) ne figure dans aucun exemple de ${FORMES}/`,
        )
      else if (employees.has(id) && aVenir)
        fautes.push(
          `${inventaire}:${e.ligne} : « ${e.nom} » (${id}) figure dans un exemple : le retirer de EXEMPLES_A_VENIR (coherence/a-venir.ts)`,
        )
    }
  // Un Modèle du seul web (#109) n'a pas de Forme : katalyx.fr le montre, pas katalyx-doc.
  const duSeulWeb = (e: { cibles: string[] }) =>
    e.cibles.length > 0 && e.cibles.every((c) => c === 'web')
  for (const e of p1.filter((e) => e.couche === 'Modèle' && !duSeulWeb(e))) {
    const modele = nomDeFichier(e.nom)
    const montre = exemples.includes(`data-k-modele="${modele}"`)
    const aVenir = exemplesAVenir.includes(modele)
    if (!montre && !aVenir)
      fautes.push(
        `${inventaire}:${e.ligne} : le Modèle « ${e.nom} » ne figure dans aucun exemple (data-k-modele="${modele}")`,
      )
    else if (montre && aVenir)
      fautes.push(
        `${inventaire}:${e.ligne} : le Modèle « ${e.nom} » figure dans un exemple : le retirer de EXEMPLES_A_VENIR (coherence/a-venir.ts)`,
      )
  }
  return fautes
}
