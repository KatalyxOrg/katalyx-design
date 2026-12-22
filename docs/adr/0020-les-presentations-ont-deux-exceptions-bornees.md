# Les présentations ont deux exceptions bornées

La présentation commerciale de la 2.0.0 se lit bien, mais elle marque moins que le deck interne qu'elle remplace. Un prototype l'a réécrite en 12 diapositives, avec du CSS local, jusqu'à retrouver cet effet ([#131](https://github.com/KatalyxOrg/katalyx-design/issues/131)). Presque tout ce qu'il a dû inventer tient dans les règles, ou dans un réglage nouveau : la densité « lecture » (ADR 0019, amendé). Deux écarts n'y tiennent pas : le chiffre décisif en affiche, décrit ici, et le Clavier, que [#134](https://github.com/KatalyxOrg/katalyx-design/issues/134) ajoutera à cet ADR.

Chacun est une **exception nommée et bornée**, écrite dans la règle qu'elle excepte, comme celle du footer de katalyx.fr dans `degrade-ou-halo`. Ailleurs, la règle ne bouge pas.

## Le chiffre décisif peut couvrir 12 % d'une diapositive

**Le plafond `orange-plafond` reste à 5 % de la surface.** Le chiffre décisif des Chiffres clés est la seule exception : jusqu'à **12 % d'une diapositive, une fois par présentation**. Ni un écran, ni une page A4, ni un autre bloc orange n'y ont droit.

La règle et le Composant se contredisaient déjà : dans l'exemple de la 2.0.0, le chiffre décisif couvrait environ 5,7 % de sa diapositive. En densité lecture, la rangée passe en affiche : la valeur à 88 px en haut, le libellé et la note en bas. Le bloc grandit avec elle.

**La borne vient du bloc du prototype** : environ 286 × 359 px sur une diapositive de 1280 × 720 px, soit 11 %. Sa largeur est celle d'une colonne sur quatre entre les marges de la page. À 12 %, ce bloc passe avec un peu de jeu pour une valeur plus large, et une colonne sur trois à la même hauteur (381 × 359 px, 15 %) ne passe pas : l'orange resterait un fond, plus un signal.

Le paquet tient la borne par la disposition elle-même : le chiffre décisif garde un quart de la rangée, quel que soit le nombre de chiffres, et la rangée fait 324 px de haut. Son bloc couvre 10 % de la diapositive.

`chiffre-decisif-unique`, `texte-sur-orange` et `aplat-orange-diapo` ne changent pas : un seul chiffre orange, en texte encre, et jamais une diapositive ni un bandeau en orange.

Décidé au grilling du 22/12/2026, ticket [Le chiffre décisif peut couvrir 12 % d'une diapositive](https://github.com/KatalyxOrg/katalyx-design/issues/133).

## Pistes écartées

- **Relever le plafond pour tous les Supports** : l'orange deviendrait un fond dans Produit et sur le site, où rien ne le demande.
- **Garder 5 % et réduire le bloc** : il faudrait poser le chiffre décisif plus petit que les autres, alors que c'est celui qui décide.
- **Un chiffre décisif plus grand que les autres** : deux signaux pour une seule idée. L'orange suffit.
- **Une Levée dans chaque présentation** : une exception qui revient à chaque document est une règle mal écrite.
- **Une variante de classe pour l'affiche** : l'auteur aurait à choisir ce que la densité dit déjà.

## Conséquences

- La règle nomme l'exception dans le Socle et dans la Fondation Couleur ; la Fiche Chiffres clés décrit l'affiche et son exemple reste sous la borne.
- Un test mesure le bloc orange pour deux, trois et quatre chiffres. La surface d'un document réel et la règle « une fois par présentation » se jugent à la relecture.
- Une présentation sans densité garde ses Chiffres clés à 44 px. L'exception la couvre aussi.
- Une troisième exception demanderait son propre arbitrage : cet ADR n'ouvre pas de liste.
