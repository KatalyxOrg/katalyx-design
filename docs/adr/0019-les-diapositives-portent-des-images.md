# Les diapositives portent des images : une échelle plus grande, une bibliothèque fermée d'illustrations et le motif du symbole

Les diaporamas de formation étaient vides et monotones, et la présentation commerciale aussi. Le diaporama de la séance 1 d'Enguerrand en est le cas d'école. Son texte courant faisait 16 px sur une diapositive de 960 × 540 pt, et le contenu n'en occupait qu'un quart. Il n'employait que deux dispositions, avec un Tableau sur près d'une diapositive sur deux. Surtout, il n'avait aucune image : le paquet n'offrait ni illustration ni motif, et une photo d'ambiance n'a pas sa place dans une formation. Ce qui fait vivre la présentation commerciale, c'est sa photo à demi-cadre ([#124](https://github.com/KatalyxOrg/katalyx-design/issues/124)).

**L'échelle de la diapositive grandit.** Le texte courant passe à 24 px, la cellule de Tableau et la légende à 20 px, le chapo à 28 px ; les titres restent à 44 et 56 px. `diapo-dense` avertit au-delà de 50 mots au lieu de 70 (une densité « lecture » s'y ajoute, voir l'amendement). Un document déjà rendu peut déborder s'il est rendu à nouveau, et `page-fixe-debordee` le bloque alors : le lot paraît donc en **2.0.0**. Chaque document épingle sa version, rien ne casse en silence.

**Les présentations ont une bibliothèque fermée d'illustrations.** Ce sont des SVG versionnés dans le paquet, comme les logos, posés par leur nom (`data-k-illustration`) et injectés en ligne par `katalyx-doc`. Leur couleur suit ainsi les rôles : `texte` sur le fond, `sur-aplat` sur l'aplat. Leur grammaire est celle de Lucide, notre seul jeu d'icônes : un trait de 4 px à la taille d'affichage, les extrémités arrondies, un seul accent orange (un disque ou un carré), pas de texte, pas de dégradé, pas d'ombre, pas de pastille. Chaque dessin remplit son carré. Une illustration s'ajoute par PR, quand un Support en a besoin, et un document ne dessine pas son propre SVG. **C'est la porte 80 de Hallmark (« l'illustration dessinée »), assumée** comme une décision d'identité, et bornée :

- les illustrations sont réservées aux **présentations** : elles sont interdites sur katalyx.fr, dans Produit, dans les e-mails et dans les documents A4, et un nouveau Support ne s'y ajoute que par une décision écrite ;
- une diapositive porte **une illustration au plus**, qui dit une idée de son texte et n'est jamais un décor ;
- une illustration **ne remplace jamais une capture du vrai outil** (« montrer, ne pas décrire ») : elle ne dessine ni interface, ni fenêtre de navigateur.

**La porte 3 (le kit de cartes) reste fermée.** Le prototype essayait un trio illustré : trois colonnes égales, chacune sous son pictogramme. Il est abandonné. Trois idées se disent par une seule illustration et des Étapes numérotées. `katalyx-doc` avertit quand une diapositive porte plus d'une illustration (`rangee-de-pictogrammes`). La porte 81 (le cadre coloré presque vide) se garde par la relecture : dans un demi-cadre, l'illustration occupe au moins 60 % de la hauteur.

**Le motif du symbole devient la sixième Signature du Socle** (amendement de l'ADR 0001) : les diagonales du X, à la pente du symbole, avec au plus un disque orange, reprises de la page 2 de la charte. Le motif est à fond perdu et ne passe jamais derrière un texte. Comme le logo, il appartient au Socle. Sa Fiche n'en permet l'usage qu'en présentation, sur l'ouverture, l'intercalaire, la phrase-clé et la dernière page. La règle `aplat-orange-diapo` est amendée en conséquence : le disque du motif est un repère, pas un fond. `page-fixe-debordee` exempte ce qui est à fond perdu par construction (`data-k-fond-perdu`) et bloque toujours un texte qui déborde.

**De nouveaux Modèles de diapositive** :
- la **Diapositive intercalaire** marque les parties ;
- la **Diapositive en deux colonnes** oppose un avant et un après, le fond contre l'aplat ;
- la **Diapositive illustrée** donne à une idée le demi-cadre de la photo commerciale ;
- la **Diapositive de capture** montre le vrai écran ;
- la **Diapositive en aplat** peut porter une illustration en trait blanc sous son titre.

`katalyx-doc` avertit aussi quand plus d'un Tableau tombe dans une fenêtre de trois diapositives consécutives (`tableau-diapo`). Un lexique se met en Grille ou en liste de définitions.

La forme vient d'un prototype jetable : trois variantes du S1, une planche du trait et deux motifs, conservés sur la branche `prototype/diapos-illustrees`. Le verdict est un assemblage des trois variantes, sans trio. Les diagonales l'ont emporté sur les cercles de construction, trop proches d'une cible. Les extrémités arrondies l'ont emporté parce qu'à 4 px la différence avec les carrées ne se voit pas : on suit Lucide.

Décidé à la spec [Des diapositives qui portent des images](https://github.com/KatalyxOrg/katalyx-design/issues/124).

## Pistes écartées

- **Des photos d'ambiance dans les formations**, même réelles : elles illustrent Katalyx, pas l'idée de la diapositive.
- **Des illustrations de scènes** (personnages, bureaux) : une deuxième langue visuelle à tenir, que le design system de Kather a aussi écartée.
- **Des images générées** : contraires à « concret » (ADR 0001) et à `photo-hors-katalyx`.
- **Des SVG dessinés dans chaque document** : autant de styles que d'auteurs, et la règle `composant-hors-paquet` contournée.
- **Le trio illustré** : la porte 3 de Hallmark.
- **Le motif des cercles de construction** : il se lit comme une cible, et il entrait en collision avec la phrase-clé.
- **Une Signature propre à Éditorial** : l'ADR 0001 n'en donne à aucune Déclinaison.
- **Un motif Temps fort** : la règle `temps-fort-unique` le limiterait à l'ouverture.
- **Garder le corps à 16 px et réduire les marges** : la diapositive se remplirait de blanc, pas de contenu.

## Conséquences

- La présentation commerciale et l'exemple de la Forme présentation sont repris à 24 px, coupés plutôt que réduits.
- Le diaporama S1 d'Enguerrand est le pilote formation du lot.
- Les Supports restés en 1.x gardent l'ancienne échelle jusqu'à leur prochaine montée de version. Il faudra alors relire chaque diapositive.
- La bibliothèque grandit au rythme des Supports : une illustration demandée par une seule présentation entre dans la bibliothèque, puisqu'elle ne peut pas vivre ailleurs.

## Amendement : une densité « lecture »

L'échelle de 24 px est faite pour le fond d'une salle. Une présentation commerciale, elle, est surtout envoyée en PDF et lue seule, sur un écran d'ordinateur : à 24 px et 50 mots, elle restait moins dense et moins marquante que le deck interne qu'elle remplace ([#131](https://github.com/KatalyxOrg/katalyx-design/issues/131)).

**Une présentation peut se déclarer en densité « lecture »**, par `data-k-densite="lecture"` sur `<html>`, à côté de `data-k-format="presentation"`. Le texte courant y passe à 18 px, la légende et la cellule à 16 px, le chapo à 24 px ; le titre de niveau 3 reste à 24 px, et ceux de niveau 1 et 2 à 56 et 44 px. 16 px est le plancher. `diapo-dense` avertit au-delà de 150 mots au lieu de 50.

**Elle ajoute une taille « affiche » de 88 px**, pour la valeur des Chiffres clés et les grands numéros. Avec un texte plus petit, il faut un écart plus grand entre les tailles pour qu'une diapositive garde un point d'entrée.

- **C'est le défaut de la Forme `presentation-commerciale`.** Elle revient à la projection quand elle est montrée dans une grande salle. Les autres présentations gardent 24 px et 50 mots.
- **Elle vaut pour tout le document.** `katalyx-doc` refuse une densité inconnue, posée hors d'une présentation ou sur une seule diapositive.
- **Sans la déclarer, rien ne change** : une présentation déjà écrite se rend comme avant.

Pistes écartées : **une densité par diapositive**, qui mélange 24 et 18 px et donne un deck irrégulier ; **un nouveau Format**, alors que la page, ses Modèles et ses Composants sont les mêmes ; **18 px pour toutes les présentations**, qui ne se lisent plus du fond de la salle.

Décidé au grilling du 22/12/2026, ticket [Densité « lecture » des présentations](https://github.com/KatalyxOrg/katalyx-design/issues/132).

## Amendement : le X en pleines formes, les illustrations et l'échelle

- **Le Motif devient le X en pleines formes** : ses diagonales à l'encre et à l'orange, sans opacité, et un disque qui peut porter une photo, un chiffre ou une illustration. Il reste à fond perdu et décoratif, et se dessine depuis le symbole du paquet. Un texte ne passe sur lui que par un bloc opaque. Il s'étend à la couverture d'un document A4. Le disque n'est plus un repère d'environ 70 pt.
- **Une illustration est permise sur la couverture d'un document A4**, et nulle part ailleurs dans ce document. Une diapositive en garde une au plus.
- **L'échelle retrouve l'écart perdu en 2.0.0.** En densité lecture, le texte passe à 20 px. Dans les deux densités, le titre 3 passe à 27 px, le titre 2 à 52 px, le titre 1 à 62 px et le titre d'intercalaire à 74 px. La projection garde son texte à 24 px. Le plancher de 16 px et les seuils de `diapo-dense` ne changent pas.
- **La porte 3 s'entrouvre** : une rangée égale de cartes à icône devient un Reflex. Trois idées se disent par des Feuilles ou des Étapes numérotées.

Décidé à la spec [La direction D](https://github.com/KatalyxOrg/katalyx-design/issues/140) ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)).

## Amendement : des illustrations en pleines formes, dans tous les Supports

- **La grammaire de Lucide ne vaut plus** pour les illustrations : ni trait de 4 px, ni accent unique. Elles sont en pleines formes, en quatre couleurs, dans un Disque qu'elles remplissent.
- **Elles ne sont plus réservées aux présentations** : chaque Support a ses places. Une diapositive en garde une au plus.
- **Restent entiers** : la bibliothèque fermée, l'idée du texte plutôt que le décor, et la capture du vrai outil, qu'un dessin ne remplace jamais.

Décidé à la spec [Des illustrations en pleines formes, dans tous les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/147) ([ADR 0022](0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)).
