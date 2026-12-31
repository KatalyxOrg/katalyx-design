---
nom: Couverture
identifiant: [k-couverture]
statut: Prête
resume: Le titre d'un document ; en A4, sur un aplat devant le X, ou en bandeau pour un document court.
rendus: [écran, A4, diapo]
orange: —
lies: [Motif, Disque, Bandeau, Mention de diffusion, Surtitre]
---

# Couverture

## Usage

Ouvrir un document par un aplat d'encre qui porte son titre : c'est la première chose que voit le lecteur ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Elle a deux formes en A4 :

- **Pleine page**, le défaut : posée dans la [Première page](../modeles/premiere-page.md), devant le [Motif](motif.md) et son [Disque](disque.md), avec le [Sommaire](sommaire.md) dessous. Les [Métadonnées](metadonnees.md), les [Chiffres clés](chiffres-cles.md) et la [Phrase-clé](phrase-cle.md) ouvrent la page 2.
- **En bandeau**, pour la `fiche`, l'`aide-memoire` et l'`evaluation` : posée hors d'une page fixe, en premier dans `<body>`, elle occupe le haut de la première page et laisse la place au contenu.
- Le X est le seul Temps fort du document : aucune page intérieure n'en porte (`temps-fort-unique`).
- En rendu diapositive, la Couverture est un bloc de papier de 730 px, à fond perdu à gauche, avec son ombre, posé devant le X et son [Disque](disque.md) : c'est la [Diapositive d'ouverture](../modeles/diapositive-d-ouverture.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Elle porte le Surtitre, le titre, et au besoin le chapo ou trois [Puces](puces.md). Une diapositive de titre de partie n'est pas une Couverture : voir le [Cartouche](cartouche.md).

## Anatomie

- `k-couverture` : l'aplat, un `<header>`, en `aplat` avec le texte `sur-aplat`. Pleine page, il va d'un bord à l'autre, commence à 486 px du haut, recouvre le bas du Disque et porte l'ombre `ombre-recouvrement`. En bandeau, il a la forme du [Bandeau](bandeau.md), avec sa bande orange.
- `k-couverture__haut` (en bandeau) : la ligne du haut, le logo blanc à gauche, la [Mention de diffusion](mention-de-diffusion.md) à droite.
- `k-couverture__bas` (pleine page) : la ligne du bas de la page, sur Pierre, le logo tout encre à gauche, la Mention de diffusion à droite. Elle suit le Sommaire, hors de l'aplat.
- `k-couverture__logo` : le logotype, 140 px de large (`logo-largeur`) : `logo-blanc` sur le bandeau, `logo-encre` sur Pierre.
- [Surtitre](surtitre.md) (facultatif) : la Forme ou le sujet du document (« Mémo d'analyse »), juste au-dessus du titre.
- `k-couverture__titre` : le titre du document, un `h1`, en extra-grasse, au corps du titre de Couverture du rendu (58 px en A4, 44 px en bandeau et à l'écran, 62 px en diapositive), crénage `document`.
- `k-couverture__chapo` : une ou deux phrases sous le titre.
- Une photo réelle de Katalyx (l'équipe, une séance) va dans le [Disque](disque.md). `k-couverture__photo`, une [Figure](figure.md) à fond perdu sur 42 % de la largeur, reste lue pour les documents d'avant la 3.0.0.

## Variantes

Aucune classe : la place de la Couverture, dans une page fixe ou hors d'elle, donne sa forme.

<!-- exemple couverture:simple -->

## Comportement

Aucune interactivité. À l'écran, le X, le Disque et l'aplat suivent la largeur de la colonne, et le Sommaire passe sur une colonne dans une fenêtre étroite. En bandeau, la diagonale n'y coupe plus que le coin bas. En diapositive, elle se centre au-dessus du logo, et fait 570 px de haut au plus.

## Impression

- La Couverture ne se coupe jamais : `break-inside: avoid`.
- Posée dans la [Première page](../modeles/premiere-page.md), elle vit dans une page fixe (`.k-page`), A4 sans marge ni pied courant : katalyx-doc en refuse le débordement (`page-fixe-debordee`).
- En bandeau, elle part du bord haut de la page 1, sans marge ; la marge Pierre commence sous elle.
- L'aplat s'imprime tel quel (`print-color-adjust: exact`) : aucun réglage du lecteur ne doit le blanchir.

## Rédaction

- **Règle** · Reflex · relecture : le titre donne la conclusion du document (« Une seule chaîne pour tous nos documents »), pas son sujet (« Analyse des chaînes de rendu »).
- **Règle** · Reflex · relecture : le chapo tient en deux phrases au plus et dit ce que le lecteur trouvera ou décidera.
- **Règle** · Reflex · relecture `titre-colore` : aucun mot du titre mis en valeur par la couleur, l'italique ou la graisse.

## Accessibilité

- Le titre est le seul `h1` du document ; il ouvre le plan lu par le lecteur d'écran et le premier signet du PDF.
- Le logo porte `alt="Katalyx"` ; le X est décoratif (`aria-hidden`), hors de l'arbre d'accessibilité.
- `sur-aplat` et `sur-aplat-secondaire` tiennent 4,5:1 sur `aplat` (paires déclarées).

## À faire / À éviter

- **À faire** · Floor · relecture `logo-trop-petit` : poser le logotype à 140 px de large au moins, par `data-k-logo`.
- **À éviter** · Floor · relecture `logo-deforme` : recolorer le logo, le détourer ou le poser dans une boîte sur l'aplat.
- **À faire** · Floor · relecture `photo-hors-katalyx` : ne poser dans le Disque qu'une photo réelle de Katalyx ou d'un client, avec l'accord des personnes.
- **À éviter** · Floor · lint `degrade-ou-halo` : fondre la photo dans l'aplat par un dégradé ou un halo.
- **À faire** · Floor · relecture `temps-fort-unique` : dans un A4, garder le X pour la seule Couverture.
- **À éviter** · Floor · lint `degrade-ou-halo` : remplacer l'aplat par un dégradé, un halo ou un grain.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser la Couverture en aplat orange.

## Jetons consommés

`fond`, `fond-pierre`, `texte`, `accent`, `ombre-recouvrement`, `aplat`, `sur-aplat`, `sur-aplat-secondaire`, `police-titre`, `graisse-extra-grasse`, `interligne-serre`, `interligne-corps`, `crenage-document`, `taille-couverture-a4`, `taille-couverture-ecran` (par `--k-rendu-couverture`), `taille-chapo-a4`, `taille-chapo-ecran` (par `--k-rendu-chapo`), `logo-largeur`, `marge-page`, `taille-titre-1-diapo` (par `--k-rendu-couverture`), `espace-3`, `espace-4`, `espace-5`, `espace-6`, `espace-8`.

## Balisage

En bandeau, en premier dans `<body>`. Le logo est fourni par katalyx-doc : l'auteur n'écrit que le marqueur `data-k-logo`. Pleine page, le balisage est celui de la [Première page](../modeles/premiere-page.md).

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
