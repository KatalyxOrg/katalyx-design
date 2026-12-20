// Les exemples d'une page, lus au build (spec #117, récits 35 à 41) : la scène qu'une balise cite,
// son titre et son code, extraits du source de la Planche ou de l'exemple de Modèle (`planches/
// scenes.ts`) ; et le bac à sable d'un Composant, déclaré dans `site/bacs/`.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fichiersDeScenes, lireScenes, type SceneLue } from '../../planches/scenes.ts'
import avis from '../bacs/avis.tsx'
import type { Bac } from '../bacs/bac.ts'
import barreDeProgression from '../bacs/barre-de-progression.tsx'
import bouton from '../bacs/bouton.tsx'
import caseACocher from '../bacs/case-a-cocher.tsx'
import champ from '../bacs/champ.tsx'
import etatVide from '../bacs/etat-vide.tsx'
import etiquette from '../bacs/etiquette.tsx'
import statut from '../bacs/statut.tsx'
import zoneDeTexte from '../bacs/zone-de-texte.tsx'

const DEPOT = join(process.cwd(), '..')

/** L'adresse du cadre Produit (`site/cadres/`), servi tel quel dans l'export. */
export const CADRE_PRODUIT = '/cadres/produit/'

/** Les bacs à sable, par nom de Fiche : chaque fichier de `site/bacs/`. */
const BACS: Record<string, Bac> = {
  avis,
  'barre-de-progression': barreDeProgression,
  bouton,
  'case-a-cocher': caseACocher,
  champ,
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
