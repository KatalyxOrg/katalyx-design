# La doc se découpe par Déclinaison, et un Composant naît au deuxième Support

On reprend la méthode du design system de Kather (six couches, statuts des Fiches, niveaux Floor / Reflex / Finish, tests de cohérence, un skill et ses relecteurs), mais on l'adapte sur deux points.

**La doc se range par Déclinaison d'abord.** `docs/design-system/` contient trois dossiers, `socle/`, `editorial/` et `produit/`, et les couches se placent dans chacun. Chaque dossier a son `regles.md`. Chaque Déclinaison a son inventaire et ses gabarits. Le Socle n'a aucun Composant : un élément présent dans les deux Déclinaisons a une Fiche dans chacune. Un agent qui produit un mémo charge donc `socle/` et `editorial/`, et rien d'autre. La frontière entre le Socle et une Déclinaison se lit dans le chemin du fichier, et un test peut la vérifier.

**Un Composant naît au deuxième Support, pas au deuxième écran.** Un besoin que le design system ne couvre pas se code d'abord dans le Support qui l'a, avec des jetons de rôle et des Composants existants. Il ne devient un Composant que lorsqu'un deuxième Support de la même Déclinaison en a besoin. On le propose alors par une PR sur katalyx-design, avec une Fiche au statut Brouillon.

Décidé au ticket [Structure de la doc et outillage repris de Kather](https://github.com/KatalyxOrg/katalyx-design/issues/13).

## Pistes écartées

- **Le rangement par couche, comme chez Kather**, avec un champ `declinaison` sur chaque Fiche. Kather n'a qu'une identité appliquée à plusieurs surfaces. Ici, les besoins de l'Éditorial (couverture, titre courant, impression) et du Produit (table, champ, états) divergent trop : une Fiche commune se remplirait de « sauf en Éditorial ».
- **La règle des deux écrans de Kather.** Chez Kather, la doc et les écrans vivent dans le même dépôt. Ici, le design system a son propre dépôt, et chaque promotion impose une montée de version à tous les Supports. Deux écrans de parkour font un composant de parkour, pas un Composant.

## Conséquences

- Les identifiants des règles restent uniques pour tout le design system, malgré les trois `regles.md`.
- Le skill du design system recopie le Floor du Socle et celui de chaque Déclinaison, et sa table « quoi charger » se lit par Support.
