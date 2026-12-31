---
nom: Première page
statut: Prête
resume: La couverture pleine page d'un document A4, le X et son Disque, le titre sur l'aplat, le sommaire.
rendus: [écran, A4]
orange: repère
---

# Première page

## Problème et usage

Le lecteur d'un document décide sur la première page s'il lit la suite : il doit en saisir le sujet et le plan d'un coup d'œil. La Première page montre : le X en pleines formes, un Disque, le titre sur l'aplat, puis le sommaire ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). C'est le Temps fort du document, et la seule page sans marge Pierre.

Toutes les Formes A4 l'ont, sauf la `fiche`, l'`aide-memoire` et l'`evaluation`, qui s'ouvrent par une [Couverture](../composants/couverture.md) en bandeau.

## Composition

Dans cet ordre, en enfants directs de la page fixe (`.k-page.k-page--pierre`) :

- [Motif](../composants/motif.md) : un emplacement vide, `<div data-k-motif></div>`.
- [Disque](../composants/disque.md) : une photo réelle de Katalyx, sinon un chiffre qui dit le document (« 4 h 30 de formation »), ou une [illustration](../composants/illustration.md) du paquet, une seule.
- [Couverture](../composants/couverture.md) : un [Surtitre](../composants/surtitre.md) facultatif, le titre et le chapo.
- [Sommaire](../composants/sommaire.md) : les Sections du document.
- `k-couverture__bas` : le logo (`data-k-logo="logo-encre"`) et la [Mention de diffusion](../composants/mention-de-diffusion.md).

Les [Métadonnées](../composants/metadonnees.md), les [Chiffres clés](../composants/chiffres-cles.md) et la [Phrase-clé](../composants/phrase-cle.md) ouvrent la page 2, avant la première Section.

<!-- exemple premiere-page:memo -->

## Disposition

Aucune règle à écrire dans le document : la feuille du paquet place les cinq parties.

- **A4** : une page fixe (`.k-page`, 210 × 297 mm sans marge ni pied courant). Le Disque, de 440 px, est au centre du X ; l'aplat du titre le recouvre à partir de 486 px et grandit avec lui ; le sommaire suit, sur trois colonnes ; le logo et la mention ferment la page.
- **Écran** : le X, le Disque et l'aplat suivent la largeur de la colonne, la hauteur est libre, l'ordre ne change pas.
- Pas de diapositive : la présentation ouvre sur une [Diapositive d'ouverture](diapositive-d-ouverture.md).

## Impression

- La Première page est une page fixe : elle tient sur une feuille, rien ne passe à la suivante. Un contenu trop long bloque le rendu (`page-fixe-debordee`) : raccourcir le titre, le chapo ou les intitulés du sommaire.
- Elle commence et finit une page (`break-before` et `break-after` de `.k-page`) ; le corps du document commence à la page 2, avec sa marge Pierre et son numéro « n / N ».
- L'aplat, le Pierre et l'orange s'impriment (`print-color-adjust: exact`).

## Accessibilité

- Le titre de la Couverture est le seul `h1` du document : il ouvre le plan du PDF balisé et ses signets.
- L'ordre de lecture suit le DOM : Disque, surtitre, titre, chapo, sommaire, logo, diffusion.
- Le logo porte `alt="Katalyx"` ; le X et une illustration sont décoratifs, hors de l'arbre d'accessibilité. Une photo a un `alt`.

## Formes qui l'emploient

- Avec une illustration, mémo d'analyse : `skills/katalyx-doc/formes/memo-d-analyse/exemple.html`.
- Avec un chiffre, proposition : `skills/katalyx-doc/formes/proposition/exemple.html`.
- Et le rapport, le mémoire technique, le cahier des charges, le compte-rendu, le programme de formation, le guide stagiaire, le guide d'équipe, le plan formateur, l'atelier et la préparation.

Dans chaque exemple, la page fixe porte `data-k-modele="premiere-page"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire un titre de Couverture qui donne la conclusion du document.
- **À éviter** · Floor · katalyx-doc `page-fixe-debordee` : laisser la Première page déborder sur une deuxième feuille.
- **À faire** · Floor · relecture `photo-hors-katalyx` : dans le Disque, une photo réelle de Katalyx ; sans photo, un chiffre ou une illustration, jamais une image d'ambiance.
- **À éviter** · Floor · relecture `temps-fort-unique` : ajouter un second Temps fort (halo, grand « Katalyx. ») au X de la Couverture.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : redessiner la page dans le CSS du document au lieu de prendre les Composants.
