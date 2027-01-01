---
nom: Disque
identifiant: [k-disque]
statut: Prête
resume: La seule forme ronde d'Éditorial, qui cadre une vraie photo, un chiffre, un numéro, une phrase ou une illustration du paquet.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Motif, Bandeau, Panneau, Illustration, Phrase-clé]
---

# Disque

## Usage

Donner un centre à une page qui montre : le X mène l'œil au Disque, et le Disque porte ce qu'il faut voir, une photo réelle de l'équipe ou d'une séance, un chiffre, le numéro d'une partie, une phrase ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Sur un [Panneau](panneau.md), plus petit, il cadre une illustration.

- **Une photo réelle, sinon un chiffre ou une illustration.** Une présentation sans photo n'a pas à chercher d'image d'ambiance.
- **Un Disque par page**, hors des numéros d'une liste, que les [Étapes](etapes.md) et les [Feuilles](feuilles.md) dessinent elles-mêmes, comme la [Section](section.md) son numéro et les [Chiffres clés](chiffres-cles.md) le décisif.
- **Sur une page web** ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)), il porte un numéro ou une étape, en petit et en orange, ou le chiffre décisif, en grand, quand la page n'a pas de [Billet](billet.md). Une illustration y apporte son propre Disque.
- **L'orange est réservé à trois Disques** dans un document : le numéro d'une partie, la phrase-clé, le chiffre décisif (`aplat-orange-diapo`). Les autres sont de papier, ou de Pierre sur l'encre.

## Anatomie

- `k-disque` : le rond, un `<figure>` pour une photo, un `<div>` sinon. Sa taille est la variable `--k-disque-taille` (270 px par défaut) ; ce qu'il contient s'y mesure.
- `<img>` : la photo, qui le remplit, recadrée autour de son point focal (`--k-point-focal`).
- `k-disque__chiffre` et `k-disque__libelle` : un chiffre et ce qu'il compte.
- Une [Illustration](illustration.md) (`data-k-illustration`), qui le remplit. Le Disque prend alors la couleur qui le détache du fond : papier sur le Pierre et devant le X, Pierre sur le papier et sur l'encre ([ADR 0022](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)).

## Variantes

- `k-disque--numero` : le numéro d'une partie ou d'une section, à l'encre sur l'orange, très grand.
- `k-disque--phrase` : la phrase-clé d'une présentation, dans un cercle de 1 060 px que la diapositive coupe ; il porte un [Surtitre](surtitre.md) et une [Phrase-clé](phrase-cle.md) en affiche.
- `k-disque--accent` : le Disque orange du chiffre décisif, posé sur le bloc `k-chiffres__chiffre--decisif` des [Chiffres clés](chiffres-cles.md) : 640 px, coupé par le bord droit.
- `k-disque--groupe` : à l'ouverture, pour une photo de groupe. Les visages y sont en haut, où un cercle se resserre : le Disque passe à 740 px et sort de 50 px par le haut, la photo commence au bord de la page, et aucun visage n'est coupé. Il lui faut une photo en largeur (4:3, 1280 px), avec les visages dans sa moitié centrale.
- **Sa place** vient de ce qui l'entoure : 590 px au centre du X d'une ouverture, 580 px sur une intercalaire, 270 px au bas d'un Panneau, 440 px dans un Panneau illustré ; en A4, 440 px au centre du X de la [Première page](../modeles/premiere-page.md), et 200 px à droite du texte à l'ouverture d'une [Section](section.md), pour une illustration.

<!-- exemple disque:photo -->

<!-- exemple disque:chiffre -->

<!-- exemple disque:illustration -->

<!-- exemple disque:couverture -->

### Sur le web

Une forme ronde entière (`rounded-full`), dont la taille dit le rôle :

- **numéro** d'une étape, 40 px ; d'une section, 64 px ;
- **étape ou moment** (« Étape 1 », « Jour 1 »), 80 à 96 px, au besoin à cheval sur le bas gauche de sa photo, sans ombre : c'est un repère, pas un bloc ;
- **chiffre décisif**, 192 px, un seul par page.

<!-- exemple disque:web -->

## Comportement

Aucune interactivité. Le bord de la page peut couper un Disque et sa photo : `page-fixe-debordee` ne les mesure pas. Elle mesure toujours son texte, qu'un bord ne coupe jamais.

## Impression

Un Disque plus haut que sa page se rend entier, sur une seule page : une page fixe ne se fragmente pas. Il ne se coupe jamais (`break-inside: avoid`).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Un Disque garde sa taille : il ne se réduit pas avec la colonne, et reste à gauche, au-dessus de son texte ou à côté de lui.
- À cheval sur une photo, il reste au même coin et ne couvre aucun visage.

## Rédaction

- **Règle** · Floor · relecture `rien-d-invente` : le chiffre d'un Disque est un fait du document, écrit aussi dans son texte ou dans son libellé.
- **Règle** · Reflex · relecture : un chiffre de cinq signes au plus, unité comprise, et un libellé de sept mots au plus.

## Accessibilité

- La photo a un `alt` qui dit qui elle montre et où. Une illustration est décorative, sauf nom accessible.
- Le numéro d'une partie est répété par son Surtitre : le Disque porte alors `aria-hidden="true"`.
- `sur-accent` tient 4,5:1 sur `accent`, `texte` sur `fond` et sur `fond-pierre` (paires déclarées).

## À faire / À éviter

- **À faire** · Floor · relecture `photo-hors-katalyx` : cadrer une photo réelle de Katalyx ou d'un client, avec l'accord des personnes.
- **À éviter** · Reflex · relecture : teinter une photo, la passer en duotone, ou couvrir un visage par un bloc.
- **À faire** · Reflex · relecture : poser un chiffre ou une illustration quand aucune photo réelle n'existe.
- **À éviter** · Floor · relecture `photo-hors-katalyx` : mettre dans un Disque une photo générée ou de banque d'images.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer en orange le Disque d'une ouverture ou d'un Panneau, ou poser un grand Disque orange sur une page web qui a déjà un Billet.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le coin d'un bloc pour l'accorder au Disque.

## Jetons consommés

`accent`, `sur-accent`, `fond`, `fond-pierre`, `texte`, `police-titre`, `graisse-extra-grasse`, `crenage-document`, `crenage-titre`, `interligne-titre`, `taille-titre-3-diapo` (par `--k-rendu-titre-3`), `marge-page` ; sur le web, `taille-chiffre-web`.

## Balisage

Une photo, un chiffre, un numéro ou une phrase : le contenu change, le rond reste.

```html
<figure class="k-disque" style="--k-point-focal: 50% 20%">
  <img src="data:image/jpeg;base64,…" alt="Une séance de formation dans les bureaux de Katalyx">
</figure>

<div class="k-disque">
  <p class="k-disque__chiffre">3&nbsp;h</p>
  <p class="k-disque__libelle">en visio, à cinq dirigeants au plus</p>
</div>

<p class="k-disque k-disque--numero" aria-hidden="true">2</p>

<div class="k-disque k-disque--phrase">
  <p class="k-surtitre">À retenir</p>
  <div class="k-phrase k-phrase--affiche">
    <h2 class="k-phrase__texte">Une bonne demande donne un contexte, une consigne et un format.</h2>
  </div>
</div>
```
