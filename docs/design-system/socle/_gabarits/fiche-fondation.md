---
nom: Nom de la Fondation
statut: Brouillon
resume: Une phrase qui dit ce que la Fondation fixe.
---

# Nom de la Fondation

### Consignes du gabarit

Recopier ce fichier dans `socle/fondations/<nom-en-ascii>.md` (ou dans `<déclinaison>/fondations/` pour les rôles d'une Déclinaison), au statut **Brouillon**. Garder le front-matter, à remplir, et le titre ; retirer seulement ces consignes, tout ce qui se trouve entre le titre et `## Rôle`. Puis remplir chaque rubrique sans en changer ni le titre ni l'ordre.

- Une Fondation est une famille de valeurs dont tout le reste hérite. Elle s'exprime en jetons, et ne se contourne pas dans un Support.
- **Une règle tient sur une ligne**, dans les rubriques « Règles » et « À faire / À éviter », où chaque puce est une règle : `- **Règle** · Reflex · relecture : énoncé.`, ou, pour une règle vérifiée par un automate, avec son identifiant de `regles.md`, au même niveau et avec les mêmes vérificateurs : `- **À éviter** · Floor · lint \`couleur-en-dur\` : énoncé.` Les étiquettes sont **Règle**, **À faire** et **À éviter**.
- **Les valeurs** s'écrivent entre balises, une paire de commentaires par tableau, nommée par la famille de jetons. `pnpm design:tokens` réécrit les colonnes de valeurs depuis la source DTCG (`tokens/`) ; une valeur se change dans la source, jamais dans la Fiche.

#### Tableaux de valeurs

```md
<!-- jetons:debut espace -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `dimension.espace-1` | 4 px | écart entre une icône et son libellé |
<!-- jetons:fin -->
```

- La première colonne s'appelle **Jeton** et donne le nom du jeton entre accents graves : son chemin pour un primitif du Socle (`couleur.neutre.950`), son nom de rôle dans une Déclinaison (`texte`). Le Socle ne nomme que des primitifs, une Déclinaison que des rôles.
- Les valeurs vont dans une colonne **Valeur**, ou dans **Clair** et **Sombre** pour un rôle de Produit. Les autres colonnes sont rédigées, et la chaîne n'y touche pas.
- **Les paires de contraste** se déclarent dans un tableau à colonnes **Jeton**, **Sur** (le fond, ou une pile de jetons séparés par « + ») et **Seuil** (`4,5:1` pour un texte, `3:1` pour un élément non textuel) ; la chaîne calcule **Ratio** (et **Ratio sombre** pour Produit), tronqué au centième, et **Tient**.
- Un tableau dont la première colonne est **Jeton** vit toujours entre balises : un test le vérifie.

#### Valeurs proposées

Tant que la Fiche est Brouillon, une valeur qu'aucun ADR ne fixe est une **proposition**. Elle est dans la source, pour que la Fiche et les sorties restent vraies, et la Fiche dit d'où elle vient : une colonne **Provenance** (`ED:l.N`, `PR:l.N`, voir le [README](../../README.md#provenance-des-valeurs)), une colonne **Autre option** quand un autre choix se défend, et une section « À trancher » qui pose les questions une par une, avec un identifiant. La Fiche passe Spécifiée une fois chaque proposition tranchée.

## Rôle

<!-- Ce que la Fondation fixe, pour qui, et ce qu'elle ne fixe pas. -->

## Règles

<!-- Les règles de la Fondation, une par puce, au format des règles. -->

## Échelle ou valeurs

<!-- Les tableaux de valeurs, entre balises, et les explications qui les accompagnent. -->

## Accessibilité

<!-- Ce que la Fondation garantit (contrastes, cibles, mouvement réduit), avec les critères WCAG 2.2 visés. -->

## À faire / À éviter

<!-- Au moins deux paires, une règle par puce, au format des règles. -->

## Jetons

<!-- Les jetons que la Fondation définit, et comment les Supports les consomment (CSS, Tailwind, Flutter, e-mails). -->
