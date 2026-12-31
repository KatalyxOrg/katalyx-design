---
nom: Ouverture de page
statut: Prête
resume: Le haut d'une page web d'Éditorial, sur le fond : surtitre, titre, chapo, actions, et une photo ou un Billet d'offre à droite.
rendus: [web]
orange: —
---

# Ouverture de page

## Problème et usage

Une page de katalyx.fr s'ouvre sur ce qu'elle promet : une offre, une méthode, un métier. Les heros de l'ancien site posaient pour cela un dégradé, un bandeau clignotant et des boutons en pilule, chaque page à sa façon. La [Couverture](../composants/couverture.md) ne convient pas : son X géant est un Temps fort, et le footer du site en porte déjà un sur chaque page (`temps-fort-unique`). L'Ouverture de page est le haut de page web d'Éditorial, sur le fond, composé de Composants existants (#109).

- Une par page, tout en haut, avant la première Section.
- Une page d'offre pose son [Billet d'offre](../composants/billet.md) dans l'Ouverture ; une page sans prix pose une photo, ou rien.
- Seulement sur le web : un document de `katalyx-doc` s'ouvre par sa Couverture.

## Composition

- Un [Surtitre](../composants/surtitre.md) facultatif : la rubrique ou l'offre (« Formation IA Dirigeants »).
- Le titre de la page, le seul `h1`, en Bricolage Grotesque grasse, `taille-titre-1-web` (32 à 56 px), interligne `serre`, crénage `affiche`.
- Un chapo d'une ou deux phrases, `taille-chapo-web`.
- Les actions : une ou deux au plus, des liens primitifs du Support (le bouton et le lien ne sont pas encore des Composants Éditoriaux), sans rayon.
- À droite, au choix : une [Figure](../composants/figure.md) à fond perdu (`k-figure--fond-perdu`), photo réelle de Katalyx avec son point focal ; ou un Billet d'offre ; ou les deux, le Billet chevauchant le bas de la photo.
- Facultatif, sous le chapo : des [Chiffres clés](../composants/chiffres-cles.md) sans chiffre décisif, quand le Billet d'offre porte déjà l'orange.

<!-- exemple ouverture-de-page:accueil -->

## Disposition

- **Web** : deux colonnes au-dessus de l'écran étroit, le texte sur sept douzièmes à gauche, la photo ou le Billet sur cinq à droite, écart `espace-8`. La photo prend toute la hauteur de sa colonne, à fond perdu jusqu'au bord droit de la page.
- Le bloc a une marge haute de `espace-9` et se sépare de la première Section par `intervalle-section-ample`.
- Le fond reste `fond` : ni dégradé, ni halo, ni grain (`degrade-ou-halo`), ni bandeau animé.

## Impression

Aucune : le Modèle ne vit que sur le web. Imprimée par le navigateur, la page garde l'ordre de la source, texte puis photo ou Billet, sur une colonne.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Une seule colonne, dans l'ordre de la source : surtitre, titre, chapo, actions, puis la photo ou le Billet.
- La photo passe sous le texte, à toute la largeur, en 4:3, son point focal gardé ; le Billet d'offre ne la chevauche plus et suit sa propre rubrique Écran étroit.
- Les actions s'empilent, chacune sur toute la largeur.

## Accessibilité

- Le titre est le seul `h1` de la page, et le premier titre dans l'ordre de lecture.
- L'ordre de la source est celui de la lecture : texte, actions, puis photo ou Billet ; la disposition en colonnes ne le change pas.
- La photo a un `alt` qui dit ce qu'elle montre ; une photo qui ne fait qu'illustrer le titre peut prendre `alt=""` si sa légende dit tout.

## Formes qui l'emploient

Aucune Forme de `katalyx-doc` : le Modèle ne vit que sur le web. Il s'emploie dans les pages de katalyx.fr (offres, méthode, développement, agents IA, à propos), qui le codent à partir de cette Fiche et du pont `tailwind-editorial.css`.

## À faire / À éviter

- **À faire** · Floor · relecture `temps-fort-unique` : laisser au footer le seul Temps fort de la page, sans X ni mot-symbole géant dans l'Ouverture.
- **À éviter** · Floor · lint `degrade-ou-halo` : poser un dégradé, un halo ou un grain derrière le titre.
- **À faire** · Floor · relecture `photo-hors-katalyx` : prendre une photo de Katalyx ou d'un client, avec l'accord des personnes.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot du titre en orange, en italique ou dans une autre graisse.
- **À faire** · Reflex · relecture : écrire un titre qui dit ce que la page promet, en une ou deux lignes au plus large.
- **À éviter** · Reflex · relecture : faire clignoter un point ou défiler un bandeau au-dessus du titre.
