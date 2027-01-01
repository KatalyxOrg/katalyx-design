---
nom: Illustration
identifiant: [k-illustration]
statut: Prête
resume: Un dessin de la bibliothèque du paquet, posé par son nom dans un Disque qu'il remplit et dont la couleur suit le fond.
rendus: [A4, diapo, web]
orange: repère
lies: [Disque, Section, Figure]
---

# Illustration

## Usage

Donner une image à une idée, quand le texte seul ferait un mur : le dessin des branches pour parler du merge, celui d'une conversation saturée pour parler de la mémoire de l'IA. Le dessin vient de la bibliothèque fermée du paquet, dont la Fondation [Illustrations](../../socle/fondations/illustrations.md) fixe la grammaire, la liste, les places et les règles ([ADR 0022](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)).

- **Une diapositive** : à l'ouverture, sur une [Diapositive illustrée](../modeles/diapositive-illustree.md) ou au bas d'un [Panneau](panneau.md). Une au plus, et pas à côté d'un [Clavier](clavier.md) (`rangee-de-pictogrammes`).
- **Un document A4** : dans le [Disque](disque.md) de sa [Première page](../modeles/premiere-page.md), ou à l'ouverture d'une [Section](section.md), une par Section. `katalyx-doc` refuse le rendu ailleurs.
- **Une page web** : en haut de la page, ou à côté de la section qu'elle explique. Une par page, jamais un décor ni une rangée ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).
- Une capture du vrai outil, ou une photo réelle de Katalyx, est une [Figure](figure.md), pas une Illustration.

## Anatomie

- L'emplacement, dans un document : un élément vide qui porte `data-k-illustration="<nom>"`, le nom d'un dessin de la bibliothèque, dans un `k-disque`. Ses classes et son `id` passent au SVG ; un `aria-label` en fait une image nommée.
- `k-illustration` : le `<svg>` que `katalyx-doc` met à sa place, en ligne, rond, à la taille de son Disque.
- Chaque forme porte le nom de son rôle (`encre`, `papier`, `pierre`, `orange`, `fond`). Seuls `fond`, la couleur du Disque, et `pierre` changent avec le fond de la page.

## Variantes

Aucune classe de variante : le Disque prend seul la couleur qui le détache du fond.

- **Sur le Pierre, et devant le X** : un Disque de papier.
- **Sur le papier, et sur l'encre** : un Disque de Pierre, où les formes Pierre passent au papier.
- **Hors d'un `k-disque`**, le dessin apporte le sien, à la largeur que la disposition lui donne.

<!-- exemple illustration:papier -->

<!-- exemple illustration:encre -->

<!-- exemple illustration:web -->

La bibliothèque, à 160 px, la plus petite taille permise :

<!-- exemple illustration:bibliotheque -->

<!-- exemple illustration:bibliotheque-sur-pierre -->

## Comportement

Aucune interactivité. `katalyx-doc` remplace l'emplacement par le SVG avant toute vérification ; un nom inconnu refuse le rendu, avec la liste des noms du paquet. Rendre deux fois donne le même HTML.

## Impression

L'illustration est un SVG vectoriel : elle reste nette dans le PDF, et ne se coupe pas entre deux pages. À l'ouverture d'une Section, elle flotte à droite, et le texte suit son bord.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le dessin passe au-dessus du texte qu'il accompagne, centré ou à gauche.
- Il garde 160 px de large au moins ; il ne se réduit pas pour tenir à côté d'un texte.

## Rédaction

- **Règle** · Reflex · relecture : l'illustration dit une idée du texte voisin, jamais un décor.
- **Règle** · Reflex · relecture : un `aria-label` dit ce que le dessin apporte, pas ce qu'il montre (« le travail se sépare puis se rejoint », pas « deux lignes et des ronds »).

## Accessibilité

- Par défaut, l'illustration est décorative (`aria-hidden="true"`, ou `alt=""` sur une page web) : le texte dit tout.
- Si l'élément source porte un `aria-label`, le SVG devient une image nommée (`role="img"`, même `aria-label`), lue à sa place dans l'ordre du DOM.
- L'encre, qui porte l'idée, tient 3:1 sur les deux Disques (WCAG 1.4.11).

## À faire / À éviter

- **À faire** · Reflex · relecture `composant-hors-paquet` : poser une illustration par son nom (`data-k-illustration="branches"`).
- **À éviter** · Reflex · relecture `composant-hors-paquet` : coller le SVG d'une illustration, ou en dessiner un, dans le document.
- **À faire** · Reflex · katalyx-doc `rangee-de-pictogrammes` : une illustration par diapositive, à côté d'Étapes numérotées.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : une rangée de pictogrammes, un par colonne d'une [Grille](grille.md).

## Jetons consommés

`fond`, `fond-pierre`.

## Balisage

L'auteur n'écrit que l'emplacement ; `katalyx-doc` y met le SVG.

```html
<!-- Dans le document -->
<div class="k-disque"><div data-k-illustration="branches"></div></div>

<!-- Dans le HTML livré -->
<div class="k-disque"><svg class="k-illustration" data-k-illustration="branches" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">…</svg></div>

<!-- Une illustration nommée -->
<div class="k-disque"><div data-k-illustration="branches" aria-label="Le travail se sépare, puis se rejoint"></div></div>

<!-- À l'ouverture d'une Section d'un A4 -->
<section class="k-section" id="branches">
  <h2 class="k-section__titre"><span class="k-section__numero">2</span> Une branche par demande</h2>
  <div class="k-disque"><div data-k-illustration="branches"></div></div>
  <p>…</p>
</section>
```

Sur une page web, c'est une image du paquet, servie à l'adresse du choix du Support : la version `-pierre` sur une page de papier, l'autre sur le Pierre.

```html
<img src="/illustrations/branches-pierre.svg" alt="" width="320" height="320">
```
