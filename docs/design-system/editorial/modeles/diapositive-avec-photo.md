---
nom: Diapositive avec photo
statut: Spécifiée
resume: Une diapositive dont une moitié est une photo réelle de Katalyx à fond perdu, l'autre le titre et le contenu.
rendus: [diapo]
orange: —
---

# Diapositive avec photo

## Problème et usage

Une présentation commerciale montre qui fait le travail et comment : l'équipe, les locaux, une séance réelle. Sans photo, tout est dit, rien n'est montré. Celle-ci pose une photo à fond perdu sur une moitié de la diapositive, à la place de l'aplat de la [Diapositive en aplat](diapositive-en-aplat.md) ; le titre et le contenu prennent l'autre moitié (#95).

Seulement des photos de Katalyx ou de ses clients, prises avec leur accord : jamais une photo de banque d'images, qui laisserait croire à de vraies séances, ni une image générée.

Pour présenter les personnes une à une, par leur portrait, prendre la [Diapositive d'équipe](diapositive-d-equipe.md).

## Composition

- Une [Figure](../composants/figure.md) à fond perdu (`k-figure--fond-perdu`), son `alt` et son point focal (`--k-point-focal`).
- Sur l'autre moitié, sur le fond : un [Surtitre](../composants/surtitre.md) facultatif, le titre de la diapositive (`h2`) en haut, puis un seul Composant principal (une Grille, des Puces, des Étapes) ou un court paragraphe.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, avec son numéro, sur la moitié du texte.

<!-- exemple diapositive-avec-photo:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux colonnes égales : la photo prend toute la hauteur de la sienne, à fond perdu ; l'autre reçoit une marge intérieure de `espace-9` en haut et de `marge-page` sur le côté. La photo se met à gauche ou à droite ; cette grille s'écrit dans le document, avec des rôles.
- La photo est recadrée par `object-fit: cover`, autour de son point focal (`style="--k-point-focal: 50% 25%"`) : les visages restent dans le cadre.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- La photo est en data URI (`document-non-autonome`) : la compresser avant (1600 px de large suffisent).

## Accessibilité

- La photo a un `alt` qui dit ce qu'elle montre (qui, où) ; elle ne porte aucun texte nécessaire.
- Le titre est un `h2`, et l'ordre de lecture suit le DOM : la photo, puis le titre et le contenu, ou l'inverse selon le côté.

## Formes qui l'emploient

- Aucun exemple pour l'instant : celui de la présentation commerciale montre l'équipe en photo sur son ouverture et en portraits sur la [Diapositive d'équipe](diapositive-d-equipe.md) ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)). Elle y revient avec la photo d'une séance réelle ; la page fixe porte alors `data-k-modele="diapositive-avec-photo"`.

## À faire / À éviter

- **À faire** · Floor · relecture `photo-hors-katalyx` : prendre une photo de Katalyx ou d'un client (équipe, locaux, séance réelle), avec l'accord des personnes.
- **À éviter** · Floor · relecture `photo-hors-katalyx` : illustrer par une photo de banque d'images ou une image générée.
- **À faire** · Reflex · relecture : régler le point focal pour qu'aucun visage ne soit coupé.
- **À éviter** · Reflex · relecture : écrire du texte sur la photo.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots.
