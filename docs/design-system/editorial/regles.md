# Règles d'Éditorial

Les règles propres à la Déclinaison Éditorial : katalyx.fr et les documents rendus par `katalyx-doc` (mémos d'analyse, propositions, programmes de formation, présentations…). Elles s'ajoutent à celles du [Socle](../socle/regles.md), qui en donne la forme, les niveaux et les vérificateurs ; un identifiant est unique dans les trois `regles.md`.

Une règle qui nomme un rendu ne vaut que pour lui (ADR 0021). « Un document » désigne les rendus `écran`, `A4` et `diapo`, ceux de `katalyx-doc` ; le `web` est une page d'un site, katalyx.fr (ADR 0023). Deux tableaux résument la place de l'orange, du X, du Pierre, de l'ombre et du Disque : [Où va quoi](#où-va-quoi) dans un document, [Où va quoi, sur le web](#où-va-quoi-sur-le-web) sur une page web.

Les treize vérifications de `katalyx-doc` (ADR 0010 et ses amendements) sont des règles Floor, sans option pour les contourner. Celles qui valent aussi pour le web sont dans le Socle : `police-hors-design-system` (vérification 1), `alt-manquant` (9), `lang-manquante` (10), `typographie-francaise` et `point-median` (11), `mots-creux` (12). Les autres sont ici.

## Floor

### Élévation et rayon

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-editorial` | Floor | test, relecture | Dans un document comme sur le `web`, une ombre douce est permise sous un bloc qui en recouvre un autre (une feuille, une capture devant un bandeau, une phrase qui déborde sur la marge ; sur le `web`, la photo devant le X, le Billet devant la photo), et là seulement : jamais sous un bloc posé seul sur le fond, sous un texte ni sous une forme décorative. La seule valeur est le rôle `ombre-recouvrement`. Voir [Élévation](../socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0004, 0021, 0023 |
| `rayon-editorial` | Floor | test, relecture | Aucun coin arrondi dans Éditorial : le rôle `rayon` vaut 0, pour un Aplat, une image, un Billet comme pour un bouton. Un aplat arrondi se lit comme une carte. Le Disque est une forme ronde entière, pas un coin arrondi : c'est la seule. | ADR 0004, 0021, 0023 |

### Traits d'Éditorial

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `puces-rondes` | Floor | test, relecture | La seule puce est le carré des [Puces](composants/puces.md), orange, ou à l'encre sur Pierre, où l'orange ne tient pas 3:1 : ni puce ronde, ni tiret, ni icône en guise de puce. Cela vaut sur le `web` comme dans un document. Le Disque d'un numéro n'est pas une puce : il ne marque qu'une liste ordonnée. | ADR 0004, 0012, 0016, 0021, 0023 |
| `filet-gauche-pastel` | Floor | test, relecture | Ni filet gauche coloré ni fond pastel pour signaler une remarque : une remarque est un [Encadré](composants/encadre.md). Dans un document, il se pose sur Pierre, et sa variante « attention » sur l'Aplat, avec son carré et son titre dans la couleur d'attention du fond sombre. Sur le `web`, il se pose sur Pierre clair, et sa variante « attention » garde le fond discret, avec un carré et un libellé dans la couleur d'état. | ADR 0016, 0021, 0023 ; hallmark 3 |
| `aplat-orange-diapo` | Floor | test, relecture | Dans un document, l'orange couvre une grande surface à trois endroits, et nulle part ailleurs : le disque de l'intercalaire, celui de la phrase-clé et celui du chiffre décisif. En petit, il marque un numéro, une bande diagonale, une étiquette, un repère, le [Billet](composants/billet.md), la barre décisive des [Barres](composants/barres.md) et la touche Entrée du [Clavier](composants/clavier.md), une seule par clavier. Jamais un fond de page, un bandeau, un aplat ni un Encadré. Sur le `web`, l'orange couvre une grande surface une seule fois par page : le Billet, sinon le chiffre décisif dans son Disque. En petit, il y marque un numéro ou une étape en Disque, une bande diagonale, un repère et la barre décisive ; jamais un fond de section, un Bandeau ni un Aplat. | ADR 0016, 0019, 0020, 0021, 0023 |
| `photo-hors-katalyx` | Floor | relecture | Une photo de personnes, de locaux ou de séances est une photo de Katalyx ou de ses clients, prise avec leur accord : jamais une photo de banque d'images, qui laisserait croire à de vraies séances, ni une image générée. Voir la [Diapositive avec photo](modeles/diapositive-avec-photo.md) et l'[Équipe](composants/equipe.md). | #95 ; règle `rien-d-invente` |
| `chiffre-decisif-unique` | Floor | relecture | Une rangée de [Chiffres clés](composants/chiffres-cles.md) a un chiffre décisif au plus, seul en orange ; aucun autre chiffre de la page n'est orange. Le numéro d'une partie, d'une section ou d'une étape n'est pas un chiffre clé. | ADR 0004, 0021 ; spec #23, récit 50 |
| `billet-hors-prix` | Floor | relecture | Le [Billet](composants/billet.md) ne porte qu'un prix que Katalyx propose, une fois par document ou par page web, quelle que soit sa Forme ; une durée ou un groupe seulement dans les données d'un Billet d'offre ; jamais un gain ni un budget estimé. | ADR 0004, 0016 |

### Vérifications de `katalyx-doc`

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `police-non-chargee` | Floor | katalyx-doc | Toute police déclarée est chargée depuis le document lui-même ; aucune n'est remplacée en silence par Chrome. | ADR 0010 (vérification 1) |
| `glyphe-absent` | Floor | katalyx-doc | Tout caractère du texte existe dans la pile Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono : aucun ne tombe dans une police système. | ADR 0010 (vérification 2) |
| `page-fixe-debordee` | Floor | katalyx-doc | Une page de taille fixe (diapositive, couverture) ne déborde pas : rien n'est coupé. Un texte coupé ou recouvert dans la page bloque aussi : hors d'un bloc de hauteur fixe (une [feuille](composants/feuilles.md), un [bandeau](composants/bandeau.md), un [panneau](composants/panneau.md)), le message cite son passage. Ce qui est à fond perdu par construction, marqué `data-k-fond-perdu` (le [Motif](composants/motif.md), l'image d'un demi-cadre), n'est pas mesuré, ni un [Disque](composants/disque.md) et sa photo, que le bord peut couper ; le marqueur n'abrite que des formes, et le texte d'un Disque se mesure toujours. | ADR 0010 (vérification 3), ADR 0019, 0021 |
| `image-cassee` | Floor | katalyx-doc | Toute image du document se charge. | ADR 0010 (vérification 4) |
| `document-non-autonome` | Floor | katalyx-doc | Le document ne fait aucune requête réseau : polices, images et scripts sont dans le fichier. | ADR 0006, 0010 (vérification 5) |
| `a-completer-restant` | Floor | katalyx-doc | Aucun marqueur `[À compléter]` ne reste dans un document livré. | ADR 0001, 0010 (vérification 6) |
| `pdf-police-etrangere` | Floor | katalyx-doc | Le PDF n'embarque que les polices du Socle (lu par `pdffonts`). | ADR 0010 (vérification 7) |
| `pdf-format` | Floor | katalyx-doc | Chaque page du PDF est en A4 ou en 960 × 540 pt. | ADR 0010 (vérification 8) |
| `logo-client-sans-accord` | Floor | katalyx-doc | Un logo des [Références](composants/references.md) porte le mois où le client a accepté de figurer (`data-accord="AAAA-MM"`), et son nom en `alt`. | ADR 0010 (vérification 9), #94 |
| `titre-diapo-long` | Floor | katalyx-doc | Dans une présentation, le titre d'une diapositive (`h1` ou `h2` d'une page fixe, hors [Phrase-clé](composants/phrase-cle.md)) a douze mots au plus : sa taille de 52 px ne doit pas pousser au débordement. Couper la diapositive, ou porter le détail dans son contenu. | ADR 0010 (vérification 13), #89 |

## Reflex

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `composant-hors-paquet` | Reflex | relecture | Un document s'assemble avec les Composants `k-` du paquet ; le CSS écrit dans un document se limite à la disposition d'un Modèle (grille, position), avec des rôles ; il ne dessine pas son propre SVG. Un besoin que nul Composant ne couvre se signale par une PR sur katalyx-design. | ADR 0016 |
| `crenage-petit-titre` | Reflex | relecture | Pas de crénage de titre sous 20 px : un libellé en police de titre (15 px) garde l'espacement de la police. | #26 ; [Typographie](../socle/fondations/typographie.md#le-crénage) |
| `diapo-dense` | Reflex | katalyx-doc | Une diapositive compte 50 mots au plus, sans son pied, ou 150 dans une présentation en densité lecture (`data-k-densite="lecture"`) : au-delà, la couper en deux ou porter le détail dans un document remis. `katalyx-doc` en avertit sans bloquer le rendu. | #97, #132, ADR 0019 |
| `diapo-monotone` | Reflex | katalyx-doc | Deux diapositives au plus du même Modèle à la suite (`data-k-modele`) : alterner les Modèles, le papier, le Pierre et l'encre. `katalyx-doc` avertit à la troisième, sans bloquer le rendu. | #97, #140 |
| `tableau-diapo` | Reflex | katalyx-doc | Un [Tableau](composants/tableau.md) au plus dans une fenêtre de trois diapositives à la suite, et jamais deux sur la même : un lexique se met en [Grille](composants/grille.md) ou en liste de définitions, une comparaison en [Comparaison](composants/comparaison.md). `katalyx-doc` en avertit sans bloquer le rendu. | ADR 0019 |
| `rangee-de-pictogrammes` | Reflex | katalyx-doc | Une diapositive porte un dessin du paquet au plus, [illustrations](../socle/fondations/illustrations.md) (`data-k-illustration`) et [claviers](composants/clavier.md) (`data-k-clavier`) comptés ensemble : trois idées se disent par des feuilles superposées ou des [Étapes](composants/etapes.md) numérotées, avec une seule illustration, jamais par une rangée de pictogrammes (porte 3 de Hallmark). `katalyx-doc` en avertit sans bloquer le rendu. | ADR 0019, 0020, 0021 |
| `motif-hors-place` | Reflex | katalyx-doc, relecture | Le [Motif](composants/motif.md), le X du symbole en pleines formes, ne paraît que sur une page qui montre : l'ouverture, l'intercalaire, la phrase-clé et la dernière page d'une présentation, et la couverture d'un A4. Jamais sur une page de contenu, ni sur une page intérieure d'un A4. `katalyx-doc` refuse le rendu ailleurs. Sur le `web`, il paraît à deux places : dans l'[Ouverture de page](modeles/ouverture-de-page.md), derrière la photo ou le bloc de droite, et dans le footer, derrière sa photo ; dans aucune autre section. Partout, un texte ne passe dessus que par un bloc opaque. | ADR 0001 (amendé), 0019, 0021, 0023 |
| `frise-disproportionnee` | Reflex | relecture | Une [Frise](composants/frise.md) dit ses durées par ses attributs, et la barre de chaque étape leur est proportionnelle : jamais des étapes de même largeur pour des durées différentes. | ADR 0004, 0016 |

## Où va quoi

La place de chaque moyen de la direction D dans un document (`écran`, `A4`, `diapo`), décidée par l'[ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md). Une page **qui montre** (ouverture, intercalaire, phrase-clé, dernière page, couverture) arrête le regard ; une page **qui se lit** porte le contenu. Chacune n'a qu'une seule idée.

| Élément | Permis | Interdit | Règle |
|---|---|---|---|
| X en pleines formes | ouverture, intercalaire, phrase-clé, dernière page, couverture A4 | page de contenu, page intérieure A4, sous un texte sans bloc opaque | `motif-hors-place` |
| Orange en grande surface | disque de l'intercalaire, de la phrase-clé, du chiffre décisif | fond de page, bandeau, aplat, Encadré | `aplat-orange-diapo` |
| Orange en petit | numéros, bande diagonale, étiquette, repères, Billet, barre décisive | statut, étape en cours, état | `orange-en-statut` |
| Pierre en fond entier | pages qui montrent, et diapositives de contenu en alternance avec le papier | pages intérieures A4, où il reste en marge et en Encadré | [Couleur](../socle/fondations/couleur.md#le-gris-pierre) |
| Ombre | un bloc qui en recouvre un autre | bloc posé seul sur le fond, texte, forme décorative | `ombre-editorial` |
| Rond | le Disque | tout coin arrondi | `rayon-editorial` |

- **Le Disque** cadre une vraie photo, sinon un chiffre, un numéro ou une illustration de la bibliothèque, qui le remplit et décide de sa couleur ([Illustrations](../socle/fondations/illustrations.md#le-disque)). Une photo n'est ni teintée ni passée en duotone, et aucun bloc ne recouvre un visage.
- **Sur Pierre**, le texte, les puces et les repères sont à l'encre, et un Statut ne se pose pas.
- **Sur Pierre et sur l'orange**, le logo est `logo-encre` ([Logo](../socle/fondations/logo.md#les-fichiers)).

## Où va quoi, sur le web

La place des mêmes moyens sur une page web, décidée par l'[ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md). Le papier reste le fond de la page ; les formes fortes y sont peu nombreuses.

| Élément | Permis | Interdit | Règle |
|---|---|---|---|
| X en pleines formes | l'[Ouverture de page](modeles/ouverture-de-page.md), derrière la photo ou le bloc de droite ; le footer, derrière sa photo | toute autre section, sous un texte sans bloc opaque | `motif-hors-place` |
| Pierre en fond entier | sous des [Feuilles](composants/feuilles.md) superposées, une section par page | l'Ouverture de page, deux sections de suite | [Couleur](../socle/fondations/couleur.md#le-gris-pierre) |
| Pierre clair | un bloc discret, une section secondaire | le fond général de la page | [Couleur](../socle/fondations/couleur.md#le-gris-pierre) |
| Orange en grand | un seul par page : le [Billet](composants/billet.md), sinon le chiffre décisif en [Disque](composants/disque.md) | fond de section, Bandeau, Aplat | `aplat-orange-diapo` |
| Orange en petit | numéros et étapes en Disque, bande diagonale, repères, barre décisive | statut, étape en cours, état | `aplat-orange-diapo`, `orange-en-statut` |
| Ombre | un bloc qui en recouvre un autre | bloc posé seul sur le fond, texte, forme décorative | `ombre-editorial` |
| Bandeau | le titre d'une section principale, jamais deux sections de suite | chaque titre de la page | [Bandeau](composants/bandeau.md) |
| Rond | le Disque | tout coin arrondi | `rayon-editorial` |
| Illustration | une par page, à côté de la section qu'elle explique | un décor, une rangée | [Illustrations](../socle/fondations/illustrations.md) |

- **L'orange reste sous 5 %** de la surface de la page (`orange-plafond`).
- **Deux Temps forts au plus** : l'Ouverture et le footer (`temps-fort-unique`).
- **Une photo générée ou de banque d'images n'entre jamais dans un Disque** (`photo-hors-katalyx`).
- **Toutes les diagonales ont la pente du X**, le rôle `pente` (classe `-skew-x-pente`).
- **Sur Pierre**, le texte, les repères et l'anneau de focus sont à l'encre, comme dans un document. L'anneau est à l'encre sur l'orange aussi, et orange ailleurs, encre comprise.
