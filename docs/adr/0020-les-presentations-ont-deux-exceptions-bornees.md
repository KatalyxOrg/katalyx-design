# Les présentations ont deux exceptions bornées

La présentation commerciale de la 2.0.0 se lit bien, mais elle marque moins que le deck interne qu'elle remplace. Un prototype l'a réécrite en 12 diapositives, avec du CSS local, jusqu'à retrouver cet effet ([#131](https://github.com/KatalyxOrg/katalyx-design/issues/131)). Presque tout ce qu'il a dû inventer tient dans les règles, ou dans un réglage nouveau : la densité « lecture » (ADR 0019, amendé). Deux écarts n'y tiennent pas : le chiffre décisif en affiche, décrit ici, et le Clavier, un dessin en volume.

Chacun est une **exception nommée et bornée**, écrite dans la règle qu'elle excepte, comme celle du footer de katalyx.fr dans `degrade-ou-halo`. Ailleurs, la règle ne bouge pas.

## Le chiffre décisif peut couvrir 12 % d'une diapositive

**Le plafond `orange-plafond` reste à 5 % de la surface.** Le chiffre décisif des Chiffres clés est la seule exception : jusqu'à **12 % d'une diapositive, une fois par présentation**. Ni un écran, ni une page A4, ni un autre bloc orange n'y ont droit.

La règle et le Composant se contredisaient déjà : dans l'exemple de la 2.0.0, le chiffre décisif couvrait environ 5,7 % de sa diapositive. En densité lecture, la rangée passe en affiche : la valeur à 88 px en haut, le libellé et la note en bas. Le bloc grandit avec elle.

**La borne vient du bloc du prototype** : environ 286 × 359 px sur une diapositive de 1280 × 720 px, soit 11 %. Sa largeur est celle d'une colonne sur quatre entre les marges de la page. À 12 %, ce bloc passe avec un peu de jeu pour une valeur plus large, et une colonne sur trois à la même hauteur (381 × 359 px, 15 %) ne passe pas : l'orange resterait un fond, plus un signal.

**La feuille tient la borne à une condition : des textes courts.** Le chiffre décisif garde un quart de la rangée, soit 286 px, quel que soit le nombre de chiffres, et la rangée fait 324 px de haut : son bloc couvre 10 % de la diapositive. Mesuré sur la diapositive de 1280 × 720 px :

- **La largeur tient tant que la valeur n'est pas plus large que « 100 % »** : quatre valeurs de cette largeur passent sur une rangée. Une valeur plus large élargit le bloc (« 99 MW », 302 px, 10,6 %).
- **La hauteur tient tant que le libellé et la note du chiffre le plus long font sept lignes à eux deux** : trois de libellé et quatre de note, soit environ dix et quatorze mots. Ensuite la rangée grandit avec le texte. À neuf lignes, le bloc couvre environ 11,4 % ; à dix, il peut dépasser 12 % (de 11,95 à 12,2 %, selon la part du libellé, dont les lignes sont plus hautes).

Rien ne coupe un texte trop long et `katalyx-doc` ne mesure pas l'orange : au-delà de ces limites, que la Fiche écrit, la borne se juge à la relecture.

`chiffre-decisif-unique` et `texte-sur-orange` ne changent pas, et `aplat-orange-diapo` ne change pas pour les Chiffres clés : un seul chiffre orange, en texte encre, et jamais une diapositive ni un bandeau en orange.

Décidé au grilling du 22/12/2026, ticket [Le chiffre décisif peut couvrir 12 % d'une diapositive](https://github.com/KatalyxOrg/katalyx-design/issues/133).

## Un clavier en volume montre qui fait le travail

**Une offre de Katalyx se choisit sur une question : qui fait le travail ?** Le deck interne y répondait par des photos d'ambiance générées, que `photo-hors-katalyx` interdit. Le prototype y répond par un clavier en projection isométrique : les touches claires et hautes sont celles des équipes du client, les grises et basses celles de Katalyx, et la touche Entrée, en orange, est toujours la validation du client. Le dessin montre une donnée, et se lit avant le texte.

**C'est une exception à la grammaire de l'ADR 0019**, qui n'admet qu'un trait de 4 px, sans volume ni teinte. **Elle n'ouvre pas de famille d'illustrations en volume** : l'ADR 0019 garde son refus d'une deuxième langue visuelle, et un second objet en volume demanderait sa propre décision. Le Clavier est un Composant (`k-clavier`), pas une entrée de la bibliothèque d'illustrations.

Ses bornes :

- **Trois états fixes**, posés par leur nom (`data-k-clavier`) : tout aux équipes du client, partagé, tout à Katalyx. `katalyx-doc` dessine le clavier et sa légende ; un état inconnu refuse le rendu.
- **Présentations commerciales seulement**, une fois par diapositive. `katalyx-doc` refuse un Clavier hors d'une présentation, et compte ensemble illustrations et claviers (`rangee-de-pictogrammes`). Qu'une présentation soit commerciale se juge à la relecture.
- **La hauteur double la couleur** (`sens-par-la-couleur-seule`), et une légende en texte accompagne toujours le dessin.
- **Les teintes des faces se calculent depuis les rôles**, dans ce Composant seulement. La touche de Katalyx a son rôle, `touche-katalyx`, dont la paire de 3:1 sur l'aplat est déclarée. Il prend `couleur.neutre.600`, le pas de la rampe le plus proche des 34 % de `sur-aplat` du prototype : 3,23:1 au lieu de 3,05:1, un écart que l'œil ne voit pas, et aucune valeur nouvelle.
- **`aplat-orange-diapo` est amendée** pour nommer la touche Entrée : une seule touche, dans ce Composant seulement. Elle couvre moins de 1 % de la diapositive, loin sous les 5 % d'`orange-plafond`.

Décidé au grilling du 22/12/2026, ticket [Composant Clavier et Modèle de diapositive « Format »](https://github.com/KatalyxOrg/katalyx-design/issues/134).

## Pistes écartées

- **Relever le plafond pour tous les Supports** : l'orange deviendrait un fond dans Produit et sur le site, où rien ne le demande.
- **Garder 5 % et réduire le bloc** : il faudrait poser le chiffre décisif plus petit que les autres, alors que c'est celui qui décide.
- **Un chiffre décisif plus grand que les autres** : deux signaux pour une seule idée. L'orange suffit.
- **Une Levée dans chaque présentation** : une exception qui revient à chaque document est une règle mal écrite.
- **Redessiner le clavier au trait** : conforme à l'ADR 0019, mais il perd ce qui le rend marquant.
- **Le ranger dans la bibliothèque d'illustrations** : elle n'a qu'une grammaire, et le Clavier en serait la première entorse.
- **Une part libre** (« 40 % ») : elle donnerait un chiffre que rien ne mesure. Trois états disent qui fait.
- **Une variante de classe pour l'affiche** : l'auteur aurait à choisir ce que la densité dit déjà.

## Conséquences

- La règle nomme l'exception dans le Socle et dans la Fondation Couleur ; la Fiche Chiffres clés décrit l'affiche et son exemple reste sous la borne.
- Un test mesure le bloc orange pour deux, trois et quatre chiffres, et à la limite des textes. La surface d'un document réel et la règle « une fois par présentation » se jugent à la relecture.
- Une présentation sans densité garde ses Chiffres clés à 44 px. L'exception la couvre aussi.
- La Fondation Illustrations renvoie au Clavier, et le Modèle Diapositive de format le porte.
- Une troisième exception demanderait son propre arbitrage : cet ADR n'ouvre pas de liste.

## Amendement : le plafond de 12 % disparaît

Les deux exceptions de cet ADR n'ont plus de raison d'être pour l'orange. Dans un document, `orange-plafond` ne compte plus une surface : il renvoie à la liste fermée de l'ADR 0021, où le chiffre décisif a son grand disque et la touche Entrée du Clavier sa place parmi les repères. Le plafond de 5 % vaut toujours pour Produit et pour le web, sans exception.

**Le Clavier garde ses autres bornes** : trois états fixes, les présentations commerciales seulement, une fois par diapositive, une seule touche orange, et aucune famille d'illustrations en volume.

Décidé à la spec [La direction D](https://github.com/KatalyxOrg/katalyx-design/issues/140) ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)).
