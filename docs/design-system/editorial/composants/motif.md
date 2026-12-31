---
nom: Motif
identifiant: [k-motif]
statut: Prête
resume: Les diagonales du X du symbole et un disque orange, à fond perdu dans la moitié droite ou un coin d'une diapositive : une Signature du Socle.
rendus: [diapo]
orange: repère
lies: [Aplat, Couverture, Phrase-clé]
---

# Motif

## Usage

Porter l'identité de Katalyx sur les diapositives qui ouvrent, découpent et ferment une présentation, sans photo ni illustration : les diagonales du X du symbole, à sa pente, et un disque orange, repris de la page 2 de la charte. Le Motif porte une **Signature du Socle**, le X du symbole ([ADR 0001](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0001-personnalite-et-signatures-du-socle.md) amendé par l'[ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md)) : comme le logo, il appartient au Socle, et cette Fiche fixe où il paraît.

- **Présentations seulement**, et sur quatre diapositives : l'ouverture, l'intercalaire, la phrase-clé ([Diapositive en une phrase](../modeles/diapositive-en-une-phrase.md)) et la [Dernière page](../modeles/derniere-page.md). Nulle part ailleurs (`motif-hors-place`). `katalyx-doc` refuse un Motif dans un document qui n'est pas une présentation.
- Une diapositive de contenu (Puces, Tableau, Étapes) n'en porte pas : le Motif y deviendrait un décor.
- Une diapositive porte un Motif au plus, et pas en même temps qu'une [Illustration](illustration.md) ou une photo : une seule image par diapositive.

## Anatomie

- L'emplacement, dans le document : un élément vide qui porte `data-k-motif`, posé en premier dans la diapositive ou dans l'[Aplat](aplat.md) qu'il habille.
- `k-motif` : le `<svg>` que `katalyx-doc` met à sa place, en position absolue dans la diapositive (ou dans l'Aplat qui le porte), derrière rien. Il porte `data-k-fond-perdu` et `aria-hidden="true"`.
- `k-motif__forme` : les trois diagonales du X, à la pente du symbole (64 / 50), deux dans un sens et une dans l'autre, en formes pleines sans trait : `texte` à 7 % sur le fond, `sur-aplat` à 9 % sur l'aplat.
- `k-motif__disque` : un disque `accent` d'environ 70 pt, posé entre deux diagonales. C'est un repère, pas un fond (`aplat-orange-diapo`).

## Variantes

- **À droite** (`data-k-motif` ou `data-k-motif="droite"`, le défaut) : la moitié droite de la diapositive, toute la hauteur. Le texte garde la moitié gauche.
- **Dans le coin** (`data-k-motif="coin"`, classe `k-motif--coin`) : le coin bas droit, un tiers de la largeur et trois cinquièmes de la hauteur, le disque compris. Pour une diapositive dont le texte occupe plus de la moitié de la largeur, en haut et à gauche.
- **Sur l'aplat** : posé dans un [Aplat](aplat.md), le Motif se place dans l'Aplat et passe en `sur-aplat` ; le disque reste orange.
- **Sur la Couverture** : posé dans la [Couverture](couverture.md) d'une [Diapositive d'ouverture](../modeles/diapositive-d-ouverture.md) sans photo, le Motif passe en `sur-aplat` et prend la place du X géant, qu'il reprend : le X ne paraît qu'une fois sur la diapositive.

Le Pied de page d'une diapositive qui porte le Motif passe à gauche, dans la disposition du Modèle : le Motif ne passe pas plus sous le numéro et le logo que sous le titre.

Toute autre valeur refuse le rendu, avec la liste des variantes.

<!-- exemple motif:droite -->

<!-- exemple motif:coin -->

<!-- exemple motif:aplat -->

## Comportement

Aucune interactivité. `katalyx-doc` remplace l'emplacement par le Motif avant toute vérification ; rendre deux fois donne le même HTML. Le Motif est à fond perdu par construction : la vérification 3 (`page-fixe-debordee`) ne le mesure pas, et bloque toujours un texte qui déborde ailleurs dans la page.

## Impression

Le Motif est un SVG vectoriel, recadré par la diapositive : il reste net dans le PDF et ne se coupe jamais, puisqu'il vit sur une page de taille fixe. L'opacité des diagonales passe à l'impression comme à l'écran (`printBackground`).

## Rédaction

- **Règle** · Reflex · relecture `motif-hors-place` : le Motif accompagne un titre ou une phrase, jamais un contenu à lire (Puces, Tableau, Étapes).

## Accessibilité

- Le Motif est décoratif : `aria-hidden="true"`, il n'est pas lu et ne figure pas dans l'arbre du PDF balisé.
- Il ne passe jamais derrière un texte : le texte de la diapositive garde son contraste plein (`texte` sur `fond`, `sur-aplat` sur `aplat`), sans le Motif sous lui.
- Le disque orange ne porte aucune information.

## À faire / À éviter

- **À faire** · Reflex · relecture `motif-hors-place` : poser le Motif à droite d'une Diapositive intercalaire, le titre de la partie à gauche.
- **À éviter** · Reflex · relecture `motif-hors-place` : poser le Motif sous un texte, ou sur une diapositive de Puces.
- **À faire** · Floor · test, relecture `aplat-orange-diapo` : garder un seul disque orange, d'environ 70 pt, comme repère.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : agrandir le disque jusqu'à en faire un fond, ou passer les diagonales en orange.
- **À faire** · Floor · relecture : prendre le Motif du paquet (`data-k-motif`), tel quel.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner les diagonales dans le document, en changer la pente ou l'opacité.

## Jetons consommés

`texte`, `sur-aplat`, `accent`.

## Balisage

L'auteur n'écrit que l'emplacement ; `katalyx-doc` y met le Motif.

```html
<!-- Dans le document : à droite (le défaut), ou dans le coin -->
<section class="k-page" data-k-modele="diapositive-en-une-phrase">
  <div data-k-motif></div>
  <div class="k-phrase k-phrase--affiche">…</div>
</section>

<div data-k-motif="coin"></div>

<!-- Dans le HTML livré -->
<svg class="k-motif k-motif--coin" data-k-motif="coin" data-k-fond-perdu aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 540" preserveAspectRatio="xMaxYMax slice">
  <polygon class="k-motif__forme" points="…"/>
  …
  <circle class="k-motif__disque" cx="340" cy="170" r="35"/>
</svg>
```
