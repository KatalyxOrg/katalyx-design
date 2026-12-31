---
nom: Diapositive intercalaire
statut: Prête
resume: La diapositive qui ouvre une partie d'une présentation, son numéro en très grand dans un Disque orange, au centre du X.
rendus: [diapo]
orange: repère
---

# Diapositive intercalaire

## Problème et usage

Une séance de trois heures enchaîne ses parties sans que la salle voie où elle en est. La Diapositive intercalaire ouvre chaque partie, avec son numéro en très grand dans un Disque orange, au centre du X ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Elle se reconnaît d'un coup d'œil, et donne du rythme à une suite de diapositives de contenu.

Une par partie, dans la Forme présentation. Une présentation sans parties n'en a pas besoin.

## Composition

- Le [Motif](../composants/motif.md) (`data-k-motif`), posé en premier.
- Le numéro de la partie, dans un [Disque](../composants/disque.md) (`k-disque k-disque--numero`), marqué `aria-hidden="true"` : le Surtitre le dit déjà.
- Un [Cartouche](../composants/cartouche.md) : un [Surtitre](../composants/surtitre.md) (« Partie 2 »), puis le titre de la partie (`h2`), douze mots au plus.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, en bas à gauche : logo blanc sur l'encre, logo tout encre sur Pierre.

<!-- exemple diapositive-intercalaire:encre -->

<!-- exemple diapositive-intercalaire:pierre -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place le X, le Disque de 580 px et le Cartouche de 650 px. Aucune règle CSS à écrire.
- **Une intercalaire sur deux passe de l'encre au Pierre** : `k-page--encre` et le Cartouche de papier, puis `k-page--pierre` et le Cartouche d'encre (`k-cartouche--encre`).

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Le X et le Disque se rendent entiers, sur leur seule page ; un titre qui sort du Cartouche est refusé (`page-fixe-debordee`).

## Accessibilité

- Le titre de la partie est un `h2` : chaque partie devient un signet du PDF.
- Le numéro du Disque est masqué aux lecteurs d'écran, le Surtitre le dit ; le X est décoratif.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-intercalaire"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : ouvrir chaque partie d'une séance par une Diapositive intercalaire, et alterner l'encre et le Pierre.
- **À éviter** · Reflex · relecture : poser un contenu (Puces, Étapes, Tableau) sur une intercalaire ; elle ne porte que le numéro et le titre.
- **À faire** · Reflex · relecture : garder le titre court, pour qu'il tienne en deux ou trois lignes à 74 px.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de partie de plus de douze mots.
- **À éviter** · Reflex · relecture : mettre dans le Disque autre chose que le numéro.
