---
nom: Ouverture de page
statut: Prête
resume: Le haut d'une page web d'Éditorial, sur le papier : surtitre, titre, chapo, actions, et à droite une photo ou un Billet d'offre devant le X.
rendus: [web]
orange: repère
---

# Ouverture de page

## Problème et usage

Une page de katalyx.fr s'ouvre sur ce qu'elle promet : une offre, une méthode, un métier. Les heros de l'ancien site posaient pour cela un dégradé, un bandeau clignotant et des boutons en pilule, chaque page à sa façon. L'Ouverture de page est le haut de page web d'Éditorial, sur le papier, composé de Composants existants (#109). Elle est l'un des deux Temps forts de la page, avec le footer (`temps-fort-unique`) : le X y paraît en pleines formes, derrière la photo ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).

- Une par page, tout en haut, avant la première Section.
- Une page d'offre pose son [Billet d'offre](../composants/billet.md) dans l'Ouverture ; une page sans prix pose une photo.
- Une page de conversion (un formulaire, une réservation) et une page de texte prennent la variante **sobre** : ni X, ni photo, ni ombre.
- Seulement sur le web : un document de `katalyx-doc` s'ouvre par sa Couverture.

## Composition

- Un [Surtitre](../composants/surtitre.md) facultatif : la rubrique ou l'offre (« Formation IA Dirigeants »).
- Le titre de la page, le seul `h1`, en Bricolage Grotesque grasse, `taille-titre-1-web` (32 à 56 px), interligne `serre`, crénage `affiche`.
- Un chapo d'une ou deux phrases, `taille-chapo-web`.
- Les actions : une ou deux au plus, des liens primitifs du Support (le bouton et le lien ne sont pas encore des Composants Éditoriaux), sans rayon.
- À droite, le [Motif](../composants/motif.md) (`motif/x-sur-clair.svg`), à fond perdu, centré sur ce qui le recouvre.
- Devant lui, une photo réelle de Katalyx avec son point focal, en bloc rectangulaire séparé des bords de la page, avec l'ombre `ombre-recouvrement`.
- Sur une page d'offre, le Billet d'offre chevauche le bas gauche de la photo, avec la même ombre. Sans photo, il se pose seul devant le X.
- La légende de la photo est sur un bloc opaque (`fond`), à cheval sur son bord, avec son ombre.
- Facultatif, sous le chapo : des [Chiffres clés](../composants/chiffres-cles.md) sans chiffre décisif, quand le Billet d'offre porte déjà l'orange.

<!-- exemple ouverture-de-page:offre -->

<!-- exemple ouverture-de-page:lecture -->

La variante sobre, seule puis sur l'Accueil de ce site :

<!-- exemple ouverture-de-page:sobre -->

<!-- exemple ouverture-de-page:accueil -->

## Disposition

- **Web** : deux colonnes au-dessus de l'écran étroit, le texte sur la moitié gauche, la photo et le Billet sur l'autre, écart `espace-8`. La photo laisse `espace-9` au-dessus et au-dessous d'elle, et `espace-8` au moins à droite : le X s'y voit. Il fait à peu près deux fois la largeur de la photo, et le bloc le coupe en haut, en bas et à droite.
- **Le texte reste hors du X**, à toute largeur. Juste au-dessus du seuil, la colonne est étroite : le X s'y réduit, et se coupe avant le texte (`clip-path`).
- Le contenu ne dépasse pas 90 rem de large, centré ; le X, lui, va jusqu'au bord droit de l'écran.
- Le Billet laisse la légende lisible, et les visages à découvert : la photo garde au moins 36 rem de haut sur une page d'offre.
- La variante sobre garde le texte sur huit douzièmes, sans rien à droite.
- Le bloc a une marge haute de `espace-9` et se sépare de la première Section par `intervalle-section-ample`.
- Le fond reste `fond`, jamais Pierre : ni dégradé, ni halo, ni grain (`degrade-ou-halo`), ni bandeau animé.

## Impression

Aucune : le Modèle ne vit que sur le web. Imprimée par le navigateur, la page garde l'ordre de la source, texte puis photo ou Billet, sur une colonne.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Une seule colonne, dans l'ordre de la source : surtitre, titre, chapo, actions, puis la photo et le Billet.
- La photo passe sous le texte, dans la colonne, en 4:3, son point focal gardé, avec son ombre ; sa légende suit, sur son bloc opaque, puis le Billet d'offre, qui ne la chevauche plus.
- Le X reste derrière ce groupe : il le dépasse de 28 à 44 px au-dessus et au-dessous, et jusqu'aux bords de l'écran à gauche et à droite. Il ne touche ni bouton ni texte : l'écart avec les actions est plus grand que ce dépassement.
- Les actions s'empilent, chacune sur toute la largeur.

## Accessibilité

- Le X est décoratif : `alt=""`, dans un bloc `aria-hidden="true"`.
- L'action du Billet a son anneau de focus à l'encre, sur l'orange.
- Le titre est le seul `h1` de la page, et le premier titre dans l'ordre de lecture.
- L'ordre de la source est celui de la lecture : texte, actions, puis photo ou Billet ; la disposition en colonnes ne le change pas.
- La photo a un `alt` qui dit ce qu'elle montre ; une photo qui ne fait qu'illustrer le titre peut prendre `alt=""` si sa légende dit tout.

## Formes qui l'emploient

Aucune Forme de `katalyx-doc` : le Modèle ne vit que sur le web. Il s'emploie dans les pages de katalyx.fr (offres, méthode, développement, agents IA, à propos), qui le codent à partir de cette Fiche et du pont `tailwind-editorial.css`.

## À faire / À éviter

- **À faire** · Floor · relecture `temps-fort-unique` : s'en tenir à deux Temps forts par page, l'Ouverture et le footer.
- **À éviter** · Reflex · katalyx-doc, relecture `motif-hors-place` : laisser passer le X sous le titre, un lien ou la légende ; un texte ne passe jamais sur le X sans bloc opaque, écran étroit compris.
- **À faire** · Floor · test, relecture `ombre-editorial` : donner l'ombre à la photo, au Billet et à la légende, qui recouvrent chacun quelque chose, et à rien d'autre.
- **À éviter** · Floor · lint `degrade-ou-halo` : poser un dégradé, un halo ou un grain derrière le titre.
- **À faire** · Floor · relecture `photo-hors-katalyx` : prendre une photo de Katalyx ou d'un client, avec l'accord des personnes.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot du titre en orange, en italique ou dans une autre graisse.
- **À faire** · Reflex · relecture : écrire un titre qui dit ce que la page promet, en une ou deux lignes au plus large.
- **À éviter** · Reflex · relecture : faire clignoter un point ou défiler un bandeau au-dessus du titre.
