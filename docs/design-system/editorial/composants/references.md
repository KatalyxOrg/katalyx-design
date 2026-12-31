---
nom: Références
identifiant: [k-references]
statut: Prête
resume: Une rangée de logos de clients réels qui ont accepté d'y figurer, entre deux filets, en niveaux de gris.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Chiffres clés, Citation]
---

# Références

## Usage

Montrer qui fait déjà confiance à Katalyx, d'un coup d'œil : une phrase de neuf noms séparés par des virgules passe inaperçue, une rangée de logos se voit. C'est une preuve, à sa place dans la partie « preuves » d'une présentation commerciale ou d'une proposition, à côté des [Chiffres clés](chiffres-cles.md). Passée en P1 quand la présentation commerciale a été le deuxième Support à en avoir besoin, après katalyx.fr (#94).

- Seulement des clients réels, qui ont accepté de figurer dans un document remis à des prospects et transmis par eux : l'accord est noté dans la source, et `katalyx-doc` refuse un logo sans lui. La commande ne vérifie que la présence de l'accord ; l'auteur vérifie, avant l'envoi, qu'il couvre cet usage et qu'il tient toujours.
- Un témoignage est une [Citation](citation.md) ; un cas client détaillé reste au site.

## Anatomie

- `k-references` : la liste (`<ul>`), entre deux filets `trait`, les logos répartis sur la largeur.
- `k-references__client` : un client (`<li>`).
- `k-references__logo` : son logo (`<img>`, en data URI), à hauteur égale (2,5 em, la taille du texte du rendu donnant l'échelle), 8 em de large au plus, en niveaux de gris. Son `alt` est le nom du client ; son `data-accord` le mois où le client a accepté de figurer (`AAAA-MM`).

## Variantes

Aucune classe à choisir. Sur une diapositive, la rangée suit son fond : ses filets se voient sur Pierre ; sur l'encre, elle se pose sur une bande de papier, car les logos y disparaîtraient ; sous des [Chiffres clés](chiffres-cles.md) et leur Disque, elle se place d'elle-même au-dessus du Pied de page, sans filets.

<!-- exemple references:simple -->

## Comportement

Aucune interactivité.

## Impression

- La rangée ne se coupe jamais : `break-inside: avoid`.
- Les logos gardent leur hauteur à l'impression ; un logo trop clair une fois en gris se remplace par sa version monochrome, fournie par le client.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Les logos passent sur deux colonnes, à hauteur égale, entre les deux filets ; aucun défilement automatique ni carrousel.

## Rédaction

- **Règle** · Floor · relecture `rien-d-invente` : aucun logo d'une entreprise qui n'est pas cliente, ni d'un client qui n'a pas accepté de figurer.
- **Règle** · Reflex · relecture : deux rangées au plus ; au-delà, choisir les clients les plus parlants pour le lecteur.
- **Règle** · Reflex · relecture : un exemple public (Fiche, exemple de Forme) n'emploie que des logos factices, marqués comme tels dans leur `alt` et dans le texte.

## Accessibilité

- Une vraie liste : le lecteur d'écran annonce le nombre de clients, puis le nom de chacun, donné par le `alt` du logo (WCAG 1.1.1).
- Le nom du client n'est jamais vide : `katalyx-doc` refuse un logo de client au `alt` vide (`alt-manquant`).
- Les niveaux de gris ne portent aucun sens : rien ne passe par la couleur d'un logo.

## À faire / À éviter

- **À faire** · Floor · katalyx-doc `logo-client-sans-accord` : noter sur chaque logo le mois de l'accord du client (`data-accord="2026-11"`).
- **À éviter** · Floor · relecture `rien-d-invente` : poser le logo d'un prospect, d'un partenaire ou d'un client qui n'a rien accepté.
- **À faire** · Reflex · relecture : garder les logos dans leur forme officielle, et laisser la feuille les passer en gris.
- **À éviter** · Reflex · relecture : laisser un logo en couleur, qui concurrence l'orange des repères et du chiffre décisif.
- **À faire** · Floor · katalyx-doc, test `alt-manquant` : écrire le nom du client dans le `alt` de son logo.
- **À éviter** · Reflex · relecture : remplacer les logos par une liste de noms séparés par des virgules.

## Jetons consommés

`trait`, `marge-page`, `fond`, `epaisseur-trait`, `espace-5`, `espace-7`.

## Balisage

L'exemple emploie des logos factices, marqués comme tels : aucun exemple public ne nomme un client.

```html
<ul class="k-references">
  <li class="k-references__client"><img class="k-references__logo" src="data:image/svg+xml;base64,…" alt="Logo factice A, pour l'exemple" data-accord="2026-11"></li>
  <li class="k-references__client"><img class="k-references__logo" src="data:image/svg+xml;base64,…" alt="Logo factice B, pour l'exemple" data-accord="2026-09"></li>
</ul>
```
