---
nom: Diapositive illustrée
statut: Prête
resume: Une diapositive dont une moitié porte une illustration du paquet, sur le fond discret ou sur l'aplat, et l'autre le titre et le contenu.
rendus: [diapo]
orange: —
---

# Diapositive illustrée

## Problème et usage

Ce qui fait vivre la présentation commerciale, c'est sa photo en demi-cadre ; une formation n'a pas de photo à montrer, et une photo d'ambiance n'y a pas sa place. La Diapositive illustrée donne à une idée la place de cette photo : une [Illustration](../composants/illustration.md) de la bibliothèque du paquet, en grand, sur une moitié de la diapositive ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md), #127).

Pour l'idée qui porte une partie : les usages que l'on apprend, ce qu'il faut vérifier. Une diapositive sur un outil montre sa capture, dans une [Diapositive de capture](diapositive-de-capture.md) ; une illustration ne dessine jamais une interface.

## Composition

- Le demi-cadre : un bloc de disposition (`diapo-illustree__cadre`) sur le fond discret, ou un [Aplat](../composants/aplat.md), qui porte une seule [Illustration](../composants/illustration.md) (`data-k-illustration`).
- Sur l'autre moitié, sur le fond : un [Surtitre](../composants/surtitre.md), le titre (`h2`), puis un seul Composant principal (des [Puces](../composants/puces.md), des [Étapes](../composants/etapes.md)) ou un court paragraphe.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo` ; posé dans l'Aplat quand le demi-cadre est à droite sur l'aplat, logo blanc.

<!-- exemple diapositive-illustree:fond -->

<!-- exemple diapositive-illustree:aplat -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux colonnes égales : le demi-cadre prend toute la hauteur de la sienne, à fond perdu ; l'autre reçoit une marge intérieure de `espace-9` en haut et en bas, `marge-page` du côté du bord, et son contenu est centré en hauteur. Cette grille s'écrit dans le document, avec des rôles (`diapo-illustree`).
- Le demi-cadre se met à gauche ou à droite : l'ordre du DOM le décide. Alterner d'une Diapositive illustrée à l'autre.
- **L'illustration occupe au moins 60 % de la hauteur du cadre** (porte 81 de Hallmark, le cadre coloré presque vide) : 540 px de large dans un demi-cadre de 640 × 720 px, centrée. Plus petite, le cadre paraît vide.
- **Sur le fond discret** (`fond-discret`), le trait reste en `texte` ; **sur l'aplat**, il passe en `sur-aplat`, et l'accent reste orange.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- L'illustration est un SVG vectoriel injecté en ligne : elle reste nette, son trait garde 4 px.

## Accessibilité

- Le titre est un `h2`, et l'ordre de lecture suit le DOM.
- L'illustration redit le texte : elle est décorative (`aria-hidden`), sauf si elle porte un `aria-label` ([Illustration](../composants/illustration.md)).
- Le trait tient 3:1 sur son cadre : `texte` sur `fond-discret`, `sur-aplat` sur `aplat`.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-illustree"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : choisir une illustration qui dit l'idée du texte en face.
- **À éviter** · Reflex · relecture : poser une illustration en décor, ou une photo d'ambiance dans une formation.
- **À faire** · Reflex · relecture : donner à l'illustration au moins 60 % de la hauteur du cadre.
- **À éviter** · Reflex · relecture : laisser un dessin petit au milieu d'un grand cadre coloré.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser plus d'une illustration sur la diapositive.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : dessiner un SVG dans le document plutôt que prendre une illustration du paquet.
