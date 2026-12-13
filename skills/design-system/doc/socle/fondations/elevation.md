---
nom: Élévation
statut: Brouillon
resume: Comment une surface se détache d'une autre, par l'aplat, le trait et la surface relevée, et la seule ombre de Produit.
---

# Élévation

## Rôle

L'Élévation fixe comment une surface se détache d'une autre. Chez Katalyx, ce n'est presque jamais par une ombre : la hiérarchie passe par l'**Aplat**, le **trait** et, dans Produit, la **surface relevée**. L'ombre ne doit pas devenir un décor (récit 25 de la spec).

- **Éditorial n'a aucune ombre**, ni portée ni intérieure : un document se lit imprimé, et l'aplat porte la hiérarchie (ADR 0004).
- **Produit a une seule ombre**, `ombre.flottant`, réservée à ce qui flotte au-dessus de l'écran : le Menu, l'Infobulle, la Fenêtre et le Panneau modal. La Fenêtre et le Panneau modal posent aussi le voile. Le Panneau non modal et la Carte n'ont qu'un bord (ADR 0013).
- **En sombre, l'ombre disparaît** : sur un fond sombre elle ne se voit pas. Ce qui flotte prend la surface relevée (`couleur.neutre.700`) et le trait.
- Elle ne fixe pas : les couleurs des surfaces ([Couleur](couleur.md)), ni l'anneau de focus ([Accessibilité](accessibilite.md)).

Le voile, le trait et l'indicateur sont relevés dans le prototype Produit. **L'ombre n'a aucun relevé** : les deux prototypes n'en ont pas dans les directions retenues. C'est une proposition, à arbitrer.

## Règles

- **Règle** · Floor · relecture `ombre-editorial` : aucune ombre dans Éditorial.
- **Règle** · Floor · relecture `ombre-hors-flottant` : dans Produit, `ombre.flottant` seulement, et seulement sur le Menu, l'Infobulle, la Fenêtre et le Panneau modal ; aucune en sombre.
- **Règle** · Floor · lint `degrade-ou-halo` : ni halo, ni lueur, ni ombre colorée à offset nul.
- **Règle** · Reflex · relecture : une surface se détache par l'aplat, le trait (`dimension.trait`) ou la surface relevée, avant toute ombre.
- **Règle** · Reflex · relecture : l'élément actif d'une navigation, d'un compteur ou d'une table se marque par un trait indicateur orange de `dimension.trait-indicateur`, pas par une ombre.

## Échelle ou valeurs

<!-- jetons:debut elevation -->
| Jeton | Valeur | Autre option | Emploi | Provenance |
|---|---|---|---|---|
| `ombre.flottant` | `0 4px 16px 0 rgba(22, 17, 16, 0.14)` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)`, plus courte | Menu, Infobulle, Fenêtre, Panneau modal, en clair | aucun relevé : proposée, à l'encre de la rampe |
| `couleur.voile` | `rgba(22, 17, 16, 0.35)` | — | derrière une Fenêtre ou un Panneau modal, dans les deux thèmes | PR:l.149 |
| `dimension.trait` | 1 px | — | bordure, séparation de table, bord d'un conteneur | PR:l.111, 124, 126 ; ED 0,3 mm = 1,1 px (ED:l.82, 101, 114, 122) |
| `dimension.trait-indicateur` | 3 px | 2 px | lien actif de la barre latérale, compteur actif, ligne ouverte | PR:l.101, 115, 132 ; 2 px dans la direction « Dossier » (PR:l.238) |
<!-- jetons:fin -->

### À trancher

| Question | Proposée | Autre option | Provenance |
|---|---|---|---|
| **ELE-1** La valeur de l'ombre de Produit | `0 4px 16px` à 14 % d'encre, accompagnée du trait | `0 2px 8px` à 16 % : plus proche, plus dense | aucun relevé |
| **ELE-2** Ce qui flotte garde-t-il son trait en clair, sous l'ombre ? | oui : le trait 1 px `trait` reste, l'ombre s'ajoute | non : l'ombre seule | aucun relevé |
| **ELE-3** Le trait indicateur | 3 px, relevé dans la direction retenue | 2 px | PR:l.101, 115, 132, 238 |

## Accessibilité

- L'élévation ne porte jamais seule un sens : une Fenêtre est aussi annoncée (`role="dialog"`, titre), un élément actif aussi par `aria-current` ou `aria-selected` (WCAG 1.3.1, 4.1.2).
- Le trait d'un contrôle et le trait indicateur tiennent 3:1 sur leur fond (WCAG 1.4.11) : leurs paires sont déclarées sur les rôles qui les portent.
- Le voile n'empêche pas de lire ce qui flotte : il assombrit le fond, jamais la Fenêtre.

## À faire / À éviter

- **À faire** · Reflex · relecture : détacher un panneau non modal par son bord seul.
- **À éviter** · Floor · relecture `ombre-hors-flottant` : poser une ombre sur une Carte, un Panneau non modal ou un bouton.
- **À faire** · Reflex · relecture : en sombre, faire flotter un Menu sur la surface relevée, avec son trait.
- **À éviter** · Floor · relecture `ombre-editorial` : ombrer un encadré, un chiffre clé ou une diapositive dans un document.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json` (`ombre.flottant`, `couleur.voile`, `dimension.trait`, `dimension.trait-indicateur`). Elles ne sortent jamais en variable : à l'arbitrage, Produit les choisit par des rôles (l'ombre n'existe qu'en clair, sa valeur sombre est `none`), et le pont Tailwind, qui vide aujourd'hui les namespaces `shadow`, `inset-shadow` et `drop-shadow`, n'exposera que l'ombre de Produit. Éditorial n'a aucun rôle d'ombre.
