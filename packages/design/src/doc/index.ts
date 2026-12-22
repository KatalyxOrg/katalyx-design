// L'export serveur `@katalyx/design/doc` (#80) : le rendu de `katalyx-doc`, appelé depuis un
// serveur sur un HTML reçu en mémoire. Les mêmes treize vérifications que la commande, sans option
// pour en désactiver une ; le PDF revient en octets, rien n'est écrit hors du dossier temporaire
// propre à chaque appel. Chromium (celui de `playwright-core`) et poppler doivent être installés
// sur la machine (README). `lancerNavigateur` donne le même Chromium à un Support qui imprime
// d'autres PDF que des documents Éditoriaux (#102).
import { corrigerLesEspaces } from './corriger.ts'
import { rendreEnMemoire } from './rendre.ts'
import type { Faute, Verification } from './verifications.ts'

export type { Browser } from 'playwright-core'
export { lancerNavigateur, NavigateurIntrouvable } from './navigateur.ts'
export type { Etat, Faute, Passage, Verification } from './verifications.ts'

export interface DocumentARendre {
  /** Le document Éditorial : un HTML autonome, avec `<head>`, `<title>` et `lang`. */
  html: string
  /** Le nom du document (`cahier-des-charges`), sans extension. */
  nom: string
  /**
   * Pose d'abord dans le HTML reçu les espaces insécables qui manquent (avant « ; : ! ? », dans les
   * guillemets, dans les nombres), comme `katalyx-doc --corriger`. Désactivé par défaut.
   */
  corriger?: boolean
}

interface Commun {
  /** Les treize vérifications, dans l'ordre de l'ADR 0010 ; une faute porte son `passage`. */
  verifications: Verification[]
  /** Les espaces insécables posées par `corriger`, s'il a été demandé. */
  corrections?: number
  /**
   * Les avertissements Reflex d’une présentation (une diapositive trop dense, trop de diapositives
   * du même Modèle à la suite, #97 ; trop de Tableaux ou de dessins, #125) : ils ne bloquent
   * jamais le rendu.
   */
  avertissements: Faute[]
}

export type DocumentRendu =
  | (Commun & {
      ok: true
      /** Le HTML livré : feuille, Composants et polices du paquet embarqués. */
      html: string
      /** Le PDF, prêt à envoyer. */
      pdf: Uint8Array
      pages: number
    })
  | (Commun & {
      ok: false
      /**
       * Une entrée hors contrat (sans `<head>`, sans `<title>`, format, logo, illustration ou état du Clavier
       * inconnus) ou un outil
       * manquant (Chromium, poppler) : aucune vérification n'a pu se faire.
       */
      erreur?: string
    })

/** Rend un document Éditorial : le HTML livré et son PDF, si les treize vérifications passent. */
export async function rendreDocument({
  html,
  nom,
  corriger = false,
}: DocumentARendre): Promise<DocumentRendu> {
  let texte = html
  let corrections: number | undefined
  if (corriger) {
    const corrige = corrigerLesEspaces(texte)
    corrections = corrige.nombre
    texte = corrige.html
  }
  const avecCorrections = corrections === undefined ? {} : { corrections }
  const rendu = await rendreEnMemoire(texte, { nom })
  if (rendu.ok)
    return {
      ok: true,
      verifications: rendu.verifications,
      avertissements: rendu.avertissements,
      html: rendu.html,
      pdf: rendu.pdf,
      pages: rendu.pages,
      ...avecCorrections,
    }
  return {
    ok: false,
    verifications: rendu.verifications,
    avertissements: rendu.avertissements,
    ...(rendu.erreur === undefined ? {} : { erreur: rendu.erreur }),
    ...avecCorrections,
  }
}
