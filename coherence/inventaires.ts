// Les inventaires des Déclinaisons sont la source de la liste (récit 23, ADR 0013 et 0016). Chaque
// en-tête de Fiche de Composant ou de Modèle suit sa ligne d'inventaire ; chaque P1 a sa Fiche, sauf
// celles que les tickets n'ont pas encore écrites (`a-venir.ts`) ; aucune Fiche n'existe pour une P2
// ou une P3. Les Formes d'Éditorial sont inventoriées sans Fiche : elles vivent dans le skill
// `katalyx-doc`. Sans inventaire, la doc est prête à en recevoir un. Copié des garde-fous de Kather
// (`en-tetes.ts`), puis adapté aux deux Déclinaisons.
import {
  codes,
  DECLINAISONS,
  type Declinaison,
  type Doc,
  fiches,
  frontMatter,
  liste,
  nomDeFichier,
  tableauxNommes,
  texte,
  texteVisible,
} from './doc.ts'

interface Colonnes {
  /** La colonne propre à la Déclinaison : Plateformes (Produit) ou Rendus (Éditorial). */
  cible: { colonne: string; champ: string; mot: string; valeurs: string[] }
  oranges: string[]
  couches: Record<string, string | undefined>
}

const COLONNES: Record<Declinaison, Colonnes> = {
  produit: {
    cible: {
      colonne: 'Plateformes',
      champ: 'plateformes',
      mot: 'plateforme',
      valeurs: ['react', 'flutter'],
    },
    oranges: ['action', 'sélection', 'focus', '—'],
    couches: { Composant: 'composants', Modèle: 'modeles' },
  },
  editorial: {
    cible: {
      colonne: 'Rendus',
      champ: 'rendus',
      mot: 'rendu',
      valeurs: ['écran', 'A4', 'diapo', 'web'],
    },
    oranges: ['chiffre', 'repère', '—'],
    couches: { Composant: 'composants', Modèle: 'modeles', Forme: undefined },
  },
}

const PRIORITES = ['P1', 'P2', 'P3']
const entete = (d: Declinaison) => [
  'Couche',
  'Nom',
  'Identifiant',
  COLONNES[d].cible.colonne,
  'Priorité',
  'Orange',
  'Remplace',
]

export interface Entree {
  couche: string
  nom: string
  identifiants: string[]
  cibles: string[]
  priorite: string
  orange: string
  ligne: number
}

const separer = (cellule: string) =>
  cellule
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '' && s !== '—')

const memes = (a: string[], b: string[]) => [...a].sort().join('|') === [...b].sort().join('|')

/** Les entrées de l'inventaire d'une Déclinaison, et ses tableaux illisibles. */
export function lireInventaire(doc: Doc, d: Declinaison) {
  const contenu = doc.fichiers.get(`${d}/inventaire.md`)
  const lus = tableauxNommes(texteVisible(contenu ?? ''), entete(d))
  const entrees: Entree[] = lus.lignes.map(({ cellules: c, ligne }) => ({
    couche: c.Couche ?? '',
    nom: c.Nom ?? '',
    identifiants: codes(c.Identifiant ?? ''),
    cibles: separer(c[COLONNES[d].cible.colonne] ?? ''),
    priorite: c['Priorité'] ?? '',
    orange: c.Orange ?? '',
    ligne,
  }))
  return { contenu, entrees, illisibles: lus.illisibles }
}

function verifierDeclinaison(doc: Doc, d: Declinaison, aVenir: readonly string[]): string[] {
  const fichier = `${d}/inventaire.md`
  const { cible, oranges, couches } = COLONNES[d]
  const { contenu, entrees, illisibles } = lireInventaire(doc, d)
  const fautes = illisibles.map(
    ({ ligne, absentes }) =>
      `${fichier}:${ligne} : tableau d’inventaire illisible, colonnes absentes : ${absentes.join(', ')}`,
  )
  const chemin = (e: Entree) =>
    `${d}/${couches[e.couche] ?? 'composants'}/${nomDeFichier(e.nom)}.md`
  const aFiche = (e: Entree) => couches[e.couche] !== undefined

  const parNom = new Map<string, Entree>()
  for (const e of entrees) {
    const ici = `${fichier}:${e.ligne}`
    const premiere = parNom.get(e.nom)
    if (premiere) fautes.push(`${ici} : « ${e.nom} » déjà inscrit à la ligne ${premiere.ligne}`)
    else parNom.set(e.nom, e)
    if (!(e.couche in couches))
      fautes.push(`${ici} : couche « ${e.couche} » inconnue (${Object.keys(couches).join(', ')})`)
    if (!PRIORITES.includes(e.priorite))
      fautes.push(`${ici} : priorité « ${e.priorite} » inconnue (P1, P2, P3)`)
    for (const v of e.cibles.filter((v) => !cible.valeurs.includes(v)))
      fautes.push(`${ici} : ${cible.mot} « ${v} » inconnu (${cible.valeurs.join(', ')})`)
    if (!oranges.includes(e.orange))
      fautes.push(`${ici} : orange « ${e.orange} » inconnu (${oranges.join(', ')})`)
  }

  const ecrites = new Set<string>()
  for (const f of fiches(doc).filter((f) => f.partie === d && f.type !== 'fondation')) {
    const champs = frontMatter(f.contenu)?.champs ?? {}
    const nom = texte(champs, 'nom') ?? ''
    const e = parNom.get(nom)
    if (!e) {
      fautes.push(`${f.chemin} : « ${nom} » absent de ${fichier}`)
      continue
    }
    ecrites.add(nom)
    if (e.priorite !== 'P1') {
      fautes.push(
        `${f.chemin} : « ${nom} » est ${e.priorite} dans ${fichier} (ligne ${e.ligne}) : pas de Fiche pour une P2 ou une P3`,
      )
      continue
    }
    if (f.chemin !== chemin(e)) {
      fautes.push(`${f.chemin} : la Fiche « ${nom} » doit s’appeler ${chemin(e)}`)
      continue
    }
    const source = `(${fichier}:${e.ligne})`
    const comparer = (champ: string, trouve: string[], attendu: string[]) => {
      if (!memes(trouve, attendu))
        fautes.push(
          `${f.chemin} : ${champ} « ${trouve.join(', ')} » au lieu de « ${attendu.join(', ')} » ${source}`,
        )
    }
    comparer('identifiant', liste(champs, 'identifiant'), e.identifiants)
    comparer(cible.champ, liste(champs, cible.champ), e.cibles)
    comparer('orange', [texte(champs, 'orange') ?? ''], [e.orange])
  }

  for (const e of entrees.filter((e) => e.priorite === 'P1' && aFiche(e) && !ecrites.has(e.nom)))
    if (!aVenir.includes(e.nom))
      fautes.push(`${fichier}:${e.ligne} : « ${e.nom} » est P1 mais ${chemin(e)} n’existe pas`)
  // Sans inventaire, la doc est encore vide : les Fiches à venir ne se comparent à rien.
  for (const nom of contenu === undefined ? [] : aVenir) {
    const e = parNom.get(nom)
    if (e && ecrites.has(nom))
      fautes.push(
        `${chemin(e)} : la Fiche existe, retirer « ${nom} » de FICHES_A_VENIR.${d} (coherence/a-venir.ts)`,
      )
    else if (e?.priorite !== 'P1' || !aFiche(e))
      fautes.push(`coherence/a-venir.ts : « ${nom} » n’est pas une P1 à Fiche de ${fichier}`)
  }
  return fautes
}

export function verifierInventaires(
  doc: Doc,
  aVenir: Readonly<Record<Declinaison, readonly string[]>>,
): string[] {
  return DECLINAISONS.flatMap((d) => verifierDeclinaison(doc, d, aVenir[d]))
}
