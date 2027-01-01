---
nom: Chiffres clés
identifiant: [k-chiffres]
statut: Prête
resume: Une rangée de chiffres, chacun avec son libellé ; seul le chiffre décisif est en orange, texte encre.
rendus: [écran, A4, diapo, web]
orange: chiffre
lies: [Billet, Disque, Couverture]
---

# Chiffres clés

## Usage

Montrer les trois ou quatre nombres qui résument un document : un prix, une durée, un volume, un écart. En tête d'un document, après la couverture, sous les Métadonnées ; dans le corps, pour ouvrir une Section.

- **Seul le chiffre décisif est en orange** (récit 50) : celui qui décide, un par rangée au plus, dans un disque orange avec du texte encre (`chiffre-decisif-unique`), sur le `web` comme dans un document ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).
- Le prix que Katalyx propose prend le [Billet](billet.md), pas un chiffre décisif. Une page web qui a un Billet n'a pas de chiffre décisif : ses Chiffres clés restent à l'encre.
- **En affiche, une fois par présentation** : dans une présentation en densité lecture, une seule rangée de Chiffres clés, sur la diapositive des preuves.
- Un chiffre sans source n'a pas sa place : rien n'est inventé.

## Anatomie

- `k-chiffres` : la rangée. À l'écran et en A4, les chiffres sont sur l'`aplat` ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) ; ailleurs, une grille de colonnes d'au moins 9 rem, séparées par un filet `trait`.
- `k-chiffres__chiffre` : un chiffre et ses textes.
- `k-chiffres__valeur` : le nombre, en Bricolage extra-grasse, au corps du chiffre clé du rendu (32 px en A4, 44 px en diapositive, 88 px en densité lecture), chiffres tabulaires.
- `k-chiffres__libelle` : ce qu'il compte, en grasse.
- `k-chiffres__note` : sa source ou sa condition, au corps de la légende, `texte-secondaire`.

## Variantes

- `k-chiffres__chiffre--decisif` : le chiffre décisif, sur `accent`, tous ses textes en `sur-accent`. À l'écran et en A4, c'est un disque de 184 px, plus haut que l'aplat ; sa note y tient en deux lignes. Sur une diapositive, il prend un grand [Disque](disque.md). Sur le `web`, c'est un Disque de 192 px, à gauche des autres chiffres, sans filet contre lui.
- Dans la [Couverture](couverture.md) ou un [Aplat](aplat.md), les notes des autres chiffres passent en `sur-aplat-secondaire`.

<!-- exemple chiffres-cles:simple -->

<!-- exemple chiffres-cles:web -->

### En affiche

Dans une présentation en densité lecture (`data-k-densite="lecture"` sur `<html>`), la rangée prend d'elle-même cette disposition, sans classe à ajouter :

- La valeur est en haut, à la taille « affiche » (88 px), sur une seule ligne ; le libellé et la note sont en bas. La rangée fait au moins 324 px de haut.
- Un filet `trait` sépare les colonnes. Elles sont égales, et quatre valeurs de la largeur de « 100 % » tiennent sur une rangée ; une valeur plus large élargit sa colonne.

Cette disposition vaut pour une rangée sans chiffre décisif. Avec lui, prendre le Disque.

<!-- exemple chiffres-cles:affiche -->

### Le chiffre décisif dans son Disque

Sur une diapositive, le chiffre décisif prend un grand [Disque](disque.md) orange : `k-disque k-disque--accent`, sur le même bloc que `k-chiffres__chiffre--decisif`. C'est une des trois grandes surfaces orange d'un document (`aplat-orange-diapo`, [ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

- Le Disque fait 640 px. Le bord droit et le bord haut de la diapositive le coupent, jamais son texte. La valeur s'y mesure (184 px), à l'encre.
- Les autres chiffres, trois au plus, passent à 62 px (`taille-titre-1-diapo`) sur une bande d'encre qui part du bord gauche et glisse sous le Disque. Leur texte s'arrête avant lui.
- La rangée est l'enfant direct d'une diapositive sans Bandeau, sur Pierre ou sur le papier : le surtitre et le titre à gauche du Disque, la bande dessous, puis au besoin les [Références](references.md). Le paquet place tout.

<!-- exemple chiffres-cles:disque -->

## Comportement

Aucune interactivité. Les colonnes se replient selon la largeur.

## Impression

La rangée ne se coupe jamais : `break-inside: avoid`. Le fond orange s'imprime (`print-color-adjust: exact`), et le chiffre décisif se lit encore en noir et blanc, par sa forme.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- La grille garde ses colonnes d'au moins 9 rem : deux chiffres par ligne au plus, un chiffre seul prend la ligne entière.
- Les filets verticaux entre deux lignes de chiffres deviennent un filet horizontal `trait`.
- Le chiffre décisif reste le premier : son Disque garde sa taille, au-dessus des autres chiffres ; la valeur prend `taille-chiffre-web` (32 px au plus étroit, 56 px au plus large).

## Rédaction

- **Règle** · Floor · relecture `rien-d-invente` : chaque chiffre a sa source ou sa condition dans sa note ; une valeur inconnue s'écrit `[À compléter]`.
- **Règle** · Reflex · relecture : le libellé dit ce que le chiffre compte, en trois à cinq mots ; l'unité va dans la valeur (« 3 h », « 300 € HT »).
- **Règle** · Reflex · relecture : trois chiffres par rangée en A4 quand ce sont des montants (« 12 500 € »), quatre seulement s'ils sont courts (« 3 h », « 12 »).
- **Règle** · Reflex · relecture : en affiche, quatre chiffres au plus par rangée, et des valeurs pas plus larges que « 100 % » (« +5 h », « 99 M€ ») : une valeur plus large élargit sa colonne. Dans le Disque, cinq signes au plus.
- **Règle** · Reflex · relecture : en affiche, un libellé de dix mots au plus et une note de quatorze mots au plus, dans tous les chiffres de la rangée. Un texte plus long que la bande d'encre refuse le rendu (`page-fixe-debordee`).
- **Règle** · Reflex · relecture : un nombre suit la typographie française (espace insécable entre milliers et avant l'unité).

## Accessibilité

- Chaque chiffre est du texte : valeur, libellé et note se lisent dans l'ordre du DOM.
- Le chiffre décisif n'est pas signalé par la couleur seule : il est dans un disque, le premier de la rangée, et son libellé dit pourquoi il compte (`sens-par-la-couleur-seule`).
- `sur-accent` tient 4,5:1 sur `accent`, `texte-secondaire` sur `fond` (paires déclarées).

## À faire / À éviter

- **À faire** · Floor · relecture `chiffre-decisif-unique` : marquer un seul chiffre décisif par rangée, en premier.
- **À éviter** · Floor · relecture `chiffre-decisif-unique` : mettre deux chiffres en orange, ou un chiffre en texte orange.
- **À faire** · Floor · test, relecture `aplat-orange-diapo` : sur une diapositive, mettre le chiffre décisif dans son Disque, coupé par le bord.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser le chiffre décisif en orange sur une page web qui porte déjà un Billet.
- **À faire** · Finish · relecture `chiffres-tabulaires` : garder les chiffres tabulaires de la rangée.
- **À éviter** · Floor · test `texte-sur-orange` : écrire le chiffre décisif en blanc sur l'orange.
- **À éviter** · Floor · relecture `mono-decorative` : écrire les chiffres en JetBrains Mono.
- **À faire** · Reflex · relecture : garder l'affiche pour une seule rangée de la présentation, avec des textes courts.
- **À éviter** · Reflex · relecture : poser une deuxième rangée en affiche dans la même présentation, ou étirer la rangée sur toute la hauteur de la diapositive.

## Jetons consommés

`accent`, `taille-texte-diapo`, `taille-titre-1-diapo` (par `--k-rendu-titre-1`), `taille-titre-3-diapo`, `interligne-titre`, `crenage-document`, `marge-page`, `sur-aplat`, `aplat`, `sur-accent`, `trait`, `texte-secondaire`, `sur-aplat-secondaire`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-serre`, `crenage-titre`, `crenage-affiche`, `epaisseur-trait`, `taille-chiffre-a4`, `taille-chiffre-diapo`, `taille-chiffre-ecran` (par `--k-rendu-chiffre`), `taille-affiche-diapo-lecture` (par `--k-rendu-affiche`), `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `espace-1`, `espace-2`, `espace-4`, `espace-5`.

## Balisage

Le décisif vient en premier, marqué par sa variante.

```html
<div class="k-chiffres">
  <div class="k-chiffres__chiffre k-chiffres__chiffre--decisif">
    <p class="k-chiffres__valeur">1</p>
    <p class="k-chiffres__libelle">chaîne de rendu</p>
    <p class="k-chiffres__note">au lieu de trois aujourd'hui</p>
  </div>
  <div class="k-chiffres__chiffre">
    <p class="k-chiffres__valeur">12</p>
    <p class="k-chiffres__libelle">vérifications</p>
    <p class="k-chiffres__note">avant d'écrire le PDF</p>
  </div>
</div>
```

Sur une diapositive, le décisif porte aussi les classes du Disque :

```html
<div class="k-chiffres">
  <div class="k-chiffres__chiffre k-chiffres__chiffre--decisif k-disque k-disque--accent">…</div>
  <div class="k-chiffres__chiffre">…</div>
</div>
```
