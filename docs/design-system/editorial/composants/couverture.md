---
nom: Couverture
identifiant: [k-couverture]
statut: Prête
resume: L'aplat d'encre de la première page, avec le logo, la mention de diffusion, le titre, le chapo et le X géant pour Temps fort.
rendus: [écran, A4, diapo]
orange: —
lies: [Mention de diffusion, Métadonnées, Chiffres clés, Surtitre]
---

# Couverture

## Usage

Ouvrir un document long (mémo d'analyse, proposition, rapport) par un aplat d'encre qui porte son titre : c'est la première chose que voit le lecteur, et la forme la plus visible, dans Éditorial, de la Signature « noir en aplats entiers » du Socle (ADR 0001, 0004). Elle se reconnaît encore imprimée en noir et blanc.

- La Couverture est la partie haute de la [Première page](../modeles/premiere-page.md) ; les [Métadonnées](metadonnees.md), les [Chiffres clés](chiffres-cles.md) et la [Phrase-clé](phrase-cle.md) suivent dessous.
- Le X géant est le seul Temps fort du document : aucune autre page n'en porte (`temps-fort-unique`).
- En rendu diapositive, la Couverture est un bloc de papier de 730 px, à fond perdu à gauche, avec son ombre, posé devant le X et son [Disque](disque.md) : c'est la [Diapositive d'ouverture](../modeles/diapositive-d-ouverture.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Elle porte le Surtitre, le titre, et au besoin le chapo ou trois [Puces](puces.md). Une diapositive de titre de partie n'est pas une Couverture : voir le [Cartouche](cartouche.md).

## Anatomie

- `k-couverture` : l'aplat, un `<header>`, en `aplat` avec le texte `sur-aplat`, aux marges intérieures `marge-page`.
- `k-couverture::before` : le X géant, le symbole blanc du logo à 150 % de la hauteur de l'aplat, ton sur ton (opacité 0,075), débordant en bas à droite et coupé par l'aplat. Il est posé par la feuille du paquet, jamais par l'auteur.
- `k-couverture__haut` : la ligne du haut, le logo à gauche, la [Mention de diffusion](mention-de-diffusion.md) à droite.
- `k-couverture__logo` : le logotype blanc, 140 px de large (`logo-largeur`).
- [Surtitre](surtitre.md) (facultatif) : la Forme ou le sujet du document (« Mémo d'analyse »), juste au-dessus du titre.
- `k-couverture__titre` : le titre du document, un `h1`, en extra-grasse, au corps du titre de Couverture du rendu (58 px en A4, 44 px à l'écran, 62 px en diapositive), crénage `document`.
- `k-couverture__chapo` : une ou deux phrases sous le titre, en `sur-aplat-secondaire`.
- `k-couverture__photo` (facultative) : une photo réelle de Katalyx (l'équipe, une séance), une [Figure](figure.md) à fond perdu (`k-figure k-figure--fond-perdu k-couverture__photo`) posée à droite, toute la hauteur, 42 % de la largeur. En diapositive, la photo va dans le Disque. Le texte garde la gauche, et le X géant passe derrière le titre. Le titre ne passe jamais sur la photo : un mot plus large que la colonne se coupe.

## Variantes

Aucune. Le Temps fort est toujours le même X : le X géant ton sur ton dans l'aplat, ou, en diapositive, le [Motif](motif.md) derrière le bloc.

<!-- exemple couverture:simple -->

## Comportement

Aucune interactivité. À l'écran, la Couverture est un bloc de la colonne de lecture, d'au moins 26 rem de haut. Dans une page fixe A4 (`.k-page`), elle prend 56 % de la feuille. En diapositive, elle se centre au-dessus du logo, et fait 570 px de haut au plus.

## Impression

- La Couverture ne se coupe jamais : `break-inside: avoid`.
- Posée dans la [Première page](../modeles/premiere-page.md), elle vit dans une page fixe (`.k-page`), A4 sans marge ni pied courant : katalyx-doc en refuse le débordement (`page-fixe-debordee`).
- L'aplat s'imprime tel quel (`print-color-adjust: exact`) : aucun réglage du lecteur ne doit le blanchir.

## Rédaction

- **Règle** · Reflex · relecture : le titre donne la conclusion du document (« Une seule chaîne pour tous nos documents »), pas son sujet (« Analyse des chaînes de rendu »).
- **Règle** · Reflex · relecture : le chapo tient en deux phrases au plus et dit ce que le lecteur trouvera ou décidera.
- **Règle** · Reflex · relecture `titre-colore` : aucun mot du titre mis en valeur par la couleur, l'italique ou la graisse.

## Accessibilité

- Le titre est le seul `h1` du document ; il ouvre le plan lu par le lecteur d'écran et le premier signet du PDF.
- Le logo porte `alt="Katalyx"` ; le X géant est un fond décoratif posé par un pseudo-élément, hors de l'arbre d'accessibilité.
- `sur-aplat` et `sur-aplat-secondaire` tiennent 4,5:1 sur `aplat` (paires déclarées).

## À faire / À éviter

- **À faire** · Floor · relecture `logo-trop-petit` : poser le logotype à 140 px de large au moins, par `data-k-logo="logo-blanc"`.
- **À éviter** · Floor · relecture `logo-deforme` : recolorer le logo, le détourer ou le poser dans une boîte sur l'aplat.
- **À faire** · Floor · relecture `photo-hors-katalyx` : ne poser en `k-couverture__photo` qu'une photo réelle de Katalyx ou d'un client, avec l'accord des personnes.
- **À éviter** · Floor · lint `degrade-ou-halo` : fondre la photo dans l'aplat par un dégradé ou un halo.
- **À faire** · Floor · relecture `temps-fort-unique` : dans un A4, garder le X géant pour la seule Couverture.
- **À éviter** · Floor · lint `degrade-ou-halo` : remplacer l'aplat par un dégradé, un halo ou un grain.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser la Couverture en aplat orange.

## Jetons consommés

`fond`, `texte`, `ombre-recouvrement` (en diapositive), `aplat`, `sur-aplat`, `sur-aplat-secondaire`, `police-titre`, `graisse-extra-grasse`, `interligne-serre`, `interligne-corps`, `crenage-document`, `taille-couverture-a4`, `taille-couverture-ecran` (par `--k-rendu-couverture`), `taille-chapo-a4`, `taille-chapo-ecran` (par `--k-rendu-chapo`), `logo-largeur`, `marge-page`, `taille-titre-1-diapo` (par `--k-rendu-couverture`), `espace-4`, `espace-5`, `espace-6`, `espace-8`.

## Balisage

Le logo et le X sont fournis par katalyx-doc : l'auteur n'écrit que le marqueur `data-k-logo`. Le titre et le chapo sont des enfants directs de la Couverture : le titre se pose en bas de l'aplat.

```html
<header class="k-couverture">
  <div class="k-couverture__haut">
    <img class="k-couverture__logo" data-k-logo="logo-blanc" alt="Katalyx">
    <p class="k-diffusion">Interne, ne pas diffuser</p>
  </div>
  <h1 class="k-couverture__titre">Une seule chaîne pour tous nos documents</h1>
  <p class="k-couverture__chapo">Trois feuilles de style, trois chaînes de rendu : ce qu'elles coûtent, et ce que la commande katalyx-doc change.</p>
</header>
```
