---
nom: Section
identifiant: [k-section]
statut: Prête
resume: Une partie numérotée du document, ouverte par un bandeau et son numéro dans un disque orange ; sur le web, un bandeau pour les sections principales.
rendus: [écran, A4, web]
orange: repère
lies: [Bandeau, Sommaire, Surtitre]
---

# Section

## Usage

Découper un document en parties qu'on cite par leur numéro (« voir la section 3 ») : le mémo, la proposition, le rapport. Dans un document, chaque Section s'ouvre par un [Bandeau](bandeau.md) à fond perdu, son numéro dans un disque orange : on la retrouve en feuilletant ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Sur le `web`, un [Bandeau](bandeau.md) titre les sections principales, jamais deux de suite, et les autres gardent un titre nu ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).

- Prendre une Section pour chaque partie listée dans le [Sommaire](sommaire.md) ; son `id` est la cible du lien.
- Un intertitre sans numéro reste un simple `h3` dans la Section.
- Une diapositive n'est pas une Section : elle est une page fixe (`.k-page`), voir [Diapositive en aplat](../modeles/diapositive-en-aplat.md).

## Anatomie

- `k-section` : la partie, un `<section>` avec un `id`.
- `k-section__titre` : son titre, un `h2`, au corps du titre de niveau 2 du rendu. À l'écran et en A4, c'est un Bandeau à l'encre, texte `sur-aplat`, de 78 px de haut au moins, du bord gauche de la page à sa bande orange.
- À l'ouverture, au besoin, un [Disque](disque.md) avec une [Illustration](illustration.md), juste après le titre : le texte commence à côté de lui. En A4 et à l'écran, une par Section, et jamais plus bas ([ADR 0022](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)).
- `k-section__numero` : le numéro (`1`, `2`, ou `A1` pour une annexe), à l'encre dans un disque `accent` de 76 px, posé sur la marge Pierre. Sur le `web`, facultatif : dans un [Disque](disque.md) orange de 64 px, à gauche d'un titre nu, jamais dans un Bandeau.

## Variantes

- `k-section--saut` : la Section commence une nouvelle page A4 (une annexe, une partie longue). Sans effet à l'écran. À ne pas prendre quand elle laisse derrière elle une page presque vide.
- `k-section--discret` (web seulement, #109) : une section secondaire, pleine largeur, sur `fond-pierre-clair`, à fond perdu jusqu'aux bords de la page, son contenu dans la colonne de lecture. Pour alterner deux Sections longues qui se suivent.
- `k-section--aplat` (web seulement, #109) : la Section pleine largeur en `aplat`, texte `sur-aplat`, le Disque du numéro restant orange. Deux fois par page au plus, comme l'[Aplat](aplat.md), pour une Section courte qui porte une seule idée : une preuve chiffrée, un appel final.
- **Sur Pierre** (web seulement) : la section de [Feuilles](feuilles.md), une par page, et jamais deux sections de suite sur Pierre ou Pierre clair.
- Sur le web, deux Sections se séparent par un seul `intervalle-section` : la page les empile avec `gap-section` (jamais un `py-section` sur chacune, qui doublerait l'écart) ; une Section `--discret` ou `--aplat` prend `intervalle-section-ample` en marge intérieure haute et basse. Aucune Section n'est orange : l'appel final en dégradé orange de l'ancien site devient une Section `--aplat`.

<!-- exemple section:simple -->

<!-- exemple section:web -->

## Comportement

Aucune interactivité. À l'écran, les Sections se suivent dans la colonne de lecture ; le Sommaire y mène par leur `id`.

## Impression

- Le titre ne reste jamais seul en bas de page : `break-after: avoid` sur `k-section__titre`, et sur le Surtitre ou le paragraphe qui le suit.
- Une Section se coupe entre ses blocs, jamais à l'intérieur d'un Composant qui l'interdit (Tableau ligne à ligne, Chiffres clés, Aplat, Encadré).
- `k-section--saut` pose `break-before: page`.
- Le titre de chaque Section devient un signet du PDF (les `h2`, par `outline` de la chaîne).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le numéro dans son Disque reste à gauche du titre, qui passe à la ligne à côté de lui. Le titre en Bandeau suit la rubrique de sa Fiche.
- Le titre prend `taille-titre-2-web`, qui descend à 28 px.
- Les variantes `k-section--discret` et `k-section--aplat` gardent leur fond à fond perdu ; leur marge latérale passe à `espace-4`, et l'intervalle vertical suit `intervalle-section`, déjà fluide.

## Rédaction

- **Règle** · Reflex · relecture : sur le web, deux Sections `--aplat` ne se suivent jamais, et une page n'en a pas plus de deux.
- **Règle** · Reflex · relecture : le titre d'une Section dit ce qu'elle établit (« Trois chaînes pour un seul métier »), pas son thème (« Contexte »), sauf dans une Forme dont l'ordre des sections est fixé.
- **Règle** · Finish · relecture : un titre de Section tient sur une ligne en A4, deux au plus : le Bandeau grandit avec lui.

## Accessibilité

- Le titre est un vrai `h2` : il donne le plan du document au lecteur d'écran et les signets du PDF balisé. Le numéro fait partie du nom (« 1 Le contexte »).
- Les Sections ne sautent pas de niveau : un `h3` suit un `h2` (`niveaux-de-titre`).
- `sur-aplat` tient 4,5:1 sur `aplat`, `sur-accent` sur `accent` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : numéroter les Sections dans l'ordre du Sommaire, avec les mêmes numéros.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot du titre en orange ou en italique pour le faire ressortir.
- **À faire** · Reflex · relecture : donner à chaque Section un `id` court en ASCII, cible du Sommaire.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les coins du Bandeau, ou ceux d'une section sur Pierre clair.
- **À éviter** · Floor · relecture `mono-decorative` : écrire le numéro en JetBrains Mono.

## Jetons consommés

`aplat`, `sur-aplat`, `accent`, `sur-accent`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-serre`, `crenage-titre`, `taille-titre-2-a4`, `taille-titre-2-ecran` (par `--k-rendu-titre-2`), `espace-4`, `espace-5`, `espace-8` ; sur le web, `taille-titre-2-web`, `fond-pierre`, `fond-pierre-clair`, `intervalle-section` et `intervalle-section-ample`.

## Balisage

Le numéro est écrit dans le titre, pas généré : il reste dans le texte copié et dans le signet.

```html
<section class="k-section" id="constats">
  <h2 class="k-section__titre"><span class="k-section__numero">2</span> Trois chaînes pour un seul métier</h2>
  <p>…</p>
</section>

<section class="k-section k-section--saut" id="annexes">
  <h2 class="k-section__titre"><span class="k-section__numero">6</span> Annexes</h2>
</section>
```
