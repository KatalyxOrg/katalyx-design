---
nom: Élévation
statut: Prête
resume: Comment une surface se détache d'une autre, par l'aplat, le trait et la surface relevée, et les deux ombres permises : ce qui flotte dans Produit, ce qui recouvre dans un document.
---

# Élévation

## Rôle

L'Élévation fixe comment une surface se détache d'une autre. Chez Katalyx, ce n'est presque jamais par une ombre : la hiérarchie passe par l'**Aplat**, le **trait** et, dans Produit, la **surface relevée**. L'ombre ne doit pas devenir un décor (récit 25 de la spec).

- **Un document d'Éditorial a une ombre douce**, sous un bloc qui en recouvre un autre, et là seulement : elle dit lequel est devant (ADR 0021). Un bloc posé seul sur le fond, un texte et une forme décorative n'en ont pas.
- **Éditorial sur le web n'a aucune ombre**, ni portée ni intérieure : l'aplat porte la hiérarchie (ADR 0004).
- **Produit a une seule ombre**, `ombre.flottant`, réservée à ce qui flotte au-dessus de l'écran : le Menu, l'Infobulle, la Fenêtre, le Panneau modal, l'Annonce et le panneau du Menu de l'utilisateur. La Fenêtre et le Panneau modal posent aussi le voile. Le Panneau non modal et la Carte n'ont qu'un bord (ADR 0013).
- **Ce qui flotte garde son trait** de `dimension.trait` dans les deux thèmes, pris dans le rôle `trait-flottant` de Produit (`couleur.neutre.200` en clair, `couleur.neutre.600` en sombre). En clair, l'ombre s'y ajoute.
- **En sombre, l'ombre disparaît** : sur un fond sombre elle ne se voit pas. Le Menu, l'Infobulle, l'Annonce et le panneau du Menu de l'utilisateur prennent la surface relevée (`couleur.neutre.700`, rôle `surface-flottante` de Produit) et le trait du flottant ; le `trait` général, `neutre.700` en sombre, y serait invisible (1:1). La Fenêtre, la Confirmation et le Panneau restent sur `surface` : ils portent des formulaires et des Statuts, dont les couleurs d'état sombres ne tiennent pas 4,5:1 sur la surface relevée ; le voile et le trait du flottant les détachent ([#31](https://github.com/KatalyxOrg/katalyx-design/issues/31)).
- Elle ne fixe pas : les couleurs des surfaces ([Couleur](couleur.md)), ni l'anneau de focus ([Accessibilité](accessibilite.md)).

Le voile, le trait et l'indicateur sont relevés dans le prototype Produit. L'ombre n'a aucun relevé : les deux prototypes n'en ont pas dans les directions retenues. Sa valeur a été arbitrée en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), courte et accompagnée du trait.

## Règles

- **Règle** · Floor · test, relecture `ombre-editorial` : dans un document, une ombre seulement sous un bloc qui en recouvre un autre ; aucune sur le web.
- **Règle** · Floor · relecture `ombre-hors-flottant` : dans Produit, `ombre.flottant` seulement, et seulement sur ce qui flotte (Menu, Infobulle, Fenêtre, Panneau modal, Annonce, panneau du Menu de l'utilisateur) ; aucune en sombre.
- **Règle** · Floor · lint `degrade-ou-halo` : ni halo, ni lueur, ni ombre colorée à offset nul.
- **Règle** · Reflex · relecture : ce qui flotte porte un bord de `dimension.trait` au rôle `trait-flottant`, en clair sous l'ombre comme en sombre.
- **Règle** · Reflex · relecture : une surface se détache par l'aplat, le trait (`dimension.trait`) ou la surface relevée, avant toute ombre.
- **Règle** · Reflex · relecture : l'élément actif d'une navigation, d'un compteur ou d'une table se marque par un trait indicateur orange de `dimension.trait-indicateur`, pas par une ombre.

## Échelle ou valeurs

<!-- jetons:debut elevation -->
| Jeton | Valeur | Écartée | Emploi | Provenance |
|---|---|---|---|---|
| `ombre.flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `0 4px 16px 0 rgba(22, 17, 16, 0.14)`, plus diffuse | Menu, Infobulle, Fenêtre, Panneau modal, Annonce, panneau du Menu de l'utilisateur, en clair, avec leur trait | aucun relevé : à l'encre de la rampe (ELE-1) |
| `ombre.recouvrement` | `0 18px 40px 0 rgba(22, 17, 16, 0.22), 0 3px 8px 0 rgba(22, 17, 16, 0.15)` | `0 10px 24px` et `0 2px 5px`, plus courte | un bloc qui en recouvre un autre, dans un document : une Feuille, un Cartouche sur le X, une capture devant un Bandeau | aucun relevé : le prototype de la direction D ([#140](https://github.com/KatalyxOrg/katalyx-design/issues/140)) |
| `couleur.voile` | `rgba(22, 17, 16, 0.35)` | — | derrière une Fenêtre ou un Panneau modal, dans les deux thèmes | PR:l.149 |
| `dimension.trait` | 1 px | — | bordure, séparation de table, bord d'un conteneur | PR:l.111, 124, 126 ; ED 0,3 mm = 1,1 px (ED:l.82, 101, 114, 122) |
| `dimension.trait-indicateur` | 3 px | 2 px | lien actif de la barre latérale, compteur actif, ligne ouverte | PR:l.101, 115, 132 ; 2 px dans la direction « Dossier » (PR:l.238) |
<!-- jetons:fin -->

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **ELE-1** La valeur de l'ombre de Produit | `0 2px 8px 0`, à 16 % d'encre, en clair ; aucune en sombre |
| **ELE-2** Ce qui flotte garde-t-il son trait en clair, sous l'ombre ? | oui : 1 px, `couleur.neutre.200` en clair ; en sombre `couleur.neutre.600` (rôle `trait-flottant`) |
| **ELE-3** Le trait indicateur | 3 px, distinct du focus (2 px) et du filet (1 px) |

## Accessibilité

- L'élévation ne porte jamais seule un sens : une Fenêtre est aussi annoncée (`role="dialog"`, titre), un élément actif aussi par `aria-current` ou `aria-selected` (WCAG 1.3.1, 4.1.2).
- Le trait d'un contrôle et le trait indicateur tiennent 3:1 sur leur fond (WCAG 1.4.11) : leurs paires sont déclarées sur les rôles qui les portent.
- Le voile n'empêche pas de lire ce qui flotte : il assombrit le fond, jamais la Fenêtre.

## À faire / À éviter

- **À faire** · Reflex · relecture : détacher un panneau non modal par son bord seul.
- **À éviter** · Floor · relecture `ombre-hors-flottant` : poser une ombre sur une Carte, un Panneau non modal ou un bouton.
- **À faire** · Reflex · relecture : en sombre, faire flotter un Menu sur la surface relevée, avec son trait.
- **À éviter** · Floor · test, relecture `ombre-editorial` : ombrer un bloc posé seul sur le fond : un encadré, un chiffre clé, un tableau.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json` (`ombre.flottant`, `ombre.recouvrement`, `couleur.voile`, `dimension.trait`, `dimension.trait-indicateur`). Elles ne sortent jamais en variable : Produit les choisit par ses rôles `ombre-flottant` (`--k-ombre-flottant`, qui vaut `none` en sombre), `trait-flottant` (`--k-trait-flottant`), `surface-flottante` et `voile` (`--k-voile`, le même dans les deux thèmes, classe `backdrop:bg-voile`). Le pont Tailwind vide les namespaces `shadow`, `inset-shadow` et `drop-shadow` et n'expose que `shadow-flottant` ; `border-trait-flottant` vient avec les couleurs. Éditorial choisit la sienne par le rôle `ombre-recouvrement` (`--k-ombre-recouvrement`), qui ne sort que dans la feuille des documents (`editorial.css`) : le web n'en a pas.
