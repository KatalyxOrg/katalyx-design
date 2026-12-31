---
nom: Équipe
identifiant: [k-equipe]
statut: Prête
resume: Deux à quatre personnes par leur portrait à fond perdu, avec leur rôle, leur nom et une phrase sur l'aplat.
rendus: [écran, A4, diapo]
orange: repère
lies: [Figure, Surtitre, Aplat, Contact]
---

# Équipe

## Usage

Montrer qui fera le travail, une personne à la fois : les associés dans une présentation commerciale, les intervenants dans une proposition ([#137](https://github.com/KatalyxOrg/katalyx-design/issues/137)). Le lecteur met un visage sur chaque nom.

- **De deux à quatre personnes.** Une seule se présente dans un [Contact](contact.md) ou une [Diapositive avec photo](../modeles/diapositive-avec-photo.md) ; au-delà de quatre, en [Puces](puces.md) ou en [Tableau](tableau.md), sans portraits.
- **Une photo de groupe n'est pas une Équipe** : on y voit une équipe, pas qui est qui. Elle se pose en [Figure](figure.md), ou sur la Diapositive avec photo.
- **Ce n'est pas le Portrait de Produit** (`Avatar`) : celui-ci est une vignette qui repère l'auteur d'une action dans une interface. L'Équipe présente des personnes dans un document, avec de vraies photos cadrées.
- Chaque personne a son portrait. S'il en manque un, présenter tout le monde en Puces : une silhouette ou des initiales ne remplacent pas une photo.

## Anatomie

- `k-equipe` : le bloc, un `<div>` sur fond `aplat`, texte `sur-aplat`.
- `k-equipe__personne` : une colonne par personne, toutes de même largeur, sans filet ni écart entre elles. Ses quatre parties, dans cet ordre :
  - `k-equipe__portrait` : l'image, à fond perdu en haut de la colonne (`object-fit: cover`), recadrée autour de son point focal (`style="--k-point-focal: 50% 25%"`, centré par défaut) ;
  - le rôle, dans un [Surtitre](surtitre.md) (`k-surtitre`) ;
  - `k-equipe__nom` : le nom, un titre de niveau 3 (`h3`) ;
  - `k-equipe__phrase` : une phrase sur la personne.

Les quatre parties s'alignent d'une personne à l'autre : les portraits ont la même hauteur, et un nom sur deux lignes ne décale pas les phrases.

## Variantes

Aucune classe à choisir : le bloc s'adapte au nombre de personnes et au rendu.

- **Hauteur** : à l'écran et en A4, le portrait fait 20 fois le corps du texte. Sur une diapositive, il fait 240 px au moins, et prend toute la hauteur laissée par le texte quand le bloc remplit sa colonne ([Diapositive d'équipe](../modeles/diapositive-d-equipe.md)).
- **Sous un [Bandeau](bandeau.md)**, sur une diapositive : l'Équipe se pose d'elle-même à droite, à fond perdu du bas du Bandeau au bas de la page. Les portraits restent des rectangles : le [Disque](disque.md) cadre une seule photo, et trois ronds côte à côte feraient une rangée de vignettes.
- **Quatre personnes sur une diapositive** : le nom et la phrase passent au corps de la légende, et les marges se resserrent, pour que les noms longs tiennent. Un rôle long s'y coupe à la syllabe ; un nom ne se coupe que si un seul de ses mots est plus large que la colonne (environ treize lettres).
- **Pied de page** : un `k-pied--diapo` posé en dernier dans le bloc passe en `sur-aplat-secondaire`, avec le logo blanc, et sa place est réservée sous le texte.

<!-- exemple equipe:simple -->

<!-- exemple equipe:deux -->

## Comportement

Aucune interactivité. Sur un écran de moins de 40 rem de large, les personnes s'empilent, chacune sous son portrait, dans l'ordre du document.

## Impression

- Une Équipe ne se coupe jamais entre deux pages : `break-inside: avoid`.
- Les portraits s'embarquent en data URI (`document-non-autonome`) : les recadrer en hauteur et les compresser avant (700 px de large suffisent), sans leurs métadonnées.

## Rédaction

- **Règle** · Reflex · relecture : le rôle dit la place de la personne dans l'entreprise ou dans la mission, en un à trois mots (« Fondateur », « Associé »).
- **Règle** · Reflex · relecture : la phrase dit ce que la personne a fait ou ce dont elle répond (« Informatique et finance, garant des délais »), en douze mots au plus, jamais une qualité (« passionné », « expert »).
- **Règle** · Floor · relecture `rien-d-invente` : le rôle, le nom et le parcours sont réels.

## Accessibilité

- Chaque portrait a un `alt` qui nomme la personne (« Portrait de Victor Denis ») : `alt-manquant` en vérifie la présence, la relecture vérifie le nom.
- L'ordre de lecture suit le DOM : le portrait, le rôle, le nom, la phrase, puis la personne suivante. Le nom est un vrai titre, sous le titre de la section ou de la diapositive.
- Le texte est posé sur l'aplat, jamais sur la photo : il tient les paires déclarées `sur-aplat` et `sur-aplat-secondaire` sur `aplat`.

## À faire / À éviter

- **À faire** · Floor · relecture `photo-hors-katalyx` : montrer de vraies photos des personnes nommées, avec leur accord pour ce document.
- **À éviter** · Floor · relecture `photo-hors-katalyx` : combler un portrait manquant par une photo de banque d'images ou une image générée.
- **À faire** · Reflex · relecture : prendre des portraits d'une même série (fond, lumière, cadrage), et régler le point focal de chacun pour que les regards soient à la même hauteur.
- **À éviter** · Reflex · relecture : mêler un portrait serré et une photo en pied, ou laisser un visage coupé.
- **À éviter** · Floor · test, relecture `rayon-editorial` : détourer un portrait en cercle ou en arrondir les coins.
- **À éviter** · Floor · test, relecture `ombre-editorial` : détacher un portrait par une ombre.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `taille-legende-diapo`, `taille-legende-diapo-lecture` (par `--k-rendu-legende`), `espace-2`, `espace-3`, `espace-4`, `espace-5`, `espace-9`. Le Surtitre et le Pied de page gardent les leurs.

## Balisage

Une personne par `k-equipe__personne`, ses quatre parties dans l'ordre.

```html
<div class="k-equipe">
  <div class="k-equipe__personne">
    <img class="k-equipe__portrait" style="--k-point-focal: 42% 25%" src="data:image/jpeg;base64,…" alt="Portrait d'Enguerrand Boulnois">
    <p class="k-surtitre">Fondateur</p>
    <h3 class="k-equipe__nom">Enguerrand Boulnois</h3>
    <p class="k-equipe__phrase">Ingénieur, dix ans dans l'aéronautique et l'industrie.</p>
  </div>
  <div class="k-equipe__personne">
    <img class="k-equipe__portrait" style="--k-point-focal: 50% 25%" src="data:image/jpeg;base64,…" alt="Portrait de Victor Denis">
    <p class="k-surtitre">Associé</p>
    <h3 class="k-equipe__nom">Victor Denis</h3>
    <p class="k-equipe__phrase">Développeur, architecte de nos agents IA.</p>
  </div>
</div>
```
