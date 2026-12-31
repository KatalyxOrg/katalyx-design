---
nom: Cartouche
identifiant: [k-cartouche]
statut: Prête
resume: Le bloc opaque qui porte le titre d'une partie devant le X, à fond perdu à gauche, avec son ombre.
rendus: [diapo]
orange: —
lies: [Motif, Disque, Couverture, Surtitre]
---

# Cartouche

## Usage

Poser un titre devant le X sans que ses diagonales passent sous le texte : un bloc opaque, à fond perdu à gauche, qui recouvre le [Motif](motif.md) et le bord du [Disque](disque.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Pour la [Diapositive intercalaire](../modeles/diapositive-intercalaire.md).

- Le titre de la présentation a sa [Couverture](couverture.md), le même bloc avec le chapo et les Puces.

## Anatomie

- `k-cartouche` : le bloc, 650 px de large, centré en hauteur, avec l'ombre du recouvrement.
- Un [Surtitre](surtitre.md) (« Partie 2 »), puis le titre (`h2`), à 74 px.

## Variantes

- De papier, le défaut, sur une diapositive d'encre.
- `k-cartouche--encre` : à l'encre, sur une diapositive de Pierre.

<!-- exemple cartouche:papier -->

<!-- exemple cartouche:encre -->

## Comportement

Aucune interactivité.

## Impression

Le Cartouche fait 540 px de haut au plus : un titre plus long est refusé, avec son passage (`page-fixe-debordee`).

## Rédaction

- **Règle** · Reflex · relecture : le titre nomme la partie en six mots environ ; douze est le plafond (`titre-diapo-long`).

## Accessibilité

- Le titre est un `h2` : chaque partie devient un signet du PDF.
- `texte` tient 4,5:1 sur `fond`, `sur-aplat` sur `aplat` (paires déclarées) ; aucune diagonale ne passe sous le texte.

## À faire / À éviter

- **À faire** · Reflex · relecture : prendre le Cartouche qui tranche sur le fond, papier sur encre, encre sur Pierre.
- **À éviter** · Reflex · katalyx-doc, relecture `motif-hors-place` : poser un titre directement sur le X, sans Cartouche.
- **À faire** · Floor · test, relecture `ombre-editorial` : garder son ombre au bloc qui recouvre le X.
- **À éviter** · Reflex · relecture : y mettre un contenu (Puces, Étapes) ; une intercalaire ne porte que son titre.

## Jetons consommés

`fond`, `texte`, `aplat`, `sur-aplat`, `ombre-recouvrement`, `taille-intercalaire-diapo`, `marge-page`.

## Balisage

Le Surtitre, puis le titre ; `k-cartouche--encre` s'ajoute sur Pierre.

```html
<div class="k-cartouche">
  <p class="k-surtitre">Partie 2</p>
  <h2>Les bases pour bien parler à l'IA</h2>
</div>
```
