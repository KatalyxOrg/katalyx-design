---
nom: Barre des statuts
identifiant: [k-barre-statuts]
statut: Prête
resume: La répartition des Statuts d'un Tableau, en une barre et sa légende, calculée à partir du Tableau qu'elle résume.
rendus: [écran, A4, diapo]
orange: —
lies: [Tableau, Statut]
---

# Barre des statuts

## Usage

Montrer d'un coup d'œil combien de faits sont connus, supposés ou à vérifier, plutôt que de le dire (récit 52). Empruntée à la direction « Fiches » (ADR 0004).

- Elle se pose juste avant ou juste après le [Tableau](tableau.md) qu'elle résume, et seulement si ce Tableau porte des [Statuts](statut.md).
- Elle n'est jamais écrite à la main : elle est calculée, pour ne jamais contredire le Tableau.
- Des proportions qui ne viennent pas d'un Tableau de Statuts ne passent pas par elle.

## Anatomie

- `k-barre-statuts` : le conteneur, vide dans la source, qui nomme son Tableau par `data-k-tableau="<id>"`.
- `k-barre-statuts__barre` : la barre, un segment par état, masquée au lecteur d'écran (`aria-hidden`).
- `k-barre-statuts__segment` : un segment, de largeur proportionnelle au nombre de Statuts de son état, avec la variante de l'état (`--succes`, `--attention`, `--info`, `--erreur`, `--neutre`). Il porte son nombre, en `fond` sur la couleur de l'état, dans l'ordre de la légende : les segments se distinguent encore en noir et blanc (#41).
- `k-barre-statuts__legende` : la légende, une liste de [Statuts](statut.md) suivis de leur nombre (`k-barre-statuts__compte`).

## Variantes

Aucune. Les variantes des segments suivent celles des Statuts du Tableau.

<!-- exemple barre-des-statuts:resume -->

## Comportement

- Le JavaScript du paquet lit les `k-statut` du Tableau désigné, les regroupe par variante et par libellé dans leur ordre d'apparition, et écrit la barre et la légende. Il tourne à l'ouverture, à l'écran comme à l'impression : le PDF porte la barre.
- Sans JavaScript, le conteneur reste vide et n'est pas affiché (`:empty`) : le Tableau garde toute l'information, rien n'est perdu.
- Un `data-k-tableau` qui ne désigne aucun Tableau laisse la barre vide.

## Impression

- La barre et sa légende ne se coupent jamais : `break-inside: avoid`.
- Posée juste avant son Tableau, elle reste sur la page de son début (`break-after: avoid`) ; posée juste après, sur celle de sa fin.

## Rédaction

- **Règle** · Reflex · relecture : les libellés des Statuts du Tableau sont les mots de la légende : les choisir pour qu'ils se lisent seuls (« Connu », « Hypothèse »).
- **Règle** · Reflex · relecture : une phrase avant la barre dit d'où viennent les faits (« Sources : les ADR du dépôt »).

## Accessibilité

- La barre est décorative (`aria-hidden="true"`) ; la légende, une vraie liste, donne chaque état et son nombre au lecteur d'écran et dans le PDF balisé.
- Le sens n'est pas porté par la couleur seule : chaque segment a son libellé et son nombre dans la légende.
- Les couleurs d'état tiennent 4,5:1 sur `fond` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : désigner le Tableau par son `id`, et laisser le conteneur vide dans la source.
- **À éviter** · Reflex · relecture : écrire les nombres ou les segments à la main, au risque de contredire le Tableau.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : garder la légende, qui dit chaque état en mots.
- **À éviter** · Floor · lint `orange-en-statut` : donner l'orange à un segment.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les bouts de la barre en pilule.

## Jetons consommés

`succes`, `attention`, `info`, `erreur`, `texte-secondaire`, `fond`, `graisse-grasse`, `interligne-serre`, `taille-legende-a4`, `taille-legende-ecran` (par `--k-rendu-legende`), `espace-1`, `espace-2`, `espace-3`, `espace-4`, `espace-5`.

## Balisage

La source ne contient que le conteneur ; le reste est écrit par le JavaScript du paquet, comme ci-dessous.

```html
<div class="k-barre-statuts" data-k-tableau="faits"></div>
<table class="k-tableau" id="faits">…</table>

<!-- Ce que le JavaScript écrit dans le conteneur : -->
<div class="k-barre-statuts" data-k-tableau="faits">
  <div class="k-barre-statuts__barre" aria-hidden="true">
    <span class="k-barre-statuts__segment k-barre-statuts__segment--succes" style="flex-grow: 3">3</span>
    <span class="k-barre-statuts__segment k-barre-statuts__segment--attention" style="flex-grow: 1">1</span>
  </div>
  <ul class="k-barre-statuts__legende">
    <li><span class="k-statut k-statut--succes">Connu</span> <span class="k-barre-statuts__compte">3</span></li>
    <li><span class="k-statut k-statut--attention">Hypothèse</span> <span class="k-barre-statuts__compte">1</span></li>
  </ul>
</div>
```
