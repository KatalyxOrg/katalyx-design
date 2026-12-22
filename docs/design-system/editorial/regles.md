# Règles d'Éditorial

Les règles propres à la Déclinaison Éditorial : katalyx.fr et les documents rendus par `katalyx-doc` (mémos d'analyse, propositions, programmes de formation, présentations…). Elles s'ajoutent à celles du [Socle](../socle/regles.md), qui en donne la forme, les niveaux et les vérificateurs ; un identifiant est unique dans les trois `regles.md`.

Les treize vérifications de `katalyx-doc` (ADR 0010 et ses amendements) sont des règles Floor, sans option pour les contourner. Celles qui valent aussi pour le web sont dans le Socle : `police-hors-design-system` (vérification 1), `alt-manquant` (9), `lang-manquante` (10), `typographie-francaise` et `point-median` (11), `mots-creux` (12). Les autres sont ici.

## Floor

### Élévation et rayon

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-editorial` | Floor | test, relecture | Aucune ombre dans Éditorial, ni portée ni intérieure : la hiérarchie passe par l'Aplat, le filet et le blanc. Voir [Élévation](../socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0004 |
| `rayon-editorial` | Floor | test, relecture | Aucun coin arrondi dans Éditorial : le rôle `rayon` vaut 0, pour un Aplat, une image, un Billet comme pour un bouton. Un aplat arrondi se lit comme une carte. | ADR 0004 |

### Traits d'Éditorial

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `puces-rondes` | Floor | test, relecture | La seule puce est le carré orange des [Puces](composants/puces.md) : ni puce ronde, ni tiret, ni icône en guise de puce. | ADR 0004, 0012, 0016 |
| `filet-gauche-pastel` | Floor | test, relecture | Ni filet gauche coloré ni fond pastel pour signaler une remarque : une remarque est un [Encadré](composants/encadre.md), sur le fond discret ; sa variante « attention » porte un carré et un libellé dans la couleur d'état. | ADR 0016 ; hallmark 3 |
| `aplat-orange-diapo` | Floor | test, relecture | Aucune diapositive, aucun bandeau ni aucun bloc en aplat orange : l'orange n'est un fond que pour le chiffre décisif, le [Billet](composants/billet.md) et la barre décisive des [Barres](composants/barres.md), et un carré pour les repères. Le disque orange du [Motif](composants/motif.md) est un repère, pas un fond : un seul, d'environ 70 pt, posé sur les diagonales du motif. La touche Entrée du [Clavier](composants/clavier.md) est orange : une seule touche par clavier, dans ce Composant seulement, sous les 5 % d'`orange-plafond`. | ADR 0016, ADR 0019, ADR 0020 |
| `photo-hors-katalyx` | Floor | relecture | Une photo de personnes, de locaux ou de séances est une photo de Katalyx ou de ses clients, prise avec leur accord : jamais une photo de banque d'images, qui laisserait croire à de vraies séances, ni une image générée. Voir la [Diapositive avec photo](modeles/diapositive-avec-photo.md) et l'[Équipe](composants/equipe.md). | #95 ; règle `rien-d-invente` |
| `chiffre-decisif-unique` | Floor | relecture | Une rangée de [Chiffres clés](composants/chiffres-cles.md) a un chiffre décisif au plus, seul en orange ; aucun autre chiffre de la page n'est orange. | ADR 0004 ; spec #23, récit 50 |
| `billet-hors-prix` | Floor | relecture | Le [Billet](composants/billet.md) ne porte qu'un prix que Katalyx propose, une fois par document ou par page web, quelle que soit sa Forme ; une durée ou un groupe seulement dans les données d'un Billet d'offre ; jamais un gain ni un budget estimé. | ADR 0004, 0016 |

### Vérifications de `katalyx-doc`

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `police-non-chargee` | Floor | katalyx-doc | Toute police déclarée est chargée depuis le document lui-même ; aucune n'est remplacée en silence par Chrome. | ADR 0010 (vérification 1) |
| `glyphe-absent` | Floor | katalyx-doc | Tout caractère du texte existe dans la pile Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono : aucun ne tombe dans une police système. | ADR 0010 (vérification 2) |
| `page-fixe-debordee` | Floor | katalyx-doc | Une page de taille fixe (diapositive, couverture) ne déborde pas : rien n'est coupé. Ce qui est à fond perdu par construction, marqué `data-k-fond-perdu` (le [Motif](composants/motif.md), l'image d'un demi-cadre), n'est pas mesuré, ni rien de ce qu'il contient ; le marqueur n'abrite que des formes, et un texte posé dessous bloque. Un texte qui déborde ailleurs dans la page bloque toujours. | ADR 0010 (vérification 3), ADR 0019 |
| `image-cassee` | Floor | katalyx-doc | Toute image du document se charge. | ADR 0010 (vérification 4) |
| `document-non-autonome` | Floor | katalyx-doc | Le document ne fait aucune requête réseau : polices, images et scripts sont dans le fichier. | ADR 0006, 0010 (vérification 5) |
| `a-completer-restant` | Floor | katalyx-doc | Aucun marqueur `[À compléter]` ne reste dans un document livré. | ADR 0001, 0010 (vérification 6) |
| `pdf-police-etrangere` | Floor | katalyx-doc | Le PDF n'embarque que les polices du Socle (lu par `pdffonts`). | ADR 0010 (vérification 7) |
| `pdf-format` | Floor | katalyx-doc | Chaque page du PDF est en A4 ou en 960 × 540 pt. | ADR 0010 (vérification 8) |
| `logo-client-sans-accord` | Floor | katalyx-doc | Un logo des [Références](composants/references.md) porte le mois où le client a accepté de figurer (`data-accord="AAAA-MM"`), et son nom en `alt`. | ADR 0010 (vérification 9), #94 |
| `titre-diapo-long` | Floor | katalyx-doc | Dans une présentation, le titre d'une diapositive (`h1` ou `h2` d'une page fixe, hors [Phrase-clé](composants/phrase-cle.md)) a douze mots au plus : sa taille de 44 px ne doit pas pousser au débordement. Couper la diapositive, ou porter le détail dans son contenu. | ADR 0010 (vérification 13), #89 |

## Reflex

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `composant-hors-paquet` | Reflex | relecture | Un document s'assemble avec les Composants `k-` du paquet ; le CSS écrit dans un document se limite à la disposition d'un Modèle (grille, position), avec des rôles ; il ne dessine pas son propre SVG. Un besoin que nul Composant ne couvre se signale par une PR sur katalyx-design. | ADR 0016 |
| `crenage-petit-titre` | Reflex | relecture | Pas de crénage de titre sous 20 px : le titre de niveau 3 d'une page A4 (15 px) garde l'espacement de la police. | #26 ; [Typographie](../socle/fondations/typographie.md#le-crénage) |
| `diapo-dense` | Reflex | katalyx-doc | Une diapositive compte 50 mots au plus, sans son pied, ou 150 dans une présentation en densité lecture (`data-k-densite="lecture"`) : au-delà, la couper en deux ou porter le détail dans un document remis. `katalyx-doc` en avertit sans bloquer le rendu. | #97, #132, ADR 0019 |
| `diapo-monotone` | Reflex | katalyx-doc | Trois diapositives au plus du même Modèle à la suite (`data-k-modele`) : alterner le clair et le sombre, le texte et la phrase seule. `katalyx-doc` en avertit sans bloquer le rendu. | #97 |
| `tableau-diapo` | Reflex | katalyx-doc | Un [Tableau](composants/tableau.md) au plus dans une fenêtre de trois diapositives à la suite, et jamais deux sur la même : un lexique se met en [Grille](composants/grille.md) ou en liste de définitions, une comparaison en [Comparaison](composants/comparaison.md). `katalyx-doc` en avertit sans bloquer le rendu. | ADR 0019 |
| `rangee-de-pictogrammes` | Reflex | katalyx-doc | Une diapositive porte un dessin du paquet au plus, [illustrations](fondations/illustrations.md) (`data-k-illustration`) et [claviers](composants/clavier.md) (`data-k-clavier`) comptés ensemble : trois idées se disent par une seule illustration et des [Étapes](composants/etapes.md) numérotées, jamais par une rangée de pictogrammes (porte 3 de Hallmark). `katalyx-doc` en avertit sans bloquer le rendu. | ADR 0019, ADR 0020 |
| `motif-hors-place` | Reflex | relecture | Le [Motif](composants/motif.md) ne paraît que dans une présentation, sur l'ouverture, l'intercalaire, la phrase-clé et la dernière page ; il occupe la moitié droite ou un coin, à l'opposé de la colonne de texte, et ne passe jamais derrière un texte. | ADR 0001 (amendé), ADR 0019 |
| `frise-disproportionnee` | Reflex | relecture | Une [Frise](composants/frise.md) dit ses durées par ses attributs, et la barre de chaque étape leur est proportionnelle : jamais des étapes de même largeur pour des durées différentes. | ADR 0004, 0016 |
