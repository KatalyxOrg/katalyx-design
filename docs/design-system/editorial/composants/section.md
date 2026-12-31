---
nom: Section
identifiant: [k-section]
statut: Prête
resume: Une partie numérotée du document, dont le numéro se lit dans un carré noir.
rendus: [écran, A4, web]
orange: —
lies: [Sommaire, Surtitre]
---

# Section

## Usage

Découper un document en parties qu'on cite par leur numéro (« voir la section 03 ») : le mémo, la proposition, le rapport. Le numéro dans un carré noir est un trait d'Éditorial, tiré de la Signature « noir en aplats entiers » du Socle (ADR 0001, 0004) : il se reconnaît encore imprimé en noir et blanc.

- Prendre une Section pour chaque partie listée dans le [Sommaire](sommaire.md) ; son `id` est la cible du lien.
- Un intertitre sans numéro reste un simple `h3` dans la Section.
- Une diapositive n'est pas une Section : elle est une page fixe (`.k-page`), voir [Diapositive en aplat](../modeles/diapositive-en-aplat.md).

## Anatomie

- `k-section` : la partie, un `<section>` avec un `id`.
- `k-section__titre` : son titre, un `h2`, au corps du titre de niveau 2 du rendu.
- `k-section__numero` : le numéro sur deux chiffres (`01`, `02`), dans un carré d'aplat de 2,6 fois sa taille, texte `sur-aplat`, en extra-grasse et chiffres tabulaires.

## Variantes

- `k-section--saut` : la Section commence une nouvelle page A4 (une annexe, une partie longue). Sans effet à l'écran.
- `k-section--discret` (web seulement, #109) : la Section pleine largeur sur `fond-discret`, à fond perdu jusqu'aux bords de la page, son contenu dans la colonne de lecture. Pour alterner deux Sections longues qui se suivent.
- `k-section--aplat` (web seulement, #109) : la Section pleine largeur en `aplat`, texte `sur-aplat`, le carré du numéro inversé (`sur-aplat` sur `aplat` devient `aplat` sur `sur-aplat`). Deux fois par page au plus, comme l'[Aplat](aplat.md), pour une Section courte qui porte une seule idée : une preuve chiffrée, un appel final.
- Sur le web, deux Sections se séparent par un seul `intervalle-section` : la page les empile avec `gap-section` (jamais un `py-section` sur chacune, qui doublerait l'écart) ; une Section `--discret` ou `--aplat` prend `intervalle-section-ample` en marge intérieure haute et basse. Aucune Section n'est orange : l'appel final en dégradé orange de l'ancien site devient une Section `--aplat`.

<!-- exemple section:simple -->

## Comportement

Aucune interactivité. À l'écran, les Sections se suivent dans la colonne de lecture ; le Sommaire y mène par leur `id`.

## Impression

- Le titre ne reste jamais seul en bas de page : `break-after: avoid` sur `k-section__titre`.
- Une Section se coupe entre ses blocs, jamais à l'intérieur d'un Composant qui l'interdit (Tableau ligne à ligne, Chiffres clés, Aplat, Encadré).
- `k-section--saut` pose `break-before: page`.
- Le titre de chaque Section devient un signet du PDF (les `h2`, par `outline` de la chaîne).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le numéro dans son carré reste à gauche du titre, qui passe à la ligne à côté de lui.
- Le titre prend `taille-titre-2-web`, qui descend à 28 px.
- Les variantes `k-section--discret` et `k-section--aplat` gardent leur fond à fond perdu ; leur marge latérale passe à `espace-4`, et l'intervalle vertical suit `intervalle-section`, déjà fluide.

## Rédaction

- **Règle** · Reflex · relecture : sur le web, deux Sections `--aplat` ne se suivent jamais, et une page n'en a pas plus de deux.
- **Règle** · Reflex · relecture : le titre d'une Section dit ce qu'elle établit (« Trois chaînes pour un seul métier »), pas son thème (« Contexte »), sauf dans une Forme dont l'ordre des sections est fixé.
- **Règle** · Finish · relecture : un titre de Section tient sur une ligne en A4.

## Accessibilité

- Le titre est un vrai `h2` : il donne le plan du document au lecteur d'écran et les signets du PDF balisé. Le numéro fait partie du nom (« 01 Le contexte »).
- Les Sections ne sautent pas de niveau : un `h3` suit un `h2` (`niveaux-de-titre`).
- Le carré tient le contraste `sur-aplat` sur `aplat` (paire déclarée).

## À faire / À éviter

- **À faire** · Reflex · relecture : numéroter les Sections sur deux chiffres, dans l'ordre du Sommaire.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot du titre en orange ou en italique pour le faire ressortir.
- **À faire** · Reflex · relecture : donner à chaque Section un `id` court en ASCII, cible du Sommaire.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le carré du numéro, ou le remplacer par une pastille ronde.
- **À éviter** · Floor · relecture `mono-decorative` : écrire le numéro en JetBrains Mono.

## Jetons consommés

`aplat`, `sur-aplat`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-serre`, `crenage-titre`, `taille-titre-2-a4`, `taille-titre-2-ecran` (par `--k-rendu-titre-2`), `espace-4`, `espace-5`, `espace-8` ; sur le web, `taille-titre-2-web`, `fond-discret`, `intervalle-section` et `intervalle-section-ample`.

## Balisage

Le numéro est écrit dans le titre, pas généré : il reste dans le texte copié et dans le signet.

```html
<section class="k-section" id="constats">
  <h2 class="k-section__titre"><span class="k-section__numero">02</span> Trois chaînes pour un seul métier</h2>
  <p>…</p>
</section>

<section class="k-section k-section--saut" id="annexes">
  <h2 class="k-section__titre"><span class="k-section__numero">06</span> Annexes</h2>
</section>
```
