---
nom: Diapositive en deux colonnes
statut: Prête
resume: Une diapositive qui oppose un avant et un après, la colonne de gauche sur le fond, celle de droite sur l'aplat.
rendus: [diapo]
orange: —
---

# Diapositive en deux colonnes

## Problème et usage

Un avant et un après se mettaient en Tableau, ce qui donnait un Tableau sur près d'une diapositive sur deux et une séance monotone. La Diapositive en deux colonnes les oppose par la couleur : l'avant sur le fond, l'après sur l'aplat d'encre, chacun avec son titre et ses Puces ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md), #127). La salle voit l'opposition avant de lire.

Pour deux états d'une même chose : avant et après la méthode, la façon d'hier et celle que l'on apprend, avant et pendant la séance. Deux options à choisir se mettent dans une [Comparaison](../composants/comparaison.md) ; plus de deux colonnes, dans une [Grille](../composants/grille.md).

## Composition

- La colonne de gauche, sur le fond : un [Surtitre](../composants/surtitre.md) (« Avant »), un titre (`h2`), des [Puces](../composants/puces.md), trois au plus.
- La colonne de droite, dans un [Aplat](../composants/aplat.md) : la même composition (« Après »). Le texte y passe en `sur-aplat`, les carrés des Puces restent orange.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, posé dans l'Aplat, logo blanc.

<!-- exemple diapositive-en-deux-colonnes:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux colonnes égales, toute la hauteur ; chacune reçoit une marge intérieure de `espace-9` en haut et en bas, de `marge-page` à gauche et de `espace-8` à droite. Cette grille s'écrit dans le document, avec des rôles (`diapo-colonnes`).
- Le contenu de chaque colonne est **centré en hauteur** : les deux titres se font face, et aucune colonne ne laisse un grand vide en bas.
- **En densité lecture**, une colonne a la place d'un paragraphe et d'une liste : les deux titres se font face en haut, les listes ([Métadonnées](../composants/metadonnees.md) en lignes, [Étapes](../composants/etapes.md)) descendent en bas, et le contenu remplit la hauteur. L'Aplat peut porter une illustration à côté de ses Étapes, et finir sur une [Phrase-clé](../composants/phrase-cle.md) (`k-phrase--seule`) ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)).
- Les deux colonnes ont la même structure, et des Puces de longueur voisine : l'œil compare ligne à ligne.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Rien ne déborde (`page-fixe-debordee`) : trois Puces courtes par colonne suffisent.

## Accessibilité

- Chaque colonne porte un titre `h2` ; l'ordre de lecture suit le DOM : l'avant, puis l'après.
- L'opposition ne tient pas qu'à la couleur : le Surtitre de chaque colonne la dit (« Avant », « Après »).
- Le texte de l'Aplat tient le contraste `sur-aplat` sur `aplat` (paire déclarée).

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-deux-colonnes"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, en densité lecture.

## À faire / À éviter

- **À faire** · Reflex · relecture : mettre l'avant sur le fond, à gauche, et l'après sur l'aplat, à droite.
- **À éviter** · Reflex · katalyx-doc `tableau-diapo` : mettre un avant et un après dans un Tableau.
- **À faire** · Reflex · relecture : centrer le contenu de chaque colonne en hauteur, ou le faire remplir la hauteur en densité lecture.
- **À éviter** · Reflex · relecture : laisser une colonne pleine et l'autre presque vide.
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : écrire plus de 50 mots sur les deux colonnes ensemble, ou plus de 150 en densité lecture.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer la colonne de droite en orange.
