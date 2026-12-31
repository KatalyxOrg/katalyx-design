---
nom: Diapositive en deux colonnes
statut: Prête
resume: Une diapositive qui oppose un avant et un après, de part et d'autre d'une diagonale et de sa bande orange.
rendus: [diapo]
orange: repère
---

# Diapositive en deux colonnes

## Problème et usage

Un avant et un après se mettaient en Tableau, ce qui rendait la séance monotone. La Diapositive en deux colonnes les oppose par la couleur : l'avant sur le fond, l'après sur l'encre, séparés par une diagonale ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). La salle voit l'opposition avant de lire.

Pour deux états d'une même chose : avant et après la méthode, avant et pendant la séance. Deux options à choisir se mettent dans une [Comparaison](../composants/comparaison.md).

## Composition

- Les [Deux colonnes](../composants/deux-colonnes.md), posées sur la page fixe (`k-page k-colonnes`), de papier ou de Pierre.
- Dans chacune : un [Surtitre](../composants/surtitre.md) (« Avant », « Après »), un titre (`h2`), des [Puces](../composants/puces.md), trois ou quatre. En densité lecture, un court paragraphe et des [Métadonnées](../composants/metadonnees.md) en lignes ou des [Étapes](../composants/etapes.md) peuvent les remplacer.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo blanc : il tombe sur l'encre.

<!-- exemple diapositive-en-deux-colonnes:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place les colonnes, la diagonale et la bande ; le contenu de chacune est centré en hauteur. Aucune règle CSS à écrire.
- Les deux colonnes ont la même structure, et des Puces de longueur voisine : l'œil compare ligne à ligne.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Une colonne trop longue refuse le rendu (`page-fixe-debordee`).

## Accessibilité

- Chaque colonne porte un titre `h2` ; l'ordre de lecture suit le DOM : l'avant, puis l'après.
- L'opposition ne tient pas qu'à la couleur : le Surtitre de chaque colonne la dit.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-deux-colonnes"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, en densité lecture.

## À faire / À éviter

- **À faire** · Reflex · relecture : mettre l'avant sur le fond, à gauche, et l'après sur l'encre, à droite.
- **À éviter** · Reflex · katalyx-doc `tableau-diapo` : mettre un avant et un après dans un Tableau.
- **À faire** · Reflex · relecture : dire l'opposition dans les deux Surtitres.
- **À éviter** · Reflex · relecture : laisser une colonne pleine et l'autre presque vide.
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : écrire plus de 50 mots sur les deux colonnes ensemble, ou plus de 150 en densité lecture.
