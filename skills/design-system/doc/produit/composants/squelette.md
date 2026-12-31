---
nom: Squelette
identifiant: [Skeleton]
statut: Prête
resume: La place d'un contenu qui charge, immobile et masquée au lecteur d'écran.
plateformes: [react]
orange: —
lies: [Table, EmptyState]
---

# Squelette

## Usage

Le Squelette tient la place d'un contenu qui charge, à sa taille, pour que la page ne saute pas à son arrivée. Il remplace les `Skeleton` recopiés (ADR 0013).

- Il se pose à la place des lignes d'une [Table](table.md) (de la hauteur `hauteur-ligne`), d'une [Liste de définitions](liste-de-definitions.md), d'un titre.
- Un chargement court (moins d'une demi-seconde) n'en a pas besoin : rien ne s'affiche.
- Une action en cours sur un bouton prend l'état `loading` du [Bouton](bouton.md).

<!-- exemple squelette:lignes-de-table -->

## Anatomie

Un bloc `surface-relevee`, au rayon de Produit, de la taille que l'appelant lui donne par `className` (`h-4`, `h-ligne`, une largeur).

## Variantes

Aucune : la forme vient de la taille. Plusieurs Squelettes de largeurs différentes imitent un texte.

<!-- exemple squelette:titre-et-paragraphe -->

## États

Un seul : immobile. Pas de scintillement ni de pulsation (Produit n'a qu'une boucle, l'indicateur du Bouton ; règle `defilement-automatique`). En sombre, `surface-relevee` prend sa valeur sombre.

## Comportement

L'appelant rend les Squelettes pendant le chargement, puis le contenu ou l'[État vide](etat-vide.md) à leur place.

## Rédaction

- **Règle** · Reflex · relecture : la zone qui charge est nommée (« Leads en cours de chargement ») : c'est ce nom qui est lu, pas le Squelette.

## Accessibilité

- Le Squelette est `aria-hidden` : il n'a rien à dire.
- La zone qui le contient porte `aria-busy="true"` pendant le chargement, et son nom.
- Immobile, il respecte le mouvement réduit sans réglage.

Aucune touche : le Squelette n'est pas interactif.

## À faire / À éviter

- **À faire** · Reflex · relecture : un Squelette de la taille du contenu attendu.
- **À éviter** · Floor · relecture `defilement-automatique` : un Squelette qui scintille en boucle.
- **À faire** · Reflex · relecture : `aria-busy` sur la zone qui charge.
- **À éviter** · Reflex · relecture `fondu-d-apparition` : le contenu qui arrive en fondu à la place du Squelette.

## Jetons consommés

<!-- jetons:debut squelette -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface-relevee` | `#f0edec` | `#524b49` | le bloc |
| `rayon` | 4 px | 4 px | le bloc |
| `hauteur-ligne` | 36 px | 36 px | la hauteur d'une ligne de Table |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<div role="region" aria-label="Leads en cours de chargement" aria-busy="true">
  <Skeleton className="h-ligne" />
  <Skeleton className="h-ligne" />
</div>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `className` | `string` | `h-4` | la taille et la place du bloc, seulement |
