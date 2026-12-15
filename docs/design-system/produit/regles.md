# Règles de Produit

Les règles propres à la Déclinaison Produit : les SaaS internes et les apps Flutter. Elles s'ajoutent à celles du [Socle](../socle/regles.md), qui en donne la forme, les niveaux et les vérificateurs ; un identifiant est unique dans les trois `regles.md`.

## Floor

### Élévation

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-hors-flottant` | Floor | relecture | Produit n'a qu'une ombre, `ombre.flottant`, réservée à ce qui flotte au-dessus de l'écran : Menu, Infobulle, Fenêtre, Panneau modal, Annonce, panneau du Menu de l'utilisateur. Le Panneau non modal et la Carte n'ont qu'un bord. En sombre, aucune ombre : la surface relevée et le trait la remplacent. Voir [Élévation](../socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0013 |

### Composants du paquet

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `classname-orange` | Floor | lint | Un `className` posé sur un Composant de `@katalyx/design/react` ne touche jamais à l'orange (`accent`, `orange`) : l'orange d'un Composant est décidé par ses props. Seul l'attribut `className` du Composant compte : un lien `text-accent-texte` passé dans une prop (`items`, `footer`) appartient à l'appelant. | ADR 0008, 0015 |
| `element-deprecie` | Floor | lint | Aucun emploi d'un élément que l'inventaire retire : `Badge` (le Statut et l'Étiquette), `Sheet` (le Panneau), `FilterBar` (les Compteurs de statut et le Choix segmenté), `InfoBlock` (la Liste de définitions), `StatusMessage` (l'Avis), `DropdownMenu` (le Menu). La règle vise un **nom** d'élément, pas son origine : elle compte aussi une copie locale (`ui/badge.tsx`), et renommer la copie (`<Pastille>`) ne corrige rien, puisque c'est la copie qui est retirée. Voir l'[inventaire](inventaire.md#retirés). | ADR 0013 ; glossaire (Floor) |

## Reflex

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `classname-visuel` | Reflex | lint | Un `className` posé sur un Composant de `@katalyx/design/react` ne sert qu'à la mise en page : il ne change ni la couleur, ni le rayon, ni la typographie. Seul l'attribut `className` du Composant compte, pas le JSX passé dans ses props. | ADR 0008, 0015 |
