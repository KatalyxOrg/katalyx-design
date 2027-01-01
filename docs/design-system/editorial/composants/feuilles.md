---
nom: Feuilles
identifiant: [k-feuilles]
statut: Prête
resume: Trois idées en feuilles de papier superposées, chacune avec son numéro, son texte et sa conclusion sur l'encre.
rendus: [diapo, web]
orange: repère
lies: [Bandeau, Étapes, Grille]
---

# Feuilles

## Usage

Présenter trois idées de même rang, chacune avec ce qu'il faut en conclure : trois causes, trois séances, trois questions ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Les Feuilles remplacent la rangée de trois colonnes de texte au milieu du blanc.

- **Trois, ni plus ni moins** : quatre rubriques courtes vont dans une [Grille](grille.md) en fiches, une suite d'actions dans des [Étapes](etapes.md).
- Sous un [Bandeau](bandeau.md), sur une diapositive de Pierre : le papier s'y détache.
- **Sur une page web**, sous le Bandeau de la section qui présente trois choix, une fois par page : c'est la seule section sur Pierre ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Deux ou trois [Citations](citation.md) en prennent aussi la forme, sur l'encre.

## Anatomie

- `k-feuilles` : la liste ordonnée (`<ol>`), posée sous le Bandeau, qu'elle recouvre.
- `k-feuilles__feuille` : une feuille de 408 × 440 px, un peu plus haute et devant la précédente, avec l'ombre du recouvrement. Son numéro, dans un disque orange de 80 px à cheval sur son bord, vient de la liste.
- Un titre (`h3`), puis un ou deux paragraphes courts.
- `k-feuilles__pied` : la conclusion, sur l'encre, au bas de la feuille.
- **Sur le web**, la section est sur `fond-pierre`. Le Bandeau y est plus haut, et les trois feuilles de `fond` mordent sur lui. Chacune recouvre la précédente de `espace-5` et monte de `espace-4` environ, avec l'ombre `ombre-recouvrement`. Son pied porte le lien, sur l'encre. Le numéro est facultatif : des choix sans ordre n'en ont pas.

## Variantes

- `k-feuilles--large` : une seule feuille, large, sans numéro ni liste (`<div>`), au bas d'une diapositive et devant l'Aplat qui la présente. Elle porte une [Grille](grille.md) de trois colonnes, puis des [Métadonnées](metadonnees.md) : le détail d'une offre, dans la [Diapositive de format](../modeles/diapositive-de-format.md).

<!-- exemple feuilles:simple -->

### Sur le web

<!-- exemple feuilles:web -->

## Comportement

Aucune interactivité.

## Impression

- Une feuille a une hauteur fixe : un texte trop long y serait coupé, et `katalyx-doc` le refuse en citant son passage (`page-fixe-debordee`).
- L'ombre passe à l'impression.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Les feuilles s'empilent sans se recouvrir, dans l'ordre de la source, à `espace-5` l'une de l'autre.
- Seule la première mord sur le Bandeau, et seule elle garde son ombre : les autres ne recouvrent plus rien.

## Rédaction

- **Règle** · Reflex · relecture : les trois titres ont la même forme, et les trois textes une longueur voisine.
- **Règle** · Reflex · relecture : le pied conclut (« Régler d'abord »), il ne répète pas le titre.

## Accessibilité

- Une vraie liste ordonnée : le lecteur d'écran annonce le rang de chaque feuille, puis lit son titre, son texte et sa conclusion.
- `texte` tient 4,5:1 sur `fond`, `sur-aplat` sur `aplat`, `sur-accent` sur `accent` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : dire trois idées d'un même tout, et leur conclusion.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser une illustration dans chaque feuille.
- **À éviter** · Reflex · relecture : sur le web, poser deux sections de Feuilles sur Pierre dans la même page.
- **À faire** · Floor · test, relecture `ombre-editorial` : garder l'ombre à la feuille qui en recouvre une autre, ou qui recouvre un Aplat.
- **À éviter** · Reflex · relecture `kit-de-cartes` : poser deux feuilles larges sur la même diapositive.
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : remplir chaque feuille de texte courant.

## Jetons consommés

`fond`, `espace-5`, `texte`, `aplat`, `sur-aplat`, `accent`, `sur-accent`, `ombre-recouvrement`, `police-titre`, `graisse-extra-grasse`, `taille-chiffre-diapo` (par `--k-rendu-chiffre`), `espace-4` ; sur le web, `fond-pierre`, `taille-titre-3-web` et `pente`.

## Balisage

Le numéro n'est pas écrit : il est donné par la liste.

```html
<ol class="k-feuilles">
  <li class="k-feuilles__feuille">
    <h3>Ses forces</h3>
    <p>Ce que chaque outil fait le mieux.</p>
    <p class="k-feuilles__pied">Choisir selon votre besoin.</p>
  </li>
  <li class="k-feuilles__feuille">…</li>
  <li class="k-feuilles__feuille">…</li>
</ol>
```
