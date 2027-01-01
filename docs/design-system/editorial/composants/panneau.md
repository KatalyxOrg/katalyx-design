---
nom: Panneau
identifiant: [k-panneau]
statut: Prête
resume: Un panneau à bord diagonal pour le titre, à côté d'une liste d'étapes, ou des questions d'une page web.
rendus: [diapo, web]
orange: repère
lies: [Disque, Étapes, Puces, Deux colonnes]
---

# Panneau

## Usage

Garder un point d'entrée à une longue liste : le titre et une illustration dans un panneau, les étapes à côté ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Il porte la [Diapositive en aplat](../modeles/diapositive-en-aplat.md), et, avec un grand Disque, la [Diapositive illustrée](../modeles/diapositive-illustree.md).

- **Sur une page web**, il porte le titre d'une FAQ ou d'une section à gauche, et le contenu se lit à droite ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).
- Un contenu qui a besoin de toute la largeur (Frise, Schéma, Tableau) va sous un [Bandeau](bandeau.md).
- Un avant et un après vont dans les [Deux colonnes](deux-colonnes.md).

## Anatomie

- `k-panneau` : la classe se pose sur la page fixe (`k-page k-panneau`). Elle trace la bande orange.
- `k-panneau__cadre` : le panneau, 560 px de large au bord haut, à l'encre. Il porte le Surtitre, le titre (`h2`), au besoin un paragraphe court, et un [Disque](disque.md) de 270 px au bas, pour une [Illustration](illustration.md).
- `k-panneau__contenu` : ce qui se lit, à côté, centré en hauteur au-dessus du Pied de page.
- **Sur le web**, le cadre prend cinq douzièmes de la page, du bord gauche à sa diagonale, sur l'encre : le titre (`h2`), au besoin une phrase en `sur-aplat-secondaire`. Sa diagonale et sa bande orange ont la pente du X (rôle `pente`), comme toutes celles de la page, et non la pente raide d'une diapositive. Sa hauteur est donc la sienne, 24 rem, et non celle du contenu : des réponses plus longues continuent sous lui, sur le papier.

## Variantes

- `k-panneau--pierre` : le panneau sur Pierre, le Disque de papier.
- `k-panneau--illustre` : le panneau, 600 px, ne porte qu'un Disque de 440 px ; le titre passe dans le contenu ; sans bande orange. `k-panneau--droite` le met à droite.

- **Ce que porte le cadre règle sa largeur** : 640 px avec un [Clavier](clavier.md) au bas, 740 px avec une [Citation](citation.md) en affiche ; la bande et le contenu suivent. Une [Grille](grille.md) en liste y commence sans filet.

<!-- exemple panneau:etapes -->

<!-- exemple panneau:pierre -->

<!-- exemple panneau:illustre -->

### Sur le web

<!-- exemple panneau:web -->

## Comportement

Aucune interactivité.

## Impression

Le panneau et le contenu ont la hauteur de la diapositive : un texte qui n'y tient pas est refusé, avec son passage (`page-fixe-debordee`). Sur une page web, les réponses repliées d'une FAQ s'impriment dépliées (`contenu-cache-sans-js`) : `details::details-content { content-visibility: visible }` à l'impression.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le cadre devient un bloc de tête, du bord gauche au bord droit de l'écran, à la hauteur de son texte. Son bord droit reste incliné, sans bande orange.
- Le contenu suit, sur une colonne.
- Son texte s'arrête avant la diagonale : il lui laisse 8 rem à droite.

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
- **À éviter** · Reflex · relecture : étirer le panneau d'une page web sur toute la hauteur d'une longue FAQ, ce qui en redresserait la diagonale.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le panneau en orange.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `fond`, `fond-pierre`, `sur-pierre-secondaire`, `accent`, `marge-page`, `espace-8` ; sur le web, `pente`, `taille-titre-2-web`, `espace-5` et `espace-7`.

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
