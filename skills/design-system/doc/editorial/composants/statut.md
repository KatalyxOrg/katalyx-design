---
nom: Statut
identifiant: [k-statut]
statut: Prête
resume: L'état d'un fait ou d'une ligne, dit par un carré et un libellé dans la couleur d'état ; jamais orange.
rendus: [écran, A4, diapo]
orange: —
lies: [Tableau, Barre des statuts, Encadré]
---

# Statut

## Usage

Dire où en est un fait, une ligne, une étape : connu, hypothèse, à mesurer, à vérifier ; fait, en cours, bloqué. Le Statut d'Éditorial est celui de Produit (ADR 0016) : un carré et un libellé.

- Le Statut vit surtout dans une cellule de [Tableau](tableau.md) ; sa répartition se résume par une [Barre des statuts](barre-des-statuts.md).
- Un avertissement d'un paragraphe est un [Encadré](encadre.md) « attention », pas un Statut.
- Un niveau de risque (« Élevé », « Modéré », « Faible ») se rend par un Statut, en `erreur`, `attention` et `neutre` : Éditorial n'a pas d'échelle à part (#40).
- L'orange n'est jamais un état : le Statut ne le prend pas.

## Anatomie

- `k-statut` : un `<span>` en ligne, en grasse, sans retour à la ligne.
- Son carré : un `::before` de 0,6 em, de la couleur du libellé (`currentColor`), à `espace-2` du libellé, comme le Statut de Produit.
- Son libellé : le texte, qui dit l'état en un ou deux mots.

## Variantes

- `k-statut--succes` : couleur `succes` (connu, fait, validé).
- `k-statut--attention` : couleur `attention` (hypothèse, en cours, à confirmer).
- `k-statut--info` : couleur `info` (à mesurer, à venir).
- `k-statut--erreur` : couleur `erreur` (à vérifier, bloqué, refusé).
- `k-statut--neutre` : couleur `texte-secondaire` (sans objet, abandonné).
- Sans variante : couleur `texte`.

<!-- exemple statut:variantes -->

## Comportement

Aucune interactivité. Le JavaScript du paquet lit les Statuts d'un Tableau pour calculer sa Barre des statuts, par leur variante et leur libellé.

## Impression

- Le Statut ne se coupe pas (`white-space: nowrap`) ; il suit la ligne qui le porte.
- Ses couleurs sont imprimées telles quelles ; imprimé en noir et blanc, le libellé garde le sens.

## Rédaction

- **Règle** · Reflex · relecture : un même état a le même libellé et la même variante dans tout le document (« Hypothèse » partout, jamais « Supposé » ailleurs).
- **Règle** · Reflex · relecture : un libellé tient en un ou deux mots, sans point.

## Accessibilité

- Le sens est dans le libellé : le carré ne fait que le doubler.
- `succes`, `attention`, `info`, `erreur` et `texte-secondaire` tiennent 4,5:1 sur `fond` et sur `fond-discret` (paires déclarées).
- Le carré est un pseudo-élément : il n'est pas lu.

## À faire / À éviter

- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : écrire l'état dans le libellé, et laisser au carré la couleur.
- **À éviter** · Floor · lint `orange-en-statut` : marquer un état en orange, même « en cours ».
- **À faire** · Reflex · relecture : choisir quatre états au plus dans un document, avec une légende quand le Tableau ne suffit pas à les lire.
- **À éviter** · Floor · test, relecture `rayon-editorial` : remplacer le carré par une pastille ronde ou une pilule colorée.

## Jetons consommés

`texte`, `texte-secondaire`, `succes`, `attention`, `info`, `erreur`, `graisse-grasse`.

## Balisage

Le libellé est le texte du `<span>` ; la variante donne la couleur.

```html
<span class="k-statut k-statut--succes">Connu</span>
<span class="k-statut k-statut--attention">Hypothèse</span>
<span class="k-statut k-statut--info">À mesurer</span>
<span class="k-statut k-statut--erreur">À vérifier</span>
<span class="k-statut k-statut--neutre">Sans objet</span>
```
