---
nom: Deux colonnes
identifiant: [k-colonnes]
statut: Prête
resume: Un avant et un après de part et d'autre d'une diagonale raide et de sa bande orange.
rendus: [diapo]
orange: repère
lies: [Panneau, Puces, Comparaison]
---

# Deux colonnes

## Usage

Opposer deux états d'une même chose, un avant et un après : la diagonale les sépare, et la salle voit l'opposition avant de lire ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). C'est la [Diapositive en deux colonnes](../modeles/diapositive-en-deux-colonnes.md).

- Deux options à choisir se mettent dans une [Comparaison](comparaison.md).

## Anatomie

- `k-colonnes` : la classe se pose sur la page fixe (`k-page k-colonnes`), de papier ou de Pierre. Elle trace la bande orange.
- `k-colonnes__avant` : à gauche, sur le fond de la page.
- `k-colonnes__apres` : à droite, sur l'encre.
- Chacune porte un [Surtitre](surtitre.md), un titre (`h2`) et des [Puces](puces.md), centrés en hauteur.

## Variantes

Aucune : le fond de la page, `k-page--pierre` ou le papier, change le ton de l'avant.

<!-- exemple deux-colonnes:simple -->

## Comportement

Aucune interactivité.

## Impression

Chaque colonne a la hauteur de la diapositive : un texte qui n'y tient pas est refusé, avec son passage (`page-fixe-debordee`).

## Rédaction

- **Règle** · Reflex · relecture : les deux colonnes ont la même structure, et leur Surtitre dit l'opposition (« Avant », « Après »).

## Accessibilité

- L'ordre de lecture suit le DOM : l'avant, puis l'après. L'opposition est écrite, pas seulement colorée.
- `texte` tient 4,5:1 sur `fond` et `fond-pierre`, `sur-aplat` sur `aplat` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : mettre l'état voulu à droite, sur l'encre.
- **À éviter** · Reflex · relecture : laisser une colonne pleine et l'autre presque vide.
- **À faire** · Reflex · relecture : écrire des Puces de longueur voisine, que l'œil compare ligne à ligne.
- **À éviter** · Reflex · katalyx-doc `tableau-diapo` : mettre un avant et un après dans un Tableau.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `fond`, `fond-pierre`, `accent`, `marge-page`, `espace-8`.

## Balisage

La classe se pose sur la page fixe ; le Pied de page en est l'enfant direct.

```html
<section class="k-page k-page--pierre k-colonnes" data-k-modele="diapositive-en-deux-colonnes">
  <div class="k-colonnes__avant">
    <p class="k-surtitre">Avant la séance</p>
    <h2>Vous décrivez votre quotidien</h2>
    <ul class="k-puces">…</ul>
  </div>
  <div class="k-colonnes__apres">
    <p class="k-surtitre">Pendant la séance</p>
    <h2>Il devient la matière des exercices</h2>
    <ul class="k-puces">…</ul>
  </div>
  <footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-blanc" alt="Katalyx"></footer>
</section>
```
