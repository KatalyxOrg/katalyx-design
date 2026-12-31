---
nom: Icônes
statut: Prête
resume: Lucide comme seul jeu d'icônes, son trait, ses trois tailles, et quand une icône a le droit d'être là.
---

# Icônes

## Rôle

Les Icônes fixent le jeu d'icônes de Katalyx : **Lucide**, pris tel quel, sans le redessiner, pour les deux Déclinaisons (ADR 0012). Le trait est de 2, avec les extrémités arrondies d'origine. Trois tailles : 16, 20 et 24 px.

- **Dans Produit**, une icône accompagne un libellé ou fait un bouton à elle seule, avec un nom accessible.
- **Dans Éditorial**, une icône a une **fonction** : menu, lien externe, téléchargement. Elle ne décore jamais une liste, une carte ou un titre ; le carré orange reste la seule puce.
- Le paquet ne redistribue aucune icône, sauf `user`, que `katalyx-doc` répète pour dire la taille d'un groupe dans un document : Lucide est une peer dependency de `@katalyx/design/react`, et un Support Éditorial le prend directement (ADR 0014).

Les valeurs sont fixées par l'ADR 0012 ; rien n'est à arbitrer.

## Règles

- **Règle** · Floor · lint `emoji-comme-icone` : aucun émoji en guise d'icône.
- **Règle** · Floor · relecture `icone-decorative` : une icône est décorative ; le nom accessible est porté par son contrôle.
- **Règle** · Floor · lint `bouton-icone-sans-nom` : un bouton fait d'une seule icône porte un nom accessible.
- **Règle** · Reflex · lint `icone-sur-pastille` : aucune icône posée sur une pastille orange clair.
- **Règle** · Reflex · relecture `icones-hors-lucide` : un seul jeu, Lucide.
- **Règle** · Reflex · relecture : dans Éditorial, une icône a une fonction ; jamais au-dessus d'un titre ni devant chaque puce.
- **Règle** · Reflex · relecture : le trait est de 2, jamais réglé à la main (le prototype Produit le dessine à 1,75, PR:l.78 : ce n'est pas la référence).

## Échelle ou valeurs

<!-- jetons:debut icone -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `dimension.icone-petite` | 16 px | dans un texte, un contrôle dense, une cellule |
| `dimension.icone-moyenne` | 20 px | dans un bouton, un champ, la barre latérale |
| `dimension.icone-grande` | 24 px | isolée : un état vide, un bouton d'icône seule tactile |
<!-- jetons:fin -->

Le trait de Lucide est de 2 par défaut (`stroke-width`), sur une grille de 24 : il s'affine avec la taille, ce qui est voulu.

## Accessibilité

- Une icône porte `aria-hidden="true"` ; son contrôle porte le nom (WCAG 1.1.1, 4.1.2).
- Un bouton fait d'une seule icône a un nom accessible, verbe et objet, et une cible d'au moins 24 × 24 px (WCAG 2.5.8).
- Une icône ne porte jamais seule un sens d'état : un libellé l'accompagne (`sens-par-la-couleur-seule`).

## À faire / À éviter

- **À faire** · Floor · lint `bouton-icone-sans-nom` : nommer un bouton d'icône seule « Fermer la fiche ».
- **À éviter** · Floor · lint `emoji-comme-icone` : écrire ✅, 🚀 ou ⚠️ en guise d'icône.
- **À faire** · Reflex · relecture : marquer un lien externe d'Éditorial par l'icône `external-link`.
- **À éviter** · Reflex · lint `icone-sur-pastille` : poser une icône dans un rond orange pâle au-dessus d'un chiffre clé.

## Jetons

Les trois tailles vivent dans `tokens/socle.tokens.json` et ne sortent pas en variable : un Composant de `@katalyx/design/react` fixe la taille de ses icônes par une prop, et un Support Éditorial l'écrit d'après cette Fiche.
