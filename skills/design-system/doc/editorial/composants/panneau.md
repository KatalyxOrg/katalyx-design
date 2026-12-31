---
nom: Panneau
identifiant: [k-panneau]
statut: Prête
resume: Un panneau à bord diagonal pour le titre et son Disque, à côté d'une liste de quatre à six étapes.
rendus: [diapo]
orange: repère
lies: [Disque, Étapes, Puces, Deux colonnes]
---

# Panneau

## Usage

Garder un point d'entrée à une longue liste : le titre et une illustration dans un panneau, les étapes à côté ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Il porte la [Diapositive en aplat](../modeles/diapositive-en-aplat.md), et, avec un grand Disque, la [Diapositive illustrée](../modeles/diapositive-illustree.md).

- Un contenu qui a besoin de toute la largeur (Frise, Schéma, Tableau) va sous un [Bandeau](bandeau.md).
- Un avant et un après vont dans les [Deux colonnes](deux-colonnes.md).

## Anatomie

- `k-panneau` : la classe se pose sur la page fixe (`k-page k-panneau`). Elle trace la bande orange.
- `k-panneau__cadre` : le panneau, 560 px de large au bord haut, à l'encre. Il porte le Surtitre, le titre (`h2`), au besoin un paragraphe court, et un [Disque](disque.md) de 270 px au bas, pour une [Illustration](illustration.md).
- `k-panneau__contenu` : ce qui se lit, à côté, centré en hauteur au-dessus du Pied de page.

## Variantes

- `k-panneau--pierre` : le panneau sur Pierre, le Disque de papier.
- `k-panneau--illustre` : le panneau, 600 px, ne porte qu'un Disque de 440 px ; le titre passe dans le contenu ; sans bande orange. `k-panneau--droite` le met à droite.

- **Ce que porte le cadre règle sa largeur** : 640 px avec un [Clavier](clavier.md) au bas, 740 px avec une [Citation](citation.md) en affiche ; la bande et le contenu suivent. Une [Grille](grille.md) en liste y commence sans filet.

<!-- exemple panneau:etapes -->

<!-- exemple panneau:pierre -->

<!-- exemple panneau:illustre -->

## Comportement

Aucune interactivité.

## Impression

Le panneau et le contenu ont la hauteur de la diapositive : un texte qui n'y tient pas est refusé, avec son passage (`page-fixe-debordee`).

## Rédaction

- **Règle** · Reflex · relecture : le titre du panneau dit ce que la liste a en commun, en quatre lignes au plus.

## Accessibilité

- L'ordre de lecture suit le DOM : le titre avant la liste. Dans un Panneau illustré à droite, le contenu précède le cadre.
- L'illustration est décorative, sauf nom accessible ; la bande et la diagonale ne sont pas lues.
- `sur-aplat` tient 4,5:1 sur `aplat`, `texte` sur `fond-pierre` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : alterner le panneau d'encre et le panneau de Pierre d'une diapositive à l'autre.
- **À éviter** · Reflex · relecture : laisser le panneau vide sous un titre court, sans Disque ni paragraphe.
- **À faire** · Reflex · relecture : tenir la liste à six étapes au plus.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le panneau en orange.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `fond`, `fond-pierre`, `sur-pierre-secondaire`, `accent`, `marge-page`, `espace-8`.

## Balisage

La classe se pose sur la page fixe ; le cadre précède le contenu.

```html
<section class="k-page k-panneau" data-k-modele="diapositive-en-aplat">
  <div class="k-panneau__cadre">
    <p class="k-surtitre">Après la séance</p>
    <h2>Vous repartez avec le guide complet</h2>
    <div class="k-disque"><div data-k-illustration="autonomie"></div></div>
  </div>
  <div class="k-panneau__contenu">
    <ol class="k-etapes">…</ol>
  </div>
  <footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer>
</section>
```
