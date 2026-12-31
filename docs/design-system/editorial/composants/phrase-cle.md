---
nom: Phrase-clé
identifiant: [k-phrase]
statut: Prête
resume: Le document dit en une phrase, sous un trait d'encre, à lire avant tout le reste.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Aplat, Couverture, Disque]
---

# Phrase-clé

## Usage

Donner la conclusion du document, ou de la proposition, en une phrase que le lecteur peut répéter : « la proposition en une phrase », « ce qu'il faut retenir ». Elle vient tôt, souvent sur la [Première page](../modeles/premiere-page.md), sous les Chiffres clés.

- Une seule Phrase-clé par document, deux au plus pour un document long (une par partie majeure).
- Une diapositive qui tient en une phrase prend la variante `k-phrase--affiche` (Modèle [Diapositive en une phrase](../modeles/diapositive-en-une-phrase.md)).
- Une remarque, une nuance ou un avertissement est un [Encadré](encadre.md), pas une Phrase-clé.

## Anatomie

- `k-phrase` : le bloc, une grille à deux colonnes (intitulé, texte) sous un trait d'encre de l'épaisseur `epaisseur-indicateur`.
- `k-phrase__intitule` : ce que la phrase résume (« La proposition en une phrase »), en Bricolage Grotesque, au corps du titre de niveau 3.
- `k-phrase__texte` : la phrase, au corps du chapo, interligne `ample`.

## Variantes

- `k-phrase--affiche` : la phrase seule, sans trait ni intitulé, en extra-grasse, au corps du titre de niveau 1 du rendu (62 px sur une diapositive). Sur une diapositive, elle se pose dans un Disque orange (`k-disque--phrase`, [Disque](disque.md)), sur la [Diapositive en une phrase](../modeles/diapositive-en-une-phrase.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).
- `k-phrase--seule` : sans intitulé, la phrase au corps du titre de niveau 3, en Bricolage Grotesque, sous son trait ; pour conclure une colonne de diapositive ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)).
- Dans un [Aplat](aplat.md), le trait passe en `sur-aplat`.

<!-- exemple phrase-cle:simple -->

<!-- exemple phrase-cle:affiche -->

<!-- exemple phrase-cle:seule -->

## Comportement

Aucune interactivité. À l'écran, sous 40 rem de large, les deux colonnes se suivent.

## Impression

- La Phrase-clé ne se coupe jamais : `break-inside: avoid`.
- Elle ne commence pas en bas de page loin de ce qu'elle résume : la placer juste après le bloc qu'elle conclut.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- L'intitulé passe au-dessus du texte : la grille à deux colonnes devient une seule colonne, sous le même trait d'encre.
- La variante `k-phrase--affiche` prend `taille-titre-1-web`, qui descend à 32 px.

## Rédaction

- **Règle** · Reflex · relecture : une seule phrase, qui donne la conclusion avec un fait (un prix, une durée, un nom) ; jamais une promesse générale.
- **Règle** · Floor · lint, katalyx-doc `mots-creux` : aucune expression de la liste des mots creux, que la Phrase-clé attire plus qu'aucun autre bloc.
- **Règle** · Reflex · relecture `cadence-creuse` : pas de cadence du registre IA (« Pas un outil. Une méthode. »).

## Accessibilité

- L'intitulé est un paragraphe, pas un titre : la Phrase-clé ne s'ajoute pas au plan du document. Si elle doit y figurer, mettre l'intitulé dans un `h3` et garder la classe.
- Les deux parties se lisent dans l'ordre du DOM, intitulé puis texte, à l'écran comme dans le PDF balisé.
- Le trait d'encre est décoratif ; le sens est porté par l'intitulé.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire la phrase en dernier, une fois le document fini, pour qu'elle en dise la conclusion.
- **À éviter** · Reflex · relecture : enchaîner deux phrases ou une liste dans le texte de la Phrase-clé.
- **À faire** · Reflex · relecture : nommer dans l'intitulé ce que la phrase résume (« La proposition en une phrase »).
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot de la phrase en orange, en italique ou en gras pour le faire ressortir.

## Jetons consommés

`aplat`, `sur-aplat`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `interligne-ample`, `crenage-document`, `epaisseur-indicateur`, `taille-titre-3-a4`, `taille-chapo-a4`, `taille-titre-1-diapo` (par `--k-rendu-*`), `espace-4`, `espace-5`, `espace-6`.

## Balisage

L'intitulé précède toujours le texte dans le DOM.

```html
<div class="k-phrase">
  <p class="k-phrase__intitule">Le mémo en une phrase</p>
  <p class="k-phrase__texte">Une seule commande rend tous les documents de Katalyx, et refuse de livrer ce qu'elle ne peut pas vérifier.</p>
</div>

<div class="k-phrase k-phrase--affiche">
  <p class="k-phrase__texte">Une bonne demande donne un contexte, une consigne et un format.</p>
</div>
```
