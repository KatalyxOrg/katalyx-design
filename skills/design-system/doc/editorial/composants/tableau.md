---
nom: Tableau
identifiant: [k-tableau]
statut: Prête
resume: Des données en lignes et en colonnes, sous un en-tête en aplat, avec des chiffres tabulaires dans ses colonnes de nombres.
rendus: [écran, A4, diapo]
orange: —
lies: [Statut, Barre des statuts]
---

# Tableau

## Usage

Montrer des faits comparables : ce que l'on sait et son statut, un budget, un planning détaillé, une comparaison de formats. L'en-tête en aplat est un trait d'Éditorial, tiré de la Signature « noir en aplats entiers » du Socle (ADR 0001, 0004).

- Deux ou trois options à comparer en prose, avec une recommandation, sont une [Comparaison](comparaison.md).
- Des paires libellé et valeur (auteur, date, version) sont des [Métadonnées](metadonnees.md).
- Un Tableau qui porte des [Statuts](statut.md) peut être résumé par une [Barre des statuts](barre-des-statuts.md).

## Anatomie

- `k-tableau` : un vrai `<table>`, pleine largeur, au corps de la cellule du rendu.
- `thead th` : l'en-tête, fond `aplat`, texte `sur-aplat`, en grasse.
- `td`, `tbody th` : les cellules, séparées par un filet `trait` en bas ; un `th` de ligne est en grasse. Une cellule peut porter des [Puces](puces.md) (les critères d'une exigence) ou plusieurs paragraphes : son dernier bloc n'a pas de marge basse.
- `k-tableau__nombre` : une cellule chiffrée, alignée à droite, en chiffres tabulaires et sans retour à la ligne (« 3 000 à 5 000 € »). Les autres cellules gardent des chiffres proportionnels : le réglage tabulaire élargit aussi la ponctuation (ADR 0005).
- `k-tableau__total` : la ligne de total (souvent dans `<tfoot>`), sous un trait d'encre, en grasse.
- `k-tableau__legende` : la légende, un `<caption>` sous le tableau, au corps de la légende, `texte-secondaire`.

## Variantes

Aucune variante de bloc ; les éléments `k-tableau__nombre` et `k-tableau__total` s'ajoutent quand le contenu en a besoin.

## Comportement

Aucune interactivité, ni tri ni filtre : un document se lit tel qu'il est imprimé. À l'écran, un tableau trop large pour la colonne garde sa largeur et se lit en entier dans le PDF.

## Impression

- L'en-tête se répète en haut de chaque page (`thead` en `table-header-group`).
- Une ligne ne se coupe jamais entre deux pages : `break-inside: avoid` sur `tr`.
- Le tableau, lui, peut se couper entre deux lignes.
- La légende, sous le tableau, reste avec sa dernière ligne (`break-before: avoid`) : elle ne commence jamais seule une page.

## Rédaction

- **Règle** · Reflex · relecture : un en-tête de colonne nomme ce qu'elle contient en un ou deux mots (« Sujet », « Statut »), sans unité répétée dans chaque cellule.
- **Règle** · Reflex · relecture : un montant s'écrit avec son unité et son régime (« 1 750 € HT »), l'espace des milliers insécable.

## Accessibilité

- Un vrai tableau : `<thead>` et `<th scope="col">` pour l'en-tête, `<th scope="row">` pour l'en-tête de ligne. Le lecteur d'écran et le PDF balisé annoncent chaque cellule avec son en-tête.
- La légende est un `<caption>` : elle nomme le tableau.
- Aucun tableau pour la mise en page.
- `sur-aplat` sur `aplat` tient 4,5:1 (paire déclarée).

## À faire / À éviter

- **À faire** · Finish · relecture `chiffres-tabulaires` : aligner les montants d'une colonne en chiffres tabulaires, à droite (`k-tableau__nombre`).
- **À éviter** · Floor · test, relecture `ombre-editorial` : détacher le tableau par une ombre ou un fond gris.
- **À faire** · Reflex · relecture : mettre le statut d'une ligne dans un [Statut](statut.md), pas dans une couleur de fond de ligne.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les coins du tableau ou de son en-tête.
- **À éviter** · Floor · lint `orange-en-statut` : colorer une ligne ou une cellule en orange pour la signaler.

## Jetons consommés

`aplat`, `sur-aplat`, `texte`, `texte-secondaire`, `trait`, `graisse-grasse`, `interligne-corps`, `epaisseur-trait`, `epaisseur-indicateur`, `taille-cellule-a4`, `taille-cellule-ecran`, `taille-legende-a4` (par `--k-rendu-*`), `espace-2`, `espace-3`, `espace-5`.

## Balisage

L'`id` du tableau sert à la Barre des statuts qui le résume.

```html
<table class="k-tableau" id="budget">
  <caption class="k-tableau__legende">Prix publics, hors taxes.</caption>
  <thead>
    <tr><th scope="col">Poste</th><th scope="col" class="k-tableau__nombre">Montant</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Format Appliqué, cinq participants</th><td class="k-tableau__nombre">1 750 €</td></tr>
  </tbody>
  <tfoot>
    <tr class="k-tableau__total"><th scope="row">Total HT</th><td class="k-tableau__nombre">1 750 €</td></tr>
  </tfoot>
</table>
```
