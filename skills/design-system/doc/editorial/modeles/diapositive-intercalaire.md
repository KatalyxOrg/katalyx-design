---
nom: Diapositive intercalaire
statut: Prête
resume: La diapositive qui ouvre une partie d'une présentation, son numéro en très grand et son titre, à côté du Motif.
rendus: [diapo]
orange: repère
---

# Diapositive intercalaire

## Problème et usage

Une séance de trois heures enchaîne ses parties sans que la salle voie où elle en est : rien ne sépare la fin d'une partie du début de la suivante. La Diapositive intercalaire ouvre chaque partie, avec son numéro en très grand, son titre et le [Motif](../composants/motif.md) en face ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md), #127). Elle se reconnaît d'un coup d'œil, et donne du rythme à une suite de diapositives de contenu.

Une par partie, dans la Forme présentation ; une séance de trois à cinq parties en porte autant. Une présentation sans parties n'en a pas besoin.

## Composition

- Le numéro de la partie, en très grand, suivi d'un carré orange : un paragraphe de disposition (`diapo-intercalaire__numero`), marqué `aria-hidden="true"`, puisque le Surtitre le dit déjà.
- Un [Surtitre](../composants/surtitre.md) (« Partie 2 »), puis le titre de la partie (`h2`), douze mots au plus.
- Le [Motif](../composants/motif.md), à droite (`data-k-motif`), à l'opposé du texte.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo noir sur le fond, logo blanc sur l'aplat.
- Sur l'aplat, tout cela se pose dans un [Aplat](../composants/aplat.md) plein cadre.

<!-- exemple diapositive-intercalaire:fond -->

<!-- exemple diapositive-intercalaire:aplat -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Une grille de trois colonnes, posée en bas : le numéro, le titre, puis une moitié vide qui reçoit le Motif. Le numéro et le bas du titre s'alignent. Cette grille s'écrit dans le document, avec des rôles (`diapo-intercalaire`).
- Le numéro prend la police de titre, en graisse extra-grasse, à 260 px, l'interligne serré et le crénage d'affiche ; le carré orange qui le suit fait 28 px. C'est un repère, comme celui du Surtitre (`aplat-orange-diapo`).
- **Sur le fond ou sur l'aplat** : l'Aplat plein cadre (`diapo-intercalaire--aplat`) porte la même grille ; le Motif s'y pose et passe en `sur-aplat`. Alterner les deux d'une partie à l'autre.
- Le Pied de page passe à gauche, sous le titre : le Motif ne passe jamais sous un texte.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Le Motif est à fond perdu par construction (`data-k-fond-perdu`) : `page-fixe-debordee` ne le mesure pas, et bloque toujours un titre qui déborde.

## Accessibilité

- Le titre de la partie est un `h2` : chaque partie devient un signet du PDF.
- Le numéro en très grand est masqué aux lecteurs d'écran (`aria-hidden`), le Surtitre le dit ; le Motif est décoratif.
- Le texte tient le contraste plein : `texte` sur `fond`, `sur-aplat` sur `aplat`, sans le Motif sous lui.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-intercalaire"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : ouvrir chaque partie d'une séance par une Diapositive intercalaire, et alterner le fond et l'aplat.
- **À éviter** · Reflex · relecture : poser un contenu (Puces, Étapes, Tableau) sur une intercalaire ; elle ne porte que le numéro et le titre.
- **À faire** · Reflex · relecture `motif-hors-place` : poser le Motif à droite, le numéro et le titre à gauche.
- **À éviter** · Reflex · relecture `motif-hors-place` : laisser le titre ou le Pied de page passer sur le Motif.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de partie de plus de douze mots.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : agrandir le carré du numéro jusqu'à en faire un fond.
