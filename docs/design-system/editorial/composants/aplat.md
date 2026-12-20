---
nom: Aplat
identifiant: [k-aplat]
statut: Prête
resume: Un bloc d'encre qui porte la hiérarchie : ce qu'il faut voir d'abord, en texte clair sur le noir.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Couverture, Phrase-clé, Chiffres clés, Encadré]
---

# Aplat

## Usage

Faire ressortir un bloc entier par l'encre plutôt que par une couleur ou une ombre : une synthèse, une promesse, un bandeau de chiffres, le panneau gauche d'une diapositive. C'est la forme que prend dans Éditorial la Signature « noir en aplats entiers » du Socle (ADR 0001, 0004) : la hiérarchie vient d'aplats noirs entiers, et elle se lit encore imprimée en noir et blanc.

- Prendre un Aplat pour un bloc qui doit se voir avant le reste de la page, une ou deux fois par page au plus.
- Une remarque à part, qui ne doit pas dominer, est un [Encadré](encadre.md), sur le fond discret.
- La première page d'un document a sa [Couverture](couverture.md), qui est déjà un aplat ; une diapositive en aplat suit le Modèle [Diapositive en aplat](../modeles/diapositive-en-aplat.md).

## Anatomie

- `k-aplat` : le bloc, un `<div>` ou un `<section>`, fond `aplat`, texte `sur-aplat`, marge intérieure `espace-6`.
- Son contenu : des titres, des paragraphes, des [Puces](puces.md), des [Chiffres clés](chiffres-cles.md), un [Surtitre](surtitre.md). Titres et liens y prennent `sur-aplat` ; le Surtitre et les Métadonnées, `sur-aplat-secondaire`. Le carré orange des Puces garde l'orange.

## Variantes

Aucune. Le bloc prend la largeur de la colonne ; sa disposition dans une page fixe (le panneau gauche d'une diapositive, à pleine hauteur) relève du Modèle qui le pose.

<!-- exemple aplat:simple -->

## Comportement

Aucune interactivité. À l'écran comme à l'impression, l'aplat est imprimé (`print-color-adjust: exact`) : il ne disparaît pas quand le navigateur économise l'encre.

## Impression

- Un Aplat peut se couper entre deux pages, avec au moins trois lignes d'un paragraphe de chaque côté (`orphans`, `widows`) ; il garde ses marges intérieures des deux côtés (`box-decoration-break: clone`). Il ne laisse donc plus un grand blanc en bas de page (#41).
- Le dernier enfant perd sa marge basse, pour que le bloc se ferme sur son contenu.
- Un Aplat plus haut qu'une demi-page A4 se découpe en deux blocs, ou passe au texte courant.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- L'Aplat prend toute la largeur de la colonne, ou de l'écran s'il porte une section ; sa marge intérieure passe de `espace-6` à `espace-5`.

## Rédaction

- **Règle** · Reflex · relecture : un Aplat porte une idée, dite en une ou deux phrases ou en quelques chiffres ; jamais un texte courant de plusieurs paragraphes.
- **Règle** · Reflex · relecture : le titre d'un Aplat donne la conclusion (« Une seule chaîne suffit »), pas le thème (« Synthèse »).

## Accessibilité

- Le contraste est celui de la paire déclarée `sur-aplat` sur `aplat`, et `sur-aplat-secondaire` sur `aplat` pour le texte secondaire.
- L'Aplat n'ajoute aucun sens par la couleur seule : son importance est aussi portée par sa place et par son titre.
- S'il porte un titre, c'est un vrai titre (`h2` ou `h3`), dans l'ordre du document ; dans le PDF balisé, il est lu à sa place dans le DOM.

## À faire / À éviter

- **À faire** · Reflex · relecture : réserver l'Aplat à ce que le lecteur doit voir en premier sur la page.
- **À éviter** · Floor · test, relecture `ombre-editorial` : détacher un bloc par une ombre au lieu de l'aplat.
- **À faire** · Reflex · relecture : garder l'orange des Puces et du chiffre décisif dans l'Aplat, et rien d'autre en orange.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser un aplat orange à la place de l'encre.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les coins d'un Aplat, qui se lirait comme une carte.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `espace-5`, `espace-6`.

## Balisage

Un bloc simple ; ce qu'il contient garde son propre balisage.

```html
<div class="k-aplat">
  <h3>Une seule chaîne suffit</h3>
  <p>Les quatorze Formes passent par la même commande, vérifiée en CI.</p>
  <ul class="k-puces">
    <li>Une feuille, livrée par le paquet.</li>
    <li>Douze vérifications avant chaque livraison.</li>
  </ul>
</div>
```
