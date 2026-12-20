// Le bac à sable d'un Composant Produit (spec #117, récits 35 et 36) : ses contrôles viennent du
// tableau du Contrat d'API de la Fiche (une union de littéraux devient un choix, un `boolean` une
// case, une `string` un champ). Un fichier `<id>.tsx` de ce dossier, au nom de la Fiche, déclare ce
// qui ne s'en déduit pas ; un Composant sans fichier n'a pas de bac à sable (la Table, la Barre
// latérale), et garde ses exemples fixes.
import type { ReactElement } from 'react'

/** Une prop qui reçoit un élément (une icône), réglée par une case : posée ou non. */
export interface Element {
  /** Le libellé de la case. */
  libelle: string
  element: ReactElement
  /** L'élément tel qu'il s'écrit, et ce qu'il importe. */
  code: string
  module: string
  noms: string[]
}

export interface Bac {
  /** Le Composant exporté par `@katalyx/design/react`. */
  composant: string
  /** Les enfants, un texte réglé par un champ « Libellé ». Sans eux, le Composant se ferme seul. */
  enfants?: string
  /** Les valeurs de départ des contrôles, quand elles s'écartent du défaut de la Fiche. */
  depart?: Record<string, string | boolean>
  /**
   * Les props qu'aucun contrôle ne règle mais que le Composant exige (`value`, les `options` d'un
   * Choix) : toujours écrites.
   */
  fixes?: Record<string, Litteral>
  /** Les props d'élément, chacune réglée par une case. */
  elements?: Record<string, Element>
  /** Les props du Contrat qui n'ont pas leur place dans le bac à sable (un `type`, un `id`). */
  ignorer?: string[]
}

/** Une valeur qui s'écrit en littéral dans le code : un texte, un nombre, un tableau d'objets. */
export type Litteral = string | number | boolean | Litteral[] | { [cle: string]: Litteral }

/** Les props d'un bac à sable, telles que la page les envoie au cadre : des valeurs simples. */
export type Valeurs = Record<string, string | number | boolean>

/** La scène du bac à sable, réservée : aucune scène d'une Planche ne porte ce nom. */
export const BAC_A_SABLE = 'bac-a-sable'

/** Le libellé du Composant : la prop `children` d'un Contrat, ou les enfants qu'un bac déclare. */
export const ENFANTS = 'children'

/** Le Contrat de la Fiche, à jamais réglé par un contrôle : la mise en page et le DOM. */
export const JAMAIS = ['className', 'id', 'ref', 'render', 'as']
