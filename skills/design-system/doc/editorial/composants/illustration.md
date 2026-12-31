---
nom: Illustration
identifiant: [k-illustration]
statut: Prête
resume: Une illustration de la bibliothèque du paquet, posée par son nom et injectée en ligne, qui suit la couleur de son fond.
rendus: [A4, diapo]
orange: repère
lies: [Disque, Aplat, Figure]
---

# Illustration

## Usage

Donner à une idée d'une diapositive une image, quand le texte seul ferait un mur : le dessin des branches pour parler du merge, celui d'un contexte saturé pour parler de la mémoire de l'IA. Le dessin vient de la bibliothèque fermée du paquet, dont la Fondation [Illustrations](../fondations/illustrations.md) fixe la grammaire, la liste et les règles.

- **Une présentation, ou la couverture d'un A4** : dans le [Disque](disque.md) de sa [Première page](../modeles/premiere-page.md), et nulle part ailleurs dans ce document ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Jamais sur katalyx.fr, dans Produit ni dans un e-mail.
- Une capture du vrai outil, ou une photo réelle de Katalyx, est une [Figure](figure.md), pas une Illustration.
- Une illustration par diapositive au plus, et pas à côté d'un [Clavier](clavier.md) (`rangee-de-pictogrammes`).

## Anatomie

- L'emplacement, dans le document : un élément vide qui porte `data-k-illustration="<nom>"`, le nom d'un fichier de la bibliothèque. Ses classes et son `id` passent au SVG ; un `aria-label` en fait une image nommée.
- `k-illustration` : le `<svg>` que `katalyx-doc` met à sa place, en ligne, carré, à la largeur que la disposition du Modèle lui donne. Son trait et ses formes pleines suivent `currentColor`.
- `accent` : la seule forme orange du dessin, un disque ou un carré plein, sans trait.
- `plein` : une forme remplie de la couleur du trait.

## Variantes

Aucune classe de variante : la couleur suit le fond.

- **Sur le fond** : le trait en `texte`.
- **Sur l'aplat** : dans un [Aplat](aplat.md), le trait passe en `sur-aplat`, l'accent reste orange.
- **Dans un [Disque](disque.md)**, de papier ou de Pierre, sur les trois cinquièmes de sa largeur : c'est sa place sur une diapositive ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

<!-- exemple illustration:fond -->

<!-- exemple illustration:aplat -->

## Comportement

Aucune interactivité. `katalyx-doc` remplace l'emplacement par le SVG avant toute vérification ; un nom inconnu refuse le rendu, avec la liste des noms du paquet. Rendre deux fois donne le même HTML.

## Impression

L'illustration est un SVG vectoriel : elle reste nette dans le PDF, et son trait garde 4 px à la taille d'affichage (`vector-effect: non-scaling-stroke`). Elle ne se coupe pas : elle vit sur une page de taille fixe, une diapositive ou la couverture d'un A4.

## Rédaction

- **Règle** · Reflex · relecture : l'illustration dit une idée du texte de sa diapositive, jamais un décor.
- **Règle** · Reflex · relecture : un `aria-label` dit ce que le dessin apporte, pas ce qu'il montre (« le travail se sépare puis se rejoint », pas « deux lignes et des ronds »).

## Accessibilité

- Par défaut, l'illustration est décorative (`aria-hidden="true"`) : le texte de la diapositive dit tout.
- Si l'élément source porte un `aria-label`, le SVG devient une image nommée (`role="img"`, même `aria-label`), lue à sa place dans l'ordre du DOM.
- Le trait tient 3:1 sur son fond (WCAG 1.4.11) : `texte` sur `fond`, `sur-aplat` sur `aplat`.

## À faire / À éviter

- **À faire** · Reflex · relecture `composant-hors-paquet` : poser une illustration par son nom (`data-k-illustration="branches"`).
- **À éviter** · Reflex · relecture `composant-hors-paquet` : coller le SVG d'une illustration, ou en dessiner un, dans le document.
- **À faire** · Reflex · katalyx-doc `rangee-de-pictogrammes` : une illustration par diapositive, à côté d'Étapes numérotées.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : une rangée de pictogrammes, un par colonne d'une [Grille](grille.md).

## Jetons consommés

`texte`, `sur-aplat`, `accent`.

## Balisage

L'auteur n'écrit que l'emplacement ; `katalyx-doc` y met le SVG.

```html
<!-- Dans le document -->
<div class="diapo-illustree__dessin" data-k-illustration="branches"></div>

<!-- Dans le HTML livré -->
<svg class="k-illustration diapo-illustree__dessin" data-k-illustration="branches" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 134h176"/>
  …
  <circle class="accent" cx="170" cy="134" r="13"/>
</svg>

<!-- Une illustration nommée -->
<div data-k-illustration="branches" aria-label="Le travail se sépare, puis se rejoint"></div>
```
