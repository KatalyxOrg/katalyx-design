---
nom: Tableau
identifiant: [k-tableau]
statut: Prête
resume: Des données en lignes et en colonnes, sous un en-tête à filet épais, avec des chiffres tabulaires dans ses colonnes de nombres.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Statut, Barre des statuts]
---

# Tableau

## Usage

Montrer des faits comparables : ce que l'on sait et son statut, un budget, un planning détaillé, une comparaison de formats. Dans un document A4, l'en-tête est sur le papier, sous un filet épais : pas de bloc noir à chaque page ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Sur le `web` et sur une diapositive, il garde son aplat.

- Deux ou trois options à comparer en prose, avec une recommandation, sont une [Comparaison](comparaison.md).
- Des paires libellé et valeur (auteur, date, version) sont des [Métadonnées](metadonnees.md).
- Un Tableau qui porte des [Statuts](statut.md) peut être résumé par une [Barre des statuts](barre-des-statuts.md).

## Anatomie

- `k-tableau` : un vrai `<table>`, pleine largeur, au corps de la cellule du rendu.
- `thead th` : l'en-tête, en grasse, à l'encre au-dessus d'un filet de 4 px ; sur le `web` et sur une diapositive, fond `aplat`, texte `sur-aplat`. En A4, la première colonne s'aligne sur le texte.
- `td`, `tbody th` : les cellules, séparées par un filet `trait` en bas ; un `th` de ligne est en grasse. Une cellule peut porter des [Puces](puces.md) (les critères d'une exigence) ou plusieurs paragraphes : son dernier bloc n'a pas de marge basse.
- `k-tableau__nombre` : une cellule chiffrée, alignée à droite, en chiffres tabulaires et sans retour à la ligne (« 3 000 à 5 000 € »). Les autres cellules gardent des chiffres proportionnels : le réglage tabulaire élargit aussi la ponctuation (ADR 0005).
- `k-tableau__detail` : une cellule de détail, dans la ligne qui suit celle qu'elle précise, sur toutes les colonnes sauf la première (`colspan`) : l'en-tête de ligne (`<th scope="row" rowspan="2">`) couvre la ligne et son détail. Elle porte des paragraphes et des [Puces](puces.md) (la description d'une exigence, ses critères, ce qui reste à préciser). La ligne précisée perd son filet bas : la ligne et son détail se lisent comme un bloc, que le filet du détail ferme.
- `tbody` en groupe : un Tableau peut avoir plusieurs `<tbody>`, chacun un groupe de lignes qui se lit d'un bloc, le plus souvent une ligne et sa ligne de détail.
- `k-tableau__total` : la ligne de total (souvent dans `<tfoot>`), sous un trait d'encre, en grasse.
- `k-tableau__legende` : la légende, un `<caption>` sous le tableau, au corps de la légende, `texte-secondaire`.

## Variantes

- **Simple** (le défaut) : un seul `<tbody>`, une ligne par fait. Les éléments `k-tableau__nombre` et `k-tableau__total` s'ajoutent quand le contenu en a besoin.
- **Par groupes** : un `<tbody>` par groupe, chacun fait d'une ligne courte (identifiant, intitulé, priorité) et d'une ligne de détail `k-tableau__detail` qui porte le texte long, en paragraphes et en listes. À prendre quand le contenu d'une ligne ne tient pas dans une cellule étroite : les exigences d'un cahier des charges généré, dont chacune suit sa ligne avec sa description, ses critères et ses manques. Aucune classe de variante : la structure (plusieurs `<tbody>`, une cellule `k-tableau__detail`) suffit.

<!-- exemple tableau:simple -->

<!-- exemple tableau:par-groupes -->

## Comportement

Aucune interactivité, ni tri ni filtre : un document se lit tel qu'il est imprimé. À l'écran, un tableau trop large pour la colonne garde sa largeur et se lit en entier dans le PDF.

## Impression

- L'en-tête se répète en haut de chaque page (`thead` en `table-header-group`).
- Une ligne ne se coupe jamais entre deux pages : `break-inside: avoid` sur `tr`. La dernière, souvent un total, ne passe pas seule à la page suivante.
- Le tableau, lui, peut se couper entre deux lignes.
- Dans un Tableau à plusieurs `<tbody>`, ou dès qu'un groupe porte une ligne de détail, chaque groupe ne se coupe pas (`break-inside: avoid` sur `tbody`), même seul dans son Tableau : un groupe qui ne tient plus en bas d'une page commence la suivante, sous l'en-tête répété.
- Un groupe plus haut qu'une page se coupe dans sa ligne de détail, jamais entre la ligne précisée et le début de son détail : `break-after: avoid` sur la ligne précisée, la ligne de détail se coupe (`break-inside: auto`), son premier bloc reste avec ce qui le suit, et un libellé (« Critères d'acceptation ») avec la liste qu'il annonce (`break-after: avoid`). Vérifié dans le Chromium de `katalyx-doc` : le groupe commence une page neuve, puis se coupe entre deux paragraphes ou deux Puces de son détail.
- La légende, sous le tableau, reste avec sa dernière ligne (`break-before: avoid`) : elle ne commence jamais seule une page.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le Tableau ne s'empile pas : il garde ses colonnes et défile à l'horizontale dans son propre conteneur (`overflow-x: auto`), jamais la page. Dans un document à l'écran, le JavaScript du paquet pose ce conteneur (`k-tableau__defilement`) quand le Tableau dépasse sa colonne.
- Ce conteneur est atteignable au clavier (`tabindex="0"`) et porte un nom (`role="region"` et `aria-labelledby` vers la légende).
- Un Tableau de plus de quatre colonnes se scinde, ou passe ses colonnes de détail dans une ligne `k-tableau__detail`.

## Rédaction

- **Règle** · Reflex · relecture : un en-tête de colonne nomme ce qu'elle contient en un ou deux mots (« Sujet », « Statut »), sans unité répétée dans chaque cellule.
- **Règle** · Reflex · relecture : un montant s'écrit avec son unité et son régime (« 1 750 € HT »), l'espace des milliers insécable.

## Accessibilité

- Un vrai tableau : `<thead>` et `<th scope="col">` pour l'en-tête, `<th scope="row">` pour l'en-tête de ligne. Le lecteur d'écran et le PDF balisé annoncent chaque cellule avec son en-tête.
- La légende est un `<caption>` : elle nomme le tableau.
- L'en-tête de ligne couvre la ligne et son détail (`rowspan="2"`) : le lecteur d'écran, et le PDF balisé, annoncent le détail avec l'identifiant de la ligne qu'il précise. Un attribut `headers` n'y suffirait pas : Chromium ne le reporte pas dans le PDF balisé.
- Aucun tableau pour la mise en page.
- `sur-aplat` sur `aplat` tient 4,5:1 (paire déclarée).

## À faire / À éviter

- **À faire** · Finish · relecture `chiffres-tabulaires` : aligner les montants d'une colonne en chiffres tabulaires, à droite (`k-tableau__nombre`).
- **À éviter** · Floor · test, relecture `ombre-editorial` : détacher le tableau par une ombre ou un fond gris.
- **À faire** · Reflex · relecture : mettre le statut d'une ligne dans un [Statut](statut.md), pas dans une couleur de fond de ligne.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les coins du tableau ou de son en-tête.
- **À éviter** · Floor · lint `orange-en-statut` : colorer une ligne ou une cellule en orange pour la signaler.
- **À faire** · Reflex · relecture : passer au Tableau par groupes quand une cellule porterait plus de trois Puces ou plusieurs paragraphes, au lieu d'une colonne étroite et haute qui étire chaque ligne.
- **À éviter** · Reflex · relecture : mettre dans un même `<tbody>` plusieurs lignes et leurs détails : le groupe ne se coupe pas, et un `<tbody>` trop long laisse des pages à moitié vides.
- **À éviter** · Reflex · relecture : écrire une ligne de détail sans la ligne qu'elle précise, ou la placer ailleurs que juste après elle.

## Jetons consommés

`aplat`, `sur-aplat`, `texte`, `texte-secondaire`, `trait`, `graisse-grasse`, `interligne-corps`, `epaisseur-trait`, `epaisseur-indicateur`, `taille-cellule-a4`, `taille-cellule-ecran`, `taille-legende-a4` (par `--k-rendu-*`), `espace-1`, `espace-2`, `espace-3`, `espace-5`.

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

Par groupes : un `<tbody>` par exigence, sa ligne puis sa ligne de détail.

```html
<table class="k-tableau">
  <caption class="k-tableau__legende">Exigences de la réservation.</caption>
  <thead>
    <tr><th scope="col">Identifiant</th><th scope="col">Intitulé</th><th scope="col">Priorité</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row" rowspan="2" id="res-01">RES-01</th><td>Le membre voit les créneaux libres d'une salle.</td><td>Indispensable</td></tr>
    <tr>
      <td class="k-tableau__detail" colspan="2">
        <p>Les créneaux suivent les horaires d'ouverture du lieu.</p>
        <p><strong>Critères d'acceptation</strong></p>
        <ul class="k-puces"><li>Un créneau pris par un autre membre apparaît occupé en moins de 5 secondes.</li></ul>
      </td>
    </tr>
  </tbody>
  <tbody>
    <!-- l'exigence suivante, sa ligne et son détail -->
  </tbody>
</table>
```
