# Éditorial se structure par les aplats noirs, sans rayon

Trois directions de la Déclinaison Éditorial ont été prototypées sur un mémo d'analyse, une page de programme de formation et une diapositive : « Aplats », « Lettre » et « Fiches ». On retient **Aplats** : la hiérarchie vient d'aplats noirs entiers (couverture, bandeaux, en-têtes de tableau, numéro de section dans un carré noir), le rayon d'Éditorial est **0**, et l'orange ne marque que le chiffre décisif, en aplat avec du texte noir. C'est la seule des trois qui se reconnaît encore imprimée en noir et blanc, ce que les Signatures exigent (ADR 0001).

Décidé au ticket [Direction visuelle Éditorial](https://github.com/KatalyxOrg/katalyx-design/issues/9). Prototype : branche `proto/direction-editorial`, supprimée depuis ; sa feuille de style est gardée dans [`docs/research/prototypes/direction-editorial.html`](../research/prototypes/direction-editorial.html).

## Emprunts aux deux autres directions

- **De « Fiches »** : la barre des statuts, calculée à partir du tableau qu'elle résume, et la frise d'un déroulé, proportionnelle aux durées. On montre plutôt que dire.
- **De « Lettre »** : la diapositive qui tient en une phrase, comme deuxième Modèle de diapositive, et le billet orange, réservé au prix que Katalyx propose, une fois par document (élargi au mémo d'avant-vente par #40).
- **Temps fort d'une couverture** : le X du logo en très grand, ton sur ton dans l'aplat noir. Il tient en noir et blanc et ne doit rien à un dégradé. Le halo et le grain restent le Temps fort du footer du site.

## Pistes écartées

- **« Lettre » comme base** : agréable, mais elle ne passe pas le test de l'échange, n'importe quel cabinet pourrait la signer.
- **« Fiches » comme base** : elle tire vers le tableau de bord et vers le kit de cartes uniformes.
- **Un rayon de 4 ou de 10 px** : un aplat arrondi se lit comme une carte. Le 10 px du site disparaît.

## Conséquences

- katalyx.fr passe de 10 px à 0 lors de sa migration : c'est le changement visible le plus fort pour le site.
- Un document Éditorial a deux rendus faits des mêmes Composants : un rendu continu à l'écran et un rendu paginé pour l'impression. Comment les produire relève de [Chaîne de production des documents Éditoriaux](https://github.com/KatalyxOrg/katalyx-design/issues/16).
- Les photos légendées comme un reportage restent un trait candidat : le prototype n'a montré qu'un emplacement, faute de vraie photo.
