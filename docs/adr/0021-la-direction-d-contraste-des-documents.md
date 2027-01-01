# La direction D : des documents et des présentations plus contrastés

Les documents et les présentations de Katalyx paraissaient trop sobres, plats et peu contrastés. Un diaporama de séance n'avait que 0,2 % d'orange en moyenne, le fond discret est à 1,14:1 du papier, et après sa couverture un A4 redevenait une suite de pages blanches. La [recherche](../research/sobriete-et-contraste.md) montre que ce cadre a deux sources : des règles de Hallmark que nous avions durcies en Floor, et des choix maison (le noir pour seule masse, l'orange limité à trois emplois, une identité qui doit tenir sans l'orange, aucune ombre). Trois lots en décembre (#85, #124, #131) avaient ajouté des moyens et des exceptions sans toucher à ce cadre.

**Les Supports Éditoriaux rendus par `katalyx-doc` prennent la direction D**, choisie sur prototype, puis éprouvée sur un diaporama entier et un guide A4 entier, sans changer leur texte :

- **le X du symbole en pleines formes** : ses diagonales à l'encre et à l'orange, à fond perdu, sur les pages qui montrent ;
- **le Disque**, seule forme ronde, qui cadre une photo, un chiffre ou une illustration ;
- **le Bandeau** en diagonale, à la pente du X, pour les titres des pages de contenu et des sections ;
- **des plans superposés** (les Feuilles), avec une ombre douce sous le bloc qui en recouvre un autre ;
- **le gris Pierre**, le ton intermédiaire qui manquait ;
- **l'orange en grande surface**, à trois endroits nommés.

« Sobre » veut désormais dire **une seule idée par page**, et non « du blanc et peu de couleur ». La personnalité (concret, net, proche) ne change pas : « net » veut dire tranché, pas pâle.

![Six diapositives dans la direction D](../research/direction-d/diapositives.png)

![Trois pages A4 dans la direction D](../research/direction-d/pages-a4.png)

Décidé à la spec [La direction D, des documents et des présentations plus contrastés](https://github.com/KatalyxOrg/katalyx-design/issues/140). La direction paraît en **3.0.0**.

## Portée

- **Les rendus `écran`, `A4` et `diapo`** prennent la direction D.
- **Le rendu `web` ne change pas.** katalyx.fr garde les règles actuelles d'ombre, d'orange, d'Encadré et de Motif jusqu'à sa migration, qui aura sa propre spec : chaque règle réécrite dit pour quels rendus elle vaut. Les rôles de Pierre ne sortent que dans la feuille des documents (`editorial.css`), et les feuilles du web et de Produit gardent leurs valeurs.
- **Produit ne change pas d'écran.** Il reçoit seulement les assouplissements des règles du Socle : une Levée y devient possible.

## Cinq Signatures

Les Signatures sont le logo et ses règles, l'orange, le noir en aplats, le couple typographique et le X du symbole. **La liste des tics interdits n'en est plus une** : une liste d'interdits ne fait reconnaître personne. Elle reste un ensemble de règles, chacune à son niveau.

**« Tenir sans l'orange » devient un test de lisibilité** : un document en noir et blanc reste lisible. Ce n'est plus un test d'identité.

## Le gris Pierre

Deux primitives entrent au Socle, avec un rôle chacune dans Éditorial :

| Primitive | Valeur | Rôle | Pour |
|---|---|---|---|
| `couleur.pierre.moyen` | `#d3cec7` | `fond-pierre` | le fond d'une page qui montre, d'une diapositive de contenu en alternance avec le papier ; la marge et l'Encadré d'un A4 |
| `couleur.pierre.clair` | `#ece9e5` | `fond-pierre-clair` | un bloc discret, dont le Bloc à copier |

Sur Pierre, le texte, les puces, les repères et l'anneau de focus sont à l'encre : l'orange n'y tient que 2,33:1 et n'y est qu'une forme décorative. Le texte secondaire y prend `couleur.neutre.700`, par le rôle `sur-pierre-secondaire` (`couleur.neutre.600` n'y tient que 3,69:1). **Un Statut ne se pose pas sur Pierre** : ses couleurs n'y tiennent pas toutes 4,5:1. Le papier, l'encre et l'orange ne changent pas.

## Où va quoi

| Élément | Permis | Interdit |
|---|---|---|
| **X en pleines formes** | ouverture, intercalaire, phrase-clé, dernière page, couverture A4 | page de contenu, page intérieure A4, sous un texte sans bloc opaque |
| **Orange en grande surface** | disque de l'intercalaire, de la phrase-clé, du chiffre décisif | fond de page, bandeau, aplat, Encadré |
| **Orange en petit** | numéros, bande diagonale, étiquette, repères, Billet, barre décisive | statut, étape en cours, état |
| **Pierre en fond entier** | pages qui montrent, et diapositives de contenu en alternance avec le papier | pages intérieures A4, où il reste en marge et en Encadré |
| **Ombre** | un bloc qui en recouvre un autre | bloc posé seul sur le fond, texte, forme décorative |
| **Rond** | le Disque | tout coin arrondi : le rayon reste 0 |

- **Le Disque ne reçoit que de vraies photos**, sinon un chiffre ou une illustration de la bibliothèque. Une photo n'est ni teintée ni passée en duotone, et aucun bloc ne recouvre un visage.
- **L'Encadré se pose sur Pierre ; sa variante « attention » passe sur l'Aplat**, avec son carré et son titre dans la couleur d'attention du fond sombre (10,2:1). Le prototype y mettait un point orange : on ne le reprend pas, `orange-en-statut` tient.
- **La géométrie et la place des formes sont dans le paquet**, portées par les Composants ; un Modèle n'est qu'un assemblage, que le document écrit sans rien redessiner.
- **Un logo tout encre** (`logo-encre.svg`) sert sur Pierre et sur l'orange, où les parties orange du logo se lisent mal. C'est le logo noir de la charte, d'une seule couleur. La charte prévoyait cette version pour l'impression en une couleur ; on l'étend à ces deux fonds. On prend le fichier livré, on ne recolore pas le logo soi-même.

## Le niveau d'une règle de style

**Une règle de style n'est Floor que si elle n'a aucune exception légitime.** L'accessibilité, l'honnêteté, les vraies photos et les règles du logo restent Floor. Aucun identifiant n'est renommé.

- **Passent de Floor à Reflex** : `titre-colore`, `icone-sur-pastille`, `fleche-de-gabarit`, `fondu-d-apparition`, et `kit-de-cartes` pour les rangées égales. La carte dans une carte garde un interdit Floor, sous un identifiant à elle, `carte-dans-une-carte`.
- **Sont réécrites** : `orange-plafond`, `aplat-orange-diapo`, `ombre-editorial`, `motif-hors-place`, `temps-fort-unique`, `puces-rondes`, `rangee-de-pictogrammes` et `filet-gauche-pastel`.

## Pistes écartées

- **Relever le seul plafond d'orange** : le diaporama n'en atteignait pas le dixième. Ce sont les emplois permis qui bridaient.
- **Les autres palettes essayées** : le pêche (trop rose), le sable, le glacier, le bleu nuit, la sauge, le miel.
- **L'orange comme fond de page** : il cesse d'être un signal.
- **La photo en duotone** : une vraie photo se montre telle quelle.
- **Foncer le fond discret** : il sert aussi au web, qui ne change pas ici.
- **Une préversion** : chaque document épingle sa version, rien ne casse en silence.

## Conséquences

- Les ADR 0001, 0002, 0004, 0016, 0019 et 0020 sont amendés, chacun en fin de fichier.
- Les documents livrés ne sont pas refaits : chacun garde la version qu'il épingle.
- Un Encadré repliable posé sur Pierre demande un anneau de focus à l'encre : l'orange de `focus` n'y tient pas 3:1.

## Amendement : les illustrations dans le Disque

- **Une illustration remplit son Disque**, au lieu d'en prendre les trois cinquièmes. Le Disque est de papier sur le Pierre et devant le X, de Pierre sur le papier et sur l'encre.
- **Dans un A4**, elle est permise aussi à l'ouverture d'une partie, plus seulement sur la couverture.

Décidé à la spec [Des illustrations en pleines formes, dans tous les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/147) ([ADR 0022](0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)).

## Amendement : le web prend la direction D

La portée change : le rendu `web` ne garde plus les règles d'avant la direction D. Il la prend avec son propre dosage, et reçoit les rôles de Pierre, l'ombre de recouvrement et le X en images. Le tableau « Où va quoi » ci-dessus vaut toujours pour les documents.

Décidé à la spec [La direction D sur le web](https://github.com/KatalyxOrg/katalyx-design/issues/149) ([ADR 0023](0023-la-direction-d-sur-le-web.md)).
