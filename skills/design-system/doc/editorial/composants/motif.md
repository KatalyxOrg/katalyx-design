---
nom: Motif
identifiant: [k-motif]
statut: Prête
resume: Le X du symbole en pleines formes, à l'encre et à l'orange, à fond perdu sur les pages qui montrent, et derrière la photo de l'Ouverture et du footer d'une page web ; une Signature du Socle.
rendus: [A4, diapo, web]
orange: repère
lies: [Disque, Cartouche, Couverture, Phrase-clé]
---

# Motif

## Usage

Faire reconnaître Katalyx dès la première page, et à chaque partie : le X du symbole, en très grand, ses diagonales à l'encre et à l'orange, coupé par les bords ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Le Motif porte une **Signature du Socle** ([ADR 0001](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0001-personnalite-et-signatures-du-socle.md)) : comme le logo, il appartient au Socle, et cette Fiche fixe où il paraît.

- **Les pages qui montrent, et elles seules** : l'ouverture, l'intercalaire, la phrase-clé et la dernière page d'une présentation, la couverture d'un A4, la première page du document et la seule de ce Modèle (`motif-hors-place`). `katalyx-doc` refuse le rendu ailleurs.
- **Sur une page web, à deux places** : l'[Ouverture de page](../modeles/ouverture-de-page.md), derrière la photo ou le bloc de droite, et le footer, derrière sa photo ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Dans aucune autre section.
- **Un texte ne passe dessus que par un bloc opaque** : un [Cartouche](cartouche.md), une [Couverture](couverture.md), un [Disque](disque.md).
- Il se lit avec le Disque qu'il entoure, dont le centre est le sien.

## Anatomie

- L'emplacement, dans le document : un élément vide qui porte `data-k-motif`, enfant direct de la page fixe, posé en premier. Le Modèle de la page (`data-k-modele`) dit sa place.
- `k-motif` : le `<svg>` que `katalyx-doc` met à sa place, à la taille de la page, dessiné depuis le symbole du paquet. Il se peint sur le fond et sous tout le reste.
- `k-motif__encre` : les grandes diagonales, à l'encre sur Pierre et sur le papier, au Pierre sur l'encre.
- `k-motif__orange` : les deux diagonales fines, en `accent`.
- **Sur le web**, une image du paquet, qu'un site sert à l'adresse de son choix : `@katalyx/design/motif/x-sur-clair.svg` sur le papier et sur Pierre, `x-sur-encre.svg` sur l'encre, ses grandes diagonales au Pierre. Elle est centrée sur la photo qui la recouvre, large d'environ deux fois cette photo, et la section la coupe (`overflow: clip`).

## Variantes

La variante dit la place, et le cadrage qui va avec. L'auteur ne l'écrit pas : le Modèle la donne.

| Variante | Modèle | Format |
|---|---|---|
| `k-motif--ouverture` | `diapositive-d-ouverture` | présentation |
| `k-motif--intercalaire` | `diapositive-intercalaire` | présentation |
| `k-motif--phrase` | `diapositive-en-une-phrase` | présentation |
| `k-motif--derniere-page` | `derniere-page` | présentation |
| `k-motif--couverture` | `premiere-page` | A4 |

Une autre valeur, ou une autre place, refuse le rendu.

<!-- exemple motif:ouverture -->

<!-- exemple motif:intercalaire -->

<!-- exemple motif:pierre -->

<!-- exemple motif:couverture -->

### Sur le web

Dans le footer, sur l'encre ; l'[Ouverture de page](../modeles/ouverture-de-page.md) montre l'autre place.

<!-- exemple motif:web -->

## Comportement

Aucune interactivité. `katalyx-doc` remplace l'emplacement par le Motif avant toute vérification ; rendre deux fois donne le même HTML. Le Motif est à fond perdu par construction : `page-fixe-debordee` ne le mesure pas, et bloque toujours un texte qui déborde ailleurs dans la page.

## Impression

Le Motif est un SVG vectoriel à la taille de sa page, qui le coupe : il reste net, et ne passe jamais sur la page suivante.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le X reste derrière la photo, qu'il dépasse de 28 à 44 px au-dessus et au-dessous, et jusqu'aux bords de l'écran. Il y fait 35 à 42 rem de large, selon la hauteur de ce qui le recouvre.
- Un bloc à cette taille le coupe (`overflow: hidden`) : la page ne défile jamais à l'horizontale.
- Il ne touche ni bouton ni texte : ce qui précède et ce qui suit laissent plus que ce dépassement.

## Rédaction

- **Règle** · Reflex · katalyx-doc, relecture `motif-hors-place` : le Motif accompagne un titre ou une phrase, jamais un contenu à lire (Tableau, Étapes).

## Accessibilité

- Le Motif est décoratif : `aria-hidden="true"`, et `alt=""` sur une image ; il n'est pas lu et ne figure pas dans l'arbre du PDF balisé.
- Sur une diapositive, le numéro et le logo du [Pied de page](pied-de-page.md) passent à gauche, sur le fond uni : jamais sur une diagonale.

## À faire / À éviter

- **À faire** · Reflex · katalyx-doc, relecture `motif-hors-place` : ouvrir la présentation et chacune de ses parties par le X.
- **À éviter** · Reflex · katalyx-doc, relecture `motif-hors-place` : poser un texte sur ses diagonales sans bloc opaque.
- **À faire** · Floor · relecture : prendre le Motif du paquet (`data-k-motif`), tel quel.
- **À éviter** · Reflex · katalyx-doc, relecture `motif-hors-place` : poser le X dans une section d'une page web, ou sous une ligne de liens du footer.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner les diagonales dans le document, en changer la pente ou la couleur.

## Jetons consommés

`aplat`, `fond-pierre`, `accent`, `marge-page`. Les deux images du web portent déjà leurs couleurs.

## Balisage

L'auteur n'écrit que l'emplacement ; `katalyx-doc` y met le Motif.

```html
<!-- Dans le document -->
<section class="k-page k-page--encre" data-k-modele="diapositive-intercalaire">
  <div data-k-motif></div>
  …
</section>

<!-- Dans le HTML livré -->
<svg class="k-motif k-motif--intercalaire" data-k-motif="intercalaire" data-k-fond-perdu aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="…">
  <path class="k-motif__encre" d="…"/>
  <path class="k-motif__orange" d="…"/>
  <path class="k-motif__orange" d="…"/>
</svg>
```

Sur une page web, une image, dans un bloc caché aux lecteurs d'écran :

```html
<div aria-hidden="true" class="absolute inset-0 -z-10 overflow-hidden">
  <img src="/motif/x-sur-clair.svg" alt="" class="absolute top-1/2 left-1/2 w-[62rem] max-w-none -translate-1/2">
</div>
```
