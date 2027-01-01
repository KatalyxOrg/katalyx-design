# Éditorial sur le web : un rendu fluide, une feuille et un pont, sans Composants React

katalyx.fr est le premier Support Éditorial sur le web. Jusqu'ici, Éditorial n'avait été éprouvé que par `katalyx-doc`, c'est-à-dire par l'impression et la diapositive : sa feuille charge des TTF en `font-display: block`, ses tailles sont en px et « écran continu » plafonne le `h1` à 44 px. Le site devait migrer sans inventer de valeur ([#109](https://github.com/KatalyxOrg/katalyx-design/issues/109), [katalyx-site#87](https://github.com/KatalyxOrg/katalyx-site/issues/87)).

**Le web est un quatrième rendu d'Éditorial**, à côté d'`écran`, `A4` et `diapo`. Ses tailles sont fluides : chaque rôle va d'un cran du Socle sur l'écran le plus étroit à un autre sur le plus large, et la chaîne en écrit le `clamp()` en rem (extension `fluide` de la source, plage de 360 à 1280 px). L'intervalle entre deux sections d'une page web a deux primitives à part (96 et 128 px), qui ne prolongent pas l'échelle `espace-*`.

**Le paquet livre deux feuilles de plus.** `editorial-web.css` porte les rôles d'Éditorial, rendu web compris, les woff2 variables en `swap` et la base de `body`. `tailwind-editorial.css` l'importe avec Tailwind et pose un pont `@theme inline` aux noms du pont Produit, espacement par cran compris. `editorial.css` reste la feuille de `katalyx-doc`, sans aucun rôle web. Un framework qui précharge ses polices (`next/font/local`) passe la famille qu'il a renommée au rôle par `--k-police-<rôle>-chargee`.

**L'ADR 0016 tient** : aucun Composant React Éditorial. Le site code ses Composants à partir des Fiches et du pont. Une Fiche au rendu `web` a une rubrique « Écran étroit », sous un seul seuil de 48 rem.

## Ce qui en découle

- Barres et Étiquette, demandées par le site et par les rapports et propositions, passent en P1 avec leurs feuilles `katalyx-doc` ; le Billet gagne sa variante d'offre (prix, durée, groupe, action).
- Le Modèle « Ouverture de page » ne vit que sur le web : il est dispensé d'exemple de Forme. C'est une exception à la règle du deuxième Support, prise pour que les heros du site ne soient pas réinventés hors du design system ; il se revoit au deuxième Support Éditorial web.
- La seule animation d'Éditorial est la croissance des Barres sur le web, coupée en mouvement réduit.

## Pistes écartées

- **Rendre « écran continu » fluide** : il est aussi le rendu à l'écran des documents de `katalyx-doc`, dont la hiérarchie n'a pas à suivre celle d'un hero.
- **Garder l'échelle d'espacement de Tailwind dans le pont Éditorial** : le site n'aurait rien eu à réécrire, mais ses valeurs seraient restées hors du Socle.
- **Un jeton par point de rupture** : un seul seuil suffit aux Fiches, et le pont laisse ceux de Tailwind intacts.
- **Ouvrir les pages du site par la Couverture** : son X est un Temps fort, et le footer en porte déjà un.

## Conséquences

- Le site importe `tailwind-editorial.css` et réécrit ses classes d'espacement cran par cran.
- Une Fiche Éditoriale qui gagne le rendu `web` doit écrire sa rubrique « Écran étroit » : la vérification des rubriques l'exige.

## Amendement : la direction D sur le web

- **L'Ouverture de page peut porter le X**, derrière sa photo. Une page web a deux Temps forts, l'Ouverture et le footer, et non plus un seul.
- **La feuille web reçoit** les rôles de Pierre, l'ombre de recouvrement et la pente du X, et le paquet livre le X en deux images.
- Aucun Composant React Éditorial ni aucune feuille `k-` ne s'ajoute pour le web.

Décidé à la spec [La direction D sur le web](https://github.com/KatalyxOrg/katalyx-design/issues/149) ([ADR 0023](0023-la-direction-d-sur-le-web.md)).
