---
nom: Diapositive de capture
statut: Spécifiée
resume: Une diapositive qui montre la capture du vrai outil sur environ 60 % de sa largeur, et ses repères en Puces à côté.
rendus: [diapo]
orange: —
---

# Diapositive de capture

## Problème et usage

Une formation à un outil qui le décrit au lieu de le montrer laisse la salle chercher, le lendemain, où se trouve ce dont on a parlé (« montrer, ne pas décrire »). La Diapositive de capture montre le vrai écran, en grand, et à côté ce qu'il faut y voir ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md), #127).

Pour chaque écran que l'on manipule en séance : une page GitHub, un réglage de confidentialité, le résultat d'une demande. Une illustration ne remplace jamais cette capture : elle ne dessine ni interface, ni fenêtre de navigateur.

## Composition

- Un [Surtitre](../composants/surtitre.md) et le titre (`h2`), en haut, sur toute la largeur.
- Une [Figure](../composants/figure.md) : la capture, en data URI, avec un `alt` qui dit ce qu'elle montre.
- Ses repères en [Puces](../composants/puces.md), trois au plus, à côté de la capture : ce qu'il faut y voir, dans l'ordre de l'écran.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`.

<!-- exemple diapositive-de-capture:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le titre en haut, comme la [Diapositive pleine largeur](diapositive-pleine-largeur.md) ; dessous, deux colonnes centrées en hauteur : la capture sur **60 % de la largeur**, les Puces dans le reste, séparées par `espace-8`. Cette grille s'écrit dans le document, avec des rôles (`diapo-capture`).
- La capture remplit sa colonne (`width: 100%` sur son image, dans la disposition), même plus étroite que la colonne : la Figure seule la laisserait à sa largeur naturelle. Elle garde ses proportions ; une capture trop haute se recadre sur la partie utile avant d'entrer dans le document, jamais en CSS.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- La capture est en data URI (`document-non-autonome`) : la compresser avant, et la prendre à une largeur qui reste nette à 60 % de la diapositive.

## Accessibilité

- La capture a un `alt` qui dit ce qu'elle montre (quel écran, dans quel état) ; ses repères sont écrits dans les Puces, pas seulement visibles dans l'image.
- Le titre est un `h2` ; l'ordre de lecture suit le DOM : la capture, puis ses repères.

## Formes qui l'emploient

- Présentation : le diaporama de la séance 1 de « Développer avec l'IA, avancé », pilote du lot (#129), où la page fixe porte `data-k-modele="diapositive-de-capture"`. L'exemple de la Forme présentation, une séance de la Formation IA Dirigeants, n'a pas de capture réelle à montrer.

## À faire / À éviter

- **À faire** · Floor · relecture `rien-d-invente` : montrer la capture du vrai outil, telle qu'il s'affiche, sans retouche.
- **À éviter** · Reflex · relecture : dessiner l'interface, ou la remplacer par une illustration.
- **À faire** · Reflex · relecture : écrire à côté ce qu'il faut voir sur la capture, trois repères au plus.
- **À éviter** · Reflex · relecture : réduire la capture jusqu'à ce qu'elle ne se lise plus de la salle.
- **À éviter** · Floor · katalyx-doc `page-fixe-debordee` : laisser une capture trop haute pousser les repères hors de la diapositive.
