---
nom: Diapositive d'ouverture
statut: Prête
resume: La première diapositive d'une présentation, le X en grand, un Disque à son centre et le titre sur une Couverture de papier.
rendus: [diapo]
orange: repère
---

# Diapositive d'ouverture

## Problème et usage

La première diapositive fait la première impression : on doit y reconnaître Katalyx et lire le sujet d'un coup d'œil. Le X du symbole la traverse, son Disque montre l'équipe, un chiffre ou une illustration, et le titre se pose devant, sur du papier ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Elle ouvre toute présentation, une séance de formation comme une présentation commerciale. Une seule par présentation, en première diapositive.

## Composition

- Le fond de Pierre (`k-page--pierre`) et le [Motif](../composants/motif.md) (`data-k-motif`), posé en premier.
- Un [Disque](../composants/disque.md) au centre du X : **une photo réelle** de l'équipe, du formateur ou d'une séance ; **sans photo**, un chiffre et son libellé, ou une [Illustration](../composants/illustration.md). Jamais une image d'ambiance.
- La [Couverture](../composants/couverture.md), un bloc de papier à gauche : un [Surtitre](../composants/surtitre.md), le titre (`h1`, `k-couverture__titre`), et au besoin un chapo (`k-couverture__chapo`) ou trois [Puces](../composants/puces.md).
- Le [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo tout encre (`logo-encre`), en bas à gauche.

<!-- exemple diapositive-d-ouverture:chiffre -->

<!-- exemple diapositive-d-ouverture:photo -->

<!-- exemple diapositive-d-ouverture:illustration -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place tout : le X de 1500 px, le Disque de 590 px que le bord droit coupe, la Couverture de 730 px centrée au-dessus du logo. Aucune règle CSS à écrire.
- La photo est recadrée par son point focal (`--k-point-focal` sur le Disque) : le visage reste au centre, hors du bord droit et de la Couverture. Une photo de groupe prend `k-disque--groupe` : le cercle ordinaire couperait un visage.

## Impression

- La première page du PDF, de 960 × 540 pt (`pdf-format`), sans numéro.
- La Couverture fait 570 px de haut au plus : un titre ou des Puces de trop sont refusés, avec leur passage (`page-fixe-debordee`).

## Accessibilité

- Le titre est le `h1` de la présentation, premier signet du PDF.
- La photo a un `alt` qui dit qui elle montre et où ; le X est décoratif.
- L'ordre de lecture suit le DOM : le Disque, puis la Couverture.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-d-ouverture"`, avec un chiffre dans le Disque.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, avec la photo des associés.

## À faire / À éviter

- **À faire** · Floor · relecture `photo-hors-katalyx` : cadrer une photo réelle de Katalyx, l'équipe ou une séance, avec l'accord des personnes.
- **À éviter** · Floor · relecture `rien-d-invente` : ouvrir sur une image générée ou une photo de banque d'images.
- **À faire** · Reflex · relecture : sans photo, mettre dans le Disque le chiffre qui résume la séance, ou l'illustration de son sujet.
- **À éviter** · Reflex · relecture : couvrir un visage par la Couverture, ou le laisser couper par le bord.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le Disque de l'ouverture en orange.
