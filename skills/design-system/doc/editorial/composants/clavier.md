---
nom: Clavier
identifiant: [k-clavier]
statut: Prête
resume: Un clavier en volume dont les touches montrent qui fait le travail d'une offre, vos équipes ou Katalyx, avec sa légende.
rendus: [diapo]
orange: repère
lies: [Aplat, Illustration]
---

# Clavier

## Usage

Montrer qui fait le travail dans une offre : « vous choisissez qui tient le clavier ». Les touches claires et hautes sont celles des équipes du client, les grises et basses celles de Katalyx. La touche Entrée est toujours orange : la validation du client.

C'est le seul dessin en volume du design system, une exception bornée ([ADR 0020](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0020-les-presentations-ont-deux-exceptions-bornees.md)). Il montre une donnée, et n'ouvre pas de famille d'illustrations en volume : toute autre idée se dessine par une [Illustration](illustration.md) de la bibliothèque.

- **Présentations commerciales seulement**, dans une [Diapositive de format](../modeles/diapositive-de-format.md), ou dans le cadre d'encre d'un [Panneau](panneau.md) ([Diapositive en aplat](../modeles/diapositive-en-aplat.md)) pour alterner. `katalyx-doc` refuse un Clavier hors d'une présentation ; qu'elle soit commerciale se juge à la relecture.
- **Une fois par diapositive**, et sans illustration à côté (`rangee-de-pictogrammes`).
- **Toujours sur l'encre**, un [Aplat](aplat.md) ou un Panneau, jamais sur le papier ni sur Pierre : ses teintes sont faites pour lui, et ses touches claires se perdraient sur le fond.
- Pour ranger les offres entre deux pôles, sur une seule diapositive, prendre un [Schéma](schema.md).

## Anatomie

- L'emplacement, dans le document : un élément vide qui porte `data-k-clavier="<état>"`. Ses classes et son `id` passent à la figure, son `aria-label` au dessin.
- `k-clavier` : la `<figure>` que `katalyx-doc` met à sa place, à la largeur que la disposition du Modèle lui donne.
- `k-clavier__dessin` : le `<svg>` du clavier, vu en projection isométrique, une image nommée.
- `k-clavier__socle` : le socle sous les touches, à 13 % de `sur-aplat`.
- `k-clavier__touche` : une touche, avec sa variante `--equipes`, `--katalyx` ou `--validation`. La hauteur de chacune est fixe : 0,5, 0,16 et 0,95 fois la largeur d'une touche.
- `k-clavier__face` : une des trois faces visibles. Le dessus a la teinte pleine de la touche, la face de droite 72 %, celle de gauche 48 %, le reste en `aplat`.
- `k-clavier__legende` : la légende, dans le coin bas droit que la projection laisse vide, au corps de la légende. Elle ne liste que les touches présentes : « Vos équipes », « Katalyx », « Votre validation ».
- `k-clavier__cle` : une ligne de la légende. Son repère a la teinte et la hauteur de sa touche.

## Variantes

Trois états fixes, nommés par celui qui tient le clavier :

- `data-k-clavier="vos-equipes"` : toutes les touches au client.
- `data-k-clavier="partage"` : le clavier partagé, les trois cinquièmes de gauche au client, le reste à Katalyx.
- `data-k-clavier="katalyx"` : toutes les touches à Katalyx.

Dans les trois, la touche Entrée reste orange et haute. Tout autre état, ou aucun, refuse le rendu, avec la liste des états.

<!-- exemple clavier:vos-equipes -->

<!-- exemple clavier:partage -->

<!-- exemple clavier:katalyx -->

Dans un Panneau, le Clavier se pose au bas du cadre, large de 510 px, et le coin que sa projection laisse vide suit la diagonale ; le panneau passe alors à 640 px.

<!-- exemple clavier:panneau -->

À côté d'un Clavier, dans le même Aplat, le titre `h2` de la diapositive prend le corps d'un titre de niveau 1 (62 px) : la feuille le fait, sans classe à ajouter. Le texte de l'Aplat garde sa colonne : un nom de produit insécable plus large qu'elle se coupe, et ne passe pas sur le clavier. Mieux vaut alors raccourcir le titre.

## Comportement

Aucune interactivité. `katalyx-doc` remplace l'emplacement par le dessin et sa légende avant toute vérification. Rendre deux fois donne le même HTML.

## Impression

Le Clavier est un SVG vectoriel : il reste net dans le PDF. Ses teintes s'impriment (`print-color-adjust: exact`), et ses états se distinguent encore en gris, par la hauteur des touches. Il ne se coupe pas : il vit sur une diapositive, page de taille fixe.

## Rédaction

- **Règle** · Reflex · relecture : l'état dit la même chose que le texte de l'offre ; une offre où Katalyx développe seul porte `katalyx`, même si le client valide.
- **Règle** · Reflex · relecture : la légende est écrite par `katalyx-doc` ; ne pas la répéter dans le document.
- **Règle** · Reflex · relecture : un `aria-label` dit qui fait le travail, pas ce que le dessin montre (« vos développeurs codent, nous relisons », pas « un clavier gris et blanc »).

## Accessibilité

- Le dessin est une image nommée (`role="img"`). Son nom par défaut suit l'état, par exemple « Vos équipes et Katalyx se partagent le clavier, et la touche Entrée est votre validation » ; un `aria-label` sur l'emplacement le remplace.
- La légende est une liste, dans le `<figcaption>` de la figure, lue après le dessin.
- La couleur n'est jamais seule (`sens-par-la-couleur-seule`) : la hauteur des touches et le repère de la légende la doublent.
- Le dessus d'une touche tient 3:1 sur l'aplat (WCAG 1.4.11) : `touche-katalyx` (3,23:1) et `sur-aplat` par leurs paires déclarées. L'orange de la touche Entrée y tient 5,12:1.

## À faire / À éviter

- **À faire** · Reflex · relecture `composant-hors-paquet` : prendre le Clavier du paquet (`data-k-clavier`), dans une présentation commerciale.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner le clavier dans le document, en changer les teintes, ou dessiner un autre objet en volume.
- **À faire** · Floor · test, relecture `aplat-orange-diapo` : laisser une seule touche orange, la touche Entrée.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser deux claviers côte à côte pour comparer deux offres ; une diapositive par offre.
- **À éviter** · Reflex · relecture : poser le Clavier en décor, sur une diapositive qui ne dit pas qui fait le travail.

## Jetons consommés

`aplat`, `sur-aplat`, `touche-katalyx`, `accent`, `espace-2`, `interligne-corps`, `crenage-affiche`, `taille-legende-diapo`, `taille-legende-diapo-lecture` (par `--k-rendu-legende`), `taille-titre-1-diapo` (par `--k-rendu-titre-1`).

## Balisage

L'auteur n'écrit que l'emplacement ; `katalyx-doc` y met le dessin et sa légende.

```html
<!-- Dans le document -->
<div class="k-aplat">
  <div data-k-clavier="partage"></div>
</div>

<!-- Avec un autre nom accessible -->
<div data-k-clavier="partage" aria-label="Vos développeurs codent, nous relisons et mettons en production"></div>

<!-- Dans le HTML livré -->
<figure class="k-clavier" data-k-clavier="partage">
  <svg class="k-clavier__dessin" role="img" aria-label="Vos équipes et Katalyx se partagent le clavier, et la touche Entrée est votre validation" xmlns="http://www.w3.org/2000/svg" viewBox="…">
    <g class="k-clavier__socle">…</g>
    <g class="k-clavier__touche k-clavier__touche--equipes">
      <path class="k-clavier__face k-clavier__face--gauche" d="…"/>
      <path class="k-clavier__face k-clavier__face--droite" d="…"/>
      <path class="k-clavier__face k-clavier__face--dessus" d="…"/>
    </g>
    …
  </svg>
  <figcaption>
    <ul class="k-clavier__legende">
      <li class="k-clavier__cle k-clavier__cle--equipes">Vos équipes</li>
      <li class="k-clavier__cle k-clavier__cle--katalyx">Katalyx</li>
      <li class="k-clavier__cle k-clavier__cle--validation">Votre validation</li>
    </ul>
  </figcaption>
</figure>
```
