---
nom: Statut
identifiant: [Status]
statut: Prête
resume: L'état d'une fiche, en un carré et un libellé colorés, sans fond, jamais orange.
plateformes: [react]
orange: —
lies: [Tag]
---

# Statut

## Usage

Le Statut dit où en est une fiche : à rappeler, rendez-vous pris, signé, numéro invalide. Il remplace la part statut de `Badge` et les pastilles rondes (ADR 0005, 0013).

- Il dit un **état**, qui change avec le travail ; un **classement** (un type, une origine) prend l'[Étiquette](etiquette.md).
- Il n'est jamais orange : l'orange est réservé à l'action, à la sélection et au focus. Un statut « à faire » prend le neutre fort, à l'encre.
- Dans une liste, il se lit en colonne ; il n'est pas un bouton (un filtre par statut passe par les Compteurs de statut, rang 5).

## Anatomie

1. **Carré** : 8 px, de la couleur du ton, sans arrondi : il fait écho au carré du logo. Décoratif.
2. **Libellé** : `taille-legende`, `graisse-demi-grasse`, de la couleur du ton, sans fond. Il suffit en noir et blanc.

## Variantes

| `tone` | Couleur | Pour |
|---|---|---|
| `strong` | `texte` | un état « à faire » : à rappeler, nouveau |
| `neutral` | `texte-secondaire` | un état éteint : archivé, sans suite |
| `info` | `info` | en cours : rendez-vous pris |
| `success` | `succes` | abouti : signé, payé |
| `warning` | `attention` | à surveiller : relance en retard |
| `error` | `erreur` | en échec : numéro invalide, refusé |

Aucun ton n'est orange : le typage refuse `tone="accent"`.

<!-- exemple statut:tons -->

## États

Le Statut n'a pas d'état interactif. En sombre, chaque ton prend sa valeur sombre ; il se pose sur `fond`, `surface` ou `selection`, jamais sur `surface-relevee`, où les couleurs d'état sombres tombent sous l'AA.

## Comportement

Aucun : le Statut ne se clique pas et ne prend pas le focus. Il change quand l'appelant change son `tone` et son libellé.

## Rédaction

- **Règle** · Reflex · relecture : le libellé est un participe ou un nom court (« Signé », « À rappeler »), sans majuscule ailleurs qu'à l'initiale.
- **Règle** · Reflex · relecture : un même état garde le même libellé et le même ton dans tout le Support.

## Accessibilité

- Le carré est `aria-hidden` : le libellé porte le sens, et la couleur le double (WCAG 1.4.1).
- Chaque ton tient 4,5:1 sur `fond`, `surface` et `selection`, dans les deux thèmes (paires de la chaîne).
- Un test de `@katalyx/design/react` vérifie qu'aucun ton ne rend d'orange, et le typage refuse l'orange.

Aucune touche : le Statut n'est pas interactif. Le passage au lecteur d'écran se fait avec la Table qui le porte.

## À faire / À éviter

- **À faire** · Reflex · relecture : un statut « à faire » en `strong`, à l'encre.
- **À éviter** · Floor · lint `orange-en-statut` : un statut orange, même « Nouveau ».
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : toujours un libellé à côté du carré.
- **À éviter** · Floor · lint `element-deprecie` : un `Badge` pour un statut.
- **À éviter** · Reflex · relecture : un Statut posé sur `surface-relevee` en sombre.

## Jetons consommés

<!-- jetons:debut statut -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | le ton `strong` |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | le ton `neutral` |
| `info` | `#1e4ea0` | `#85aff4` | le ton `info` |
| `succes` | `#2f6b3a` | `#79c685` | le ton `success` |
| `attention` | `#92600b` | `#f0b464` | le ton `warning` |
| `erreur` | `#b1243b` | `#e7809b` | le ton `error` |
| `taille-legende` | 12 px | 12 px | le libellé |
| `graisse-demi-grasse` | 600 | 600 | le libellé |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Status tone="success">Signé</Status>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `tone` | `'strong' \| 'neutral' \| 'info' \| 'success' \| 'warning' \| 'error'` | exigé | le ton |
| `children` | `string` | exigé | le libellé |
| `className` | `string` | — | la mise en page seulement |

Les autres attributs de `<span>` passent au Statut.
