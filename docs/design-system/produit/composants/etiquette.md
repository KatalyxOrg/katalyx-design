---
nom: Étiquette
identifiant: [Tag]
statut: Prête
resume: Une marque neutre qui classe une fiche, sans couleur d'état ni orange.
plateformes: [react]
orange: —
lies: [Status]
---

# Étiquette

## Usage

L'Étiquette classe : un type de prestation, une origine, un thème. Elle remplace la part neutre de `Badge` (ADR 0013).

- Un état qui change avec le travail prend le [Statut](statut.md).
- Plusieurs Étiquettes se suivent, séparées par `espace-2`.
- Elle ne se clique pas : un filtre passe par une Liste de choix ou un Menu.

<!-- exemple etiquette:etiquettes -->

<!-- exemple etiquette:avec-un-statut -->

## Anatomie

1. **Fond** : `surface-relevee`, rayon `rayon`, marge `espace-2` de chaque côté.
2. **Libellé** : `taille-legende`, `texte`, sur une ligne.

## Variantes

Aucune : l'Étiquette est neutre. Une couleur par catégorie reviendrait au `Badge` qu'elle remplace.

## États

Pas d'état interactif. En sombre, le fond prend `surface-relevee` sombre et le texte reste lisible (`texte` sur `surface-relevee` tient 4,5:1).

## Comportement

Aucun : ni clic, ni focus.

## Rédaction

- **Règle** · Reflex · relecture : un ou deux mots, sans verbe (« Formation », « Salon 2026 »).
- **Règle** · Reflex · relecture : la même catégorie garde le même libellé dans tout le Support.

## Accessibilité

- Un `<span>` de texte : le libellé est lu tel quel.
- `texte` sur `surface-relevee` tient 4,5:1 dans les deux thèmes (paires de la chaîne).

Aucune touche : l'Étiquette n'est pas interactive.

## À faire / À éviter

- **À faire** · Reflex · relecture : une Étiquette pour un classement, un Statut pour un état.
- **À éviter** · Floor · lint `orange-en-statut` : une Étiquette orange ou colorée d'un état.
- **À faire** · Reflex · relecture : des libellés courts, sans verbe.
- **À éviter** · Reflex · lint `classname-visuel` : colorer une Étiquette par `className`.

## Jetons consommés

<!-- jetons:debut etiquette -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface-relevee` | `#f0edec` | `#524b49` | le fond |
| `texte` | `#161110` | `#f8f5f4` | le libellé |
| `rayon` | 4 px | 4 px | l'arrondi |
| `taille-legende` | 12 px | 12 px | le libellé |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Tag>Formation</Tag>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `children` | `string` | exigé | le libellé |
| `className` | `string` | — | la mise en page seulement |

Les autres attributs de `<span>` passent à l'Étiquette.
