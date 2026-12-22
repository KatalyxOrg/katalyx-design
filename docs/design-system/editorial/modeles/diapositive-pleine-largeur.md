---
nom: Diapositive pleine largeur
statut: Prête
resume: Une diapositive au titre en haut sur le fond, et au contenu sur toute la largeur, pour ce qui a besoin de place.
rendus: [diapo]
orange: —
---

# Diapositive pleine largeur

## Problème et usage

La [Diapositive en aplat](diapositive-en-aplat.md) réserve plus d'un tiers de la largeur à son titre : un Schéma, une Comparaison, un Tableau de synthèse, une rangée de Chiffres clés ou de Références y sont serrés. Et un deck fait de la même diapositive, quatorze fois de suite, est monotone. Celle-ci pose le titre en haut, sur le fond papier, sans aplat, et donne toute la largeur au contenu : elle fait l'alternance du clair et du sombre avec la Diapositive en aplat (#91).

Elle revient dans les présentations : séances de formation et présentation commerciale.

## Composition

- Un [Surtitre](../composants/surtitre.md) facultatif, puis le titre de la diapositive (`h2`), en haut, sur le fond.
- En dessous, un seul Composant principal, sur toute la largeur : [Grille](../composants/grille.md), [Comparaison](../composants/comparaison.md), [Schéma](../composants/schema.md), [Tableau](../composants/tableau.md), [Chiffres clés](../composants/chiffres-cles.md), [Références](../composants/references.md) ou [Figure](../composants/figure.md) ; au besoin un repère court ([Métadonnées](../composants/metadonnees.md), [Contact](../composants/contact.md)).
- Un escalier du [Schéma](../composants/schema.md) peut porter lui-même le surtitre et le titre (`k-schema__tete`) : il est alors l'enfant direct de la diapositive, remplit ses deux rangées, et sa dernière marche monte à côté du titre.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, avec son numéro.

<!-- exemple diapositive-pleine-largeur:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux rangées : le titre en haut, le contenu dessous, centré dans la hauteur qui reste ; une marge intérieure de `espace-9` en haut et de `marge-page` sur les côtés. Cette grille s'écrit dans le document, avec des rôles : un Modèle n'a pas de code dans le paquet.
- Une pyramide du Schéma ou une synthèse de la Grille remplit la hauteur : le contenu s'étire (`align-self: stretch; display: grid`) au lieu de se centrer. En densité lecture, la marge du haut peut passer à `espace-8`, et un second Composant court suivre le premier : un Aplat d'une phrase sous la pyramide, les Références sous les Chiffres clés.
- Les tailles sont celles du rendu diapositive : titre de niveau 2 à 44 px, texte courant à 24 px, rien sous 20 px ; en densité lecture, texte courant à 18 px, rien sous 16 px.
- **Écran** : les diapositives s'empilent, à leur taille.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`), sans pied courant ; son Pied de page porte le numéro « n / N », écrit par katalyx-doc.
- Rien ne déborde : un contenu trop long bloque le rendu (`page-fixe-debordee`). Couper en deux diapositives plutôt que réduire le texte.

## Accessibilité

- Le titre est un `h2` sous le `h1` de la présentation : chaque diapositive devient un signet du PDF.
- L'ordre de lecture suit le DOM : surtitre, titre, contenu, pied.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-pleine-largeur"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`.

## À faire / À éviter

- **À faire** · Reflex · relecture : prendre la pleine largeur pour un Schéma, une Comparaison, un Tableau, des Chiffres clés ou des Références.
- **À éviter** · Reflex · relecture : y poser trois paragraphes de prose sur toute la largeur, illisibles de loin.
- **À faire** · Reflex · katalyx-doc `diapo-monotone` : l'alterner avec la Diapositive en aplat pour que le deck change de rythme.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser le titre dans une bande orange.
