---
nom: Métadonnées
identifiant: [k-meta]
statut: Prête
resume: Qui écrit, pour qui, quand et en quelle version, en une liste de définitions en colonnes.
rendus: [écran, A4, diapo]
orange: —
lies: [Couverture, Mention de diffusion, Grille]
---

# Métadonnées

## Usage

Dire en un coup d'œil d'où vient le document : son auteur, son destinataire, sa date ou sa version, sa nature. Sur la [Première page](../modeles/premiere-page.md), sous la [Couverture](couverture.md) ; sur une diapositive de titre, sous le titre.

- Quatre à six entrées. Au-delà, c'est un [Tableau](tableau.md).
- Une information qui demande une phrase n'est pas une métadonnée : elle va dans le chapo ou dans le texte.

## Anatomie

- `k-meta` : la liste, un `<dl>` en grille de colonnes d'au moins 9 rem, qui se replie seule.
- `k-meta__entree` : une paire, un `<div>` sous un filet `trait` en haut.
- `dt` : l'intitulé, au corps de la légende, en `texte-secondaire`.
- `dd` : la valeur, en grasse.

## Variantes

- `k-meta--lignes` : une entrée par ligne, l'intitulé à gauche au corps du titre de niveau 3, en Bricolage Grotesque, la valeur à droite en texte courant. Les valeurs s'alignent sur le plus long intitulé. Pour dire en une phrase ce qui revient à chacun, dans une colonne de diapositive ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)).

Posées dans un [Aplat](aplat.md) ou dans la [Couverture](couverture.md), les intitulés passent en `sur-aplat-secondaire` ; en lignes, ils gardent la couleur du texte.

<!-- exemple metadonnees:simple -->

<!-- exemple metadonnees:lignes -->

## Comportement

Aucune interactivité. Les colonnes se replient selon la largeur : quatre en A4, une ou deux sur un écran étroit.

## Impression

- La liste ne se coupe jamais entre deux pages : `break-inside: avoid`.
- Elle reste sur la page de son titre : dans la Première page, elle vit dans la page fixe (`.k-page`).

## Rédaction

- **Règle** · Reflex · relecture : un intitulé tient en deux ou trois mots (« Rédigé par », « Pour », « Version »), sans deux-points.
- **Règle** · Reflex · relecture : une date s'écrit en toutes lettres (« 14 décembre 2026 »), jamais en chiffres séparés par des barres obliques.
- **Règle** · Floor · relecture `rien-d-invente` : une valeur inconnue s'écrit `[À compléter]`, jamais une valeur plausible.

## Accessibilité

- `<dl>`, `<dt>` et `<dd>` : le lecteur d'écran annonce chaque paire. Le `<div>` qui groupe une paire est permis par HTML.
- `texte-secondaire` tient 4,5:1 sur `fond`, et `sur-aplat-secondaire` sur `aplat` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : nommer le destinataire par sa fonction quand le document peut circuler.
- **À éviter** · Reflex · relecture `fleche-de-gabarit` : remplacer la liste par une chaîne de valeurs séparées par des barres obliques.
- **À faire** · Reflex · relecture : garder les mêmes intitulés, dans le même ordre, d'un document à l'autre d'une même Forme.
- **À éviter** · Floor · relecture `capitales-espacees` : écrire les intitulés en capitales espacées.

## Jetons consommés

`trait`, `texte-secondaire`, `sur-aplat-secondaire`, `police-titre`, `graisse-normale`, `graisse-grasse`, `interligne-titre`, `epaisseur-trait`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-1`, `espace-2`, `espace-4`, `espace-5`, `espace-6`.

## Balisage

Chaque paire est groupée dans un `<div>` : c'est lui qui porte le filet.

```html
<dl class="k-meta">
  <div class="k-meta__entree"><dt>Rédigé par</dt><dd>L'équipe Katalyx</dd></div>
  <div class="k-meta__entree"><dt>Pour</dt><dd>Les associés de Katalyx</dd></div>
  <div class="k-meta__entree"><dt>Version</dt><dd>14 décembre 2026</dd></div>
  <div class="k-meta__entree"><dt>Nature</dt><dd>Mémo d'analyse</dd></div>
</dl>
```
