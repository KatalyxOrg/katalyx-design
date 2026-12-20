// Le contrat d'une Planche (glossaire : le rendu d'un Composant dans tous ses états, en clair et en
// sombre, qui sert de capture de référence dans ce dépôt ; récit 91). Un fichier `<id>.planche.tsx`
// de `planches/` exporte par défaut sa Planche : la construction du site (`construire.ts`) et la
// suite des captures (`captures/`) les trouvent seules. L'`id` est le nom de fichier de la Fiche.
// Le fichier exporte aussi ses Scènes (`scenes.ts`), que le `Rendu` de la Planche pose sur la grille
// à côté des états forcés, et que le site de documentation monte : une seule source pour les deux.
import type { ComponentType } from 'react'

/**
 * Un état qui flotte, capturé seul dans la fenêtre. À ne pas confondre avec les Scènes (glossaire),
 * les exemples nommés que la Planche exporte pour le site (`scenes.ts`).
 */
export interface Flottant {
  /** En kebab-case : il entre dans le nom de la capture (`fenetre-ouverte-sombre.png`). */
  nom: string
  /** Ce qui flotte au-dessus de l'écran (une Fenêtre, un Menu ouvert), capturé dans la fenêtre. */
  Rendu: ComponentType
  /** La largeur de la fenêtre, si ce n'est pas 1280 px : un écran étroit. */
  largeur?: number
}

export interface Planche {
  titre: string
  /** La Fiche que la Planche prouve, depuis `docs/design-system/`. */
  fiche: string
  /**
   * Chaque variante dans chaque état de la Fiche, capturés d'un bloc. Les états `:hover`,
   * `:focus-visible` et `:active` se demandent par `data-forcer` sur l'élément ; les autres passent
   * par les props.
   */
  Rendu?: ComponentType
  /** Les états qui flottent, chacun capturé seul dans la fenêtre de 1280 × 800. */
  flottants?: Flottant[]
}
