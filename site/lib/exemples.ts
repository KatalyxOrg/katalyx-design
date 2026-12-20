// Les exemples d'une page, lus au build (spec #117, récits 35 à 41 et 45 à 48) : la scène qu'une
// balise cite, son titre et son code, extraits du source de la Planche ou de l'exemple de Modèle
// (`planches/scenes.ts`) ; le bac à sable d'un Composant, déclaré dans `site/bacs/` ; le fragment
// `k-` qu'une balise d'une Fiche Éditoriale cite (`site/fragments/`), et les Formes dont le document
// d'exemple emploie un élément Éditorial.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fichiersDeScenes, lireScenes, type SceneLue } from '../../planches/scenes.ts'
import avis from '../bacs/avis.tsx'
import type { Bac } from '../bacs/bac.ts'
import barreDeProgression from '../bacs/barre-de-progression.tsx'
import bouton from '../bacs/bouton.tsx'
import caseACocher from '../bacs/case-a-cocher.tsx'
import champ from '../bacs/champ.tsx'
import choixSegmente from '../bacs/choix-segmente.tsx'
import choixUnique from '../bacs/choix-unique.tsx'
import etatVide from '../bacs/etat-vide.tsx'
import etiquette from '../bacs/etiquette.tsx'
import statut from '../bacs/statut.tsx'
import zoneDeTexte from '../bacs/zone-de-texte.tsx'
import {
  type FormeLue,
  type FragmentLu,
  fichierDeFragments,
  formesQuiEmploient,
  lireFragments,
} from './fragments.ts'

const DEPOT = join(process.cwd(), '..')

/** L'adresse du cadre Produit (`site/cadres/`), servi tel quel dans l'export. */
export const CADRE_PRODUIT = '/cadres/produit/'
/** L'adresse du cadre Éditorial, et de ses documents d'exemple des Formes (`formes/<forme>.html`). */
export const CADRE_EDITORIAL = '/cadres/editorial/'

/** Les bacs à sable, par nom de Fiche : chaque fichier de `site/bacs/`. */
const BACS: Record<string, Bac> = {
  avis,
  'barre-de-progression': barreDeProgression,
  bouton,
  'case-a-cocher': caseACocher,
  champ,
  'choix-segmente': choixSegmente,
  'choix-unique': choixUnique,
  'etat-vide': etatVide,
  etiquette,
  statut,
  'zone-de-texte': zoneDeTexte,
}

export const bacDe = (slug: string): Bac | undefined => BACS[slug]

export interface ExempleLu extends SceneLue {
  composant: string
  /** Un exemple de Modèle, montré assemblé, pleine page. */
  modele: boolean
}

function lire(fichier: string): string | undefined {
  try {
    return readFileSync(join(DEPOT, fichier), 'utf8')
  } catch {
    return undefined
  }
}

const lus = new Map<string, { scenes: SceneLue[]; modele: boolean }>()

/** La scène qu'une balise cite ; le contrôle `exemples` garantit qu'elle existe. */
export function exempleDe(composant: string, scene: string): ExempleLu {
  let fichier = lus.get(composant)
  if (!fichier) {
    // Une Planche d'abord, puis l'exemple d'un Modèle de la page de démonstration.
    const [planche, modele] = fichiersDeScenes(composant).map(lire)
    fichier = { scenes: lireScenes(planche ?? modele ?? ''), modele: planche === undefined }
    lus.set(composant, fichier)
  }
  const trouvee = fichier.scenes.find((s) => s.nom === scene)
  if (!trouvee) throw new Error(`exemple ${composant}:${scene} : aucune scène de ce nom`)
  return { ...trouvee, composant, modele: fichier.modele }
}

const fragmentsLus = new Map<string, FragmentLu[]>()

/** Le fragment qu'une balise cite ; le contrôle `exemples` garantit qu'il existe. */
export function fragmentDe(composant: string, scene: string): FragmentLu {
  let fragments = fragmentsLus.get(composant)
  if (!fragments) {
    fragments = lireFragments(lire(fichierDeFragments(composant)) ?? '')
    fragmentsLus.set(composant, fragments)
  }
  const trouve = fragments.find((f) => f.nom === scene)
  if (!trouve) throw new Error(`exemple ${composant}:${scene} : aucun fragment de ce nom`)
  return trouve
}

const DOSSIER_DES_FORMES = 'skills/katalyx-doc/formes'

/** Les Formes et leur document d'exemple ; le nom vient du titre de leur `forme.md`. */
const FORMES: FormeLue[] = readdirSync(join(DEPOT, DOSSIER_DES_FORMES))
  .sort()
  .filter((id) => existsSync(join(DEPOT, DOSSIER_DES_FORMES, id, 'exemple.html')))
  .map((id) => ({
    id,
    nom:
      /^# Forme : (.+)$/m.exec(lire(`${DOSSIER_DES_FORMES}/${id}/forme.md`) ?? '')?.[1]?.trim() ??
      id,
    html: lire(`${DOSSIER_DES_FORMES}/${id}/exemple.html`) ?? '',
  }))

export interface FormeEmployante {
  nom: string
  /** Le document d'exemple, servi par le cadre Éditorial. */
  adresse: string
}

/** Les Formes dont le document d'exemple emploie un Composant ou un Modèle Éditorial (récit 48). */
export function formesDe(element: {
  sorte: string
  slug: string
  identifiants: string[]
}): FormeEmployante[] {
  const ids = formesQuiEmploient(element, FORMES)
  return FORMES.filter((f) => ids.includes(f.id)).map((f) => ({
    nom: f.nom,
    adresse: `${CADRE_EDITORIAL}formes/${f.id}.html`,
  }))
}
