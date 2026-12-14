// La fusion des classes d'un Composant avec le `className` de l'appelant (ADR 0008) : tailwind-merge,
// réglé sur le pont `tailwind.css`. Sans ce réglage, il prendrait `text-corps` (une taille) et
// `text-texte` (une couleur) pour deux couleurs, et retirerait l'une des deux. Les noms suivent les
// rôles de `tokens/produit.tokens.json` ; un rôle ajouté au pont s'ajoute ici. Exporté (#50) : un
// Support qui compose ses propres éléments fusionne ses classes avec ce `cn`, jamais celui par
// défaut de tailwind-merge, et prend `focusRing` pour l'anneau de ses éléments interactifs.
import { extendTailwindMerge } from 'tailwind-merge'

const fusionner = extendTailwindMerge({
  override: {
    theme: {
      color: [
        'fond',
        'surface',
        'surface-relevee',
        'surface-flottante',
        'aplat',
        'sur-aplat',
        'texte',
        'texte-secondaire',
        'trait',
        'trait-controle',
        'trait-flottant',
        'voile',
        'accent',
        'sur-accent',
        'accent-texte',
        'selection',
        'focus',
        'erreur',
        'succes',
        'attention',
        'info',
        'transparent',
        'current',
        'inherit',
      ],
      text: ['legende', 'corps', 'chapo', 'titre-3', 'titre-2', 'titre-1', 'chiffre'],
      'font-weight': ['normale', 'demi-grasse', 'grasse'],
      font: ['titre', 'texte', 'code'],
      leading: ['serre', 'titre', 'sous-titre', 'corps'],
      tracking: ['titre', 'code'],
      radius: ['k'],
      shadow: ['flottant'],
      ease: ['entree', 'sortie'],
      animate: ['tourner'],
    },
  },
  extend: { theme: { spacing: ['controle', 'ligne', 'cible'] } },
})

/** Les classes du Composant, puis celles de l'appelant, qui gagnent en cas de conflit. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return fusionner(...classes)
}

/**
 * L'anneau de focus de Produit (Fiche Accessibilité) : `focus` en contour de `focus-epaisseur`,
 * décalé de `focus-decalage`, au clavier seulement et sans transition.
 */
export const focusRing =
  'focus-visible:outline-solid focus-visible:outline-(length:--k-focus-epaisseur) focus-visible:outline-offset-(--k-focus-decalage) focus-visible:outline-focus'
