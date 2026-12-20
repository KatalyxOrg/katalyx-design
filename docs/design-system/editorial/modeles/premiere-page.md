---
nom: Première page
statut: Prête
resume: La première page d'un mémo ou d'une proposition, qui dit en une page de quoi il s'agit, pour qui, et ce qui compte.
rendus: [écran, A4]
orange: —
---

# Première page

## Problème et usage

Le lecteur d'un mémo ou d'une proposition décide sur la première page s'il lit la suite : il doit y trouver le titre qui donne la conclusion, qui écrit et pour qui, les chiffres qui comptent et le document en une phrase. La Première page est aussi le Temps fort du document : l'aplat d'encre et le X géant de la [Couverture](../composants/couverture.md) le font reconnaître comme Katalyx, même imprimé en noir et blanc (ADR 0004).

Elle revient dans toutes les Formes longues : mémo d'analyse, proposition, et plus tard rapport, mémoire technique, programme de formation.

## Composition

- [Couverture](../composants/couverture.md), avec le logo blanc (`data-k-logo="logo-blanc"`), la [Mention de diffusion](../composants/mention-de-diffusion.md), le titre et le chapo.
- [Métadonnées](../composants/metadonnees.md) : rédigé par, pour, version, nature.
- [Chiffres clés](../composants/chiffres-cles.md) : trois ou quatre chiffres, dont un décisif au plus.
- [Phrase-clé](../composants/phrase-cle.md) : le document en une phrase.

<!-- exemple premiere-page:memo -->

## Disposition

- **A4** : une page fixe (`.k-page`, 210 × 297 mm sans marge ni pied courant, posée par `katalyx-doc`). La Couverture en occupe 56 % de la hauteur, à fond perdu ; le reste, sous la Couverture, reçoit une marge intérieure de `marge-page` sur les côtés et `espace-6` en haut, puis les Métadonnées, les Chiffres clés et la Phrase-clé. Ce retrait s'écrit dans le document, avec des rôles : un Modèle n'a pas de code dans le paquet.
- **Écran** : la page fixe devient un bloc de la colonne de lecture, de hauteur libre ; la Couverture garde sa hauteur minimale et l'ordre ne change pas.
- Pas de diapositive : la présentation ouvre sur une [Diapositive en aplat](diapositive-en-aplat.md).

## Impression

- La Première page est une page fixe : elle tient sur une feuille, rien ne passe à la suivante. Un contenu trop long bloque le rendu (`page-fixe-debordee`) : raccourcir le chapo ou la Phrase-clé.
- Elle commence et finit une page (`break-before` et `break-after` de `.k-page`) ; le corps du document commence à la page 2, avec le pied « titre · n / N ».
- L'aplat et l'orange du chiffre décisif s'impriment (`print-color-adjust: exact`).

## Accessibilité

- Le titre de la Couverture est le seul `h1` du document : il ouvre le plan du PDF balisé et ses signets.
- L'ordre de lecture suit le DOM : diffusion, titre, chapo, métadonnées, chiffres, phrase.
- Le logo porte `alt="Katalyx"` ; le X géant est un fond décoratif, hors de l'arbre d'accessibilité.

## Formes qui l'emploient

- Mémo d'analyse : `skills/katalyx-doc/formes/memo-d-analyse/exemple.html`.
- Proposition : `skills/katalyx-doc/formes/proposition/exemple.html`.

Dans chaque exemple, la page fixe porte `data-k-modele="premiere-page"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire un titre de Couverture qui donne la conclusion du document.
- **À éviter** · Floor · katalyx-doc `page-fixe-debordee` : laisser la Première page déborder sur une deuxième feuille.
- **À faire** · Floor · relecture `chiffre-decisif-unique` : marquer en orange un seul des Chiffres clés, le décisif.
- **À éviter** · Floor · relecture `temps-fort-unique` : ajouter un second Temps fort (halo, grand « Katalyx. ») au X géant de la Couverture.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner la Couverture ou les Chiffres clés dans le CSS du document au lieu de prendre les Composants.
