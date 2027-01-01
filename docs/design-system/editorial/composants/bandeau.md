---
nom: Bandeau
identifiant: [k-bandeau]
statut: Prête
resume: Un titre sur l'encre, coupé en diagonale à la pente du X, et sa bande orange.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Surtitre, Feuilles, Figure, Section]
---

# Bandeau

## Usage

Donner du poids au titre d'une page qui se lit sans remplir la page : l'encre s'arrête en diagonale, à la pente du X, et une bande orange la suit ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). C'est le titre des [Diapositives pleine largeur](../modeles/diapositive-pleine-largeur.md), [en feuilles](../modeles/diapositive-en-feuilles.md) et [de capture](../modeles/diapositive-de-capture.md).

- Une page qui montre (ouverture, intercalaire, phrase-clé) n'en a pas : elle a le X.
- Un titre à côté d'une longue liste va dans un [Panneau](panneau.md).
- Dans un document A4, le titre d'une [Section](section.md) et la [Couverture](couverture.md) d'un document court ont cette forme d'eux-mêmes : l'auteur garde leurs classes.
- **Sur une page web**, il titre une section principale, pour la repérer en parcourant la page ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Jamais deux sections de suite, et pas chaque titre : une section secondaire garde un titre nu.

## Anatomie

- `k-bandeau` : le bloc, un `<header>`, texte en `sur-aplat`. L'encre et la bande sont deux pseudo-éléments inclinés, qui suivent sa hauteur.
- Un [Surtitre](surtitre.md) facultatif, puis le titre (`h2`), deux lignes au plus.
- Ses mesures sont des variables : `--k-bandeau-largeur` (1010 px, au bord haut), `--k-bandeau-ecart` (28 px), `--k-bandeau-bande` (66 px), `--k-bandeau-reserve` (ce que le texte laisse à la diagonale) et `--k-bandeau-hauteur`.
- **Sur le web**, deux `<span aria-hidden="true">` inclinés par le rôle `pente` (classe `-skew-x-pente`, `transform-origin` en haut à droite) : l'encre (`aplat`) et la bande (`accent`, `espace-7` de large), séparées par `espace-5`. Il part du bord gauche de l'écran, son titre aligné sur la page, et s'arrête après lui. Sa marge droite laisse au texte la place de la diagonale : 0,63 fois la hauteur, en plus de la bande.

## Variantes

- **Sa hauteur** suit ce qui le recouvre, sur une diapositive : 176 px, 290 px sous des [Feuilles](feuilles.md) ou un escalier du [Schéma](schema.md), 230 px sous une capture (`k-figure--devant`), 128 px au-dessus d'une synthèse de la [Grille](grille.md), dont le titre tient alors sur une ligne. L'auteur ne la règle pas.
- `k-bandeau--conclusion` : une phrase en texte courant, au bas de la diapositive, coupée du même biais, sans bande orange. Le Pied de page reste à sa droite, sur le fond. Elle peut commencer par un titre court (`h3`), posé à gauche de la phrase, ou porter le [Contact](contact.md) d'une Dernière page.

<!-- exemple bandeau:simple -->

<!-- exemple bandeau:conclusion -->

<!-- exemple bandeau:section -->

### Sur le web

<!-- exemple bandeau:web -->

## Comportement

Aucune interactivité. Sur une diapositive, le contenu qui suit le Bandeau se centre dans la hauteur qui reste, au-dessus du Pied de page ou de la conclusion : aucune grille à écrire.

## Impression

- Le Bandeau ne se coupe jamais : `break-inside: avoid`.
- Sur une diapositive, sa hauteur est fixe : un titre de plus de deux lignes est coupé, et `katalyx-doc` le refuse en citant son passage (`page-fixe-debordee`).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le Bandeau garde sa diagonale et sa pente, avec une bande plus fine : `espace-4`, à `espace-2` de l'encre.
- Il prend la largeur qu'il lui faut, jusqu'à celle de l'écran. Son titre reste entier : il passe à la ligne avant la diagonale, et le Bandeau grandit avec lui.

## Rédaction

- **Règle** · Reflex · relecture : le titre donne la conclusion de la page, en deux lignes au plus.
- **Règle** · Reflex · relecture : la conclusion dit ce qu'il faut faire de la page, en une phrase ; jamais un deuxième titre.

## Accessibilité

- Le titre est un `h2`, premier contenu de la page après son Surtitre.
- L'encre et la bande sont des pseudo-éléments : ni l'une ni l'autre n'est lue.
- `sur-aplat` tient 4,5:1 sur `aplat` (paire déclarée).

## À faire / À éviter

- **À faire** · Reflex · relecture : alterner le fond de la page, papier puis Pierre, d'une diapositive à l'autre.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le Bandeau en orange, ou élargir sa bande.
- **À faire** · Floor · katalyx-doc `page-fixe-debordee` : raccourcir un titre qui ne tient pas en deux lignes.
- **À éviter** · Reflex · relecture : sur le web, poser un Bandeau sur chaque titre, ou sur deux sections qui se suivent.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner la diagonale dans le document, ou en changer la pente.

## Jetons consommés

`aplat`, `sur-aplat`, `accent`, `pente`, `marge-page`, `espace-4`, `espace-5` ; sur le web, `taille-titre-2-web`, `espace-2` et `espace-7`.

## Balisage

Un `<header>` pour le titre, un `<div>` pour la conclusion ; la diagonale et la bande viennent de la feuille.

```html
<section class="k-page" data-k-modele="diapositive-pleine-largeur">
  <header class="k-bandeau">
    <p class="k-surtitre">Séance de trois heures</p>
    <h2>Le déroulé de la matinée</h2>
  </header>
  …
  <div class="k-bandeau k-bandeau--conclusion">
    <p>Ces quatre éléments servent dans les quatre outils.</p>
  </div>
</section>
```
