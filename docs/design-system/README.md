# Le design system Katalyx

Le design system, ce sont les Fondations, les Composants, les Modèles et les règles qui font qu'un document, une page ou un écran se reconnaît comme Katalyx. Il est fait d'un **Socle** et de deux **Déclinaisons**, Éditorial et Produit. Son vocabulaire est celui du [glossaire](https://github.com/KatalyxOrg/katalyx-design/blob/main/GLOSSARY.md) ; ses décisions sont dans les [ADR](https://github.com/KatalyxOrg/katalyx-design/tree/main/docs/adr), qui font foi en cas de doute.

Le même texte sert à la personne qui le lit et à l'Agent qui le charge. Le skill `design-system` en embarque une copie générée, à la version du paquet `@katalyx/design` de son Support : un Support lit toujours la doc qui correspond à ses jetons (ADR 0006).

## Comment la lire

La doc se range **par Déclinaison d'abord** (ADR 0003). Un Agent ne charge que le Socle et la Déclinaison de son Support.

| Dossier | Ce qu'il contient | Qui le charge |
|---|---|---|
| [`socle/`](socle/regles.md) | les règles communes, les Fiches des Fondations (valeurs brutes), le gabarit de Fiche de Fondation | tout Support |
| [`editorial/`](editorial/regles.md) | les règles d'Éditorial, ses gabarits, puis son inventaire, ses Fiches de Composant et de Modèle | katalyx.fr, les documents de `katalyx-doc` |
| [`produit/`](produit/regles.md) | les règles de Produit, ses gabarits, puis son inventaire, ses Fiches de Composant et de Modèle | les SaaS, les apps Flutter |

Dans chaque dossier : `regles.md` (Floor en tête), `_gabarits/` (les patrons de Fiche), `fondations/`, et pour une Déclinaison `inventaire.md`, `composants/` et `modeles/`.

- **Le Socle n'a aucun Composant.** Un élément présent dans les deux Déclinaisons a une Fiche dans chacune.
- **Toute valeur brute vit dans le Socle** (ADR 0002) : une Déclinaison choisit parmi elles et leur donne un rôle.
- **La frontière se lit dans le chemin** : le Socle ne lie aucune Déclinaison, et une Déclinaison ne lie pas l'autre.

### Les Fondations du Socle

| Fiche | Ce qu'elle fixe |
|---|---|
| [Couleur](socle/fondations/couleur.md) | la rampe des neutres, l'orange, le gris Pierre, les états, les paires de contraste |
| [Typographie](socle/fondations/typographie.md) | le couple typographique, l'échelle des tailles, interlignes, graisses, crénage |
| [Espacement](socle/fondations/espacement.md) | l'échelle d'espacement, la marge de page, les hauteurs de contrôle |
| [Rayon](socle/fondations/rayon.md) | l'échelle des rayons, 0 pour Éditorial et 4 px pour Produit |
| [Élévation](socle/fondations/elevation.md) | l'aplat, le trait, la surface relevée, l'ombre de ce qui flotte et de ce qui recouvre |
| [Mouvement](socle/fondations/mouvement.md) | trois durées, deux courbes, le mouvement réduit |
| [Logo](socle/fondations/logo.md) | les fichiers, leurs fonds, la taille minimale, la zone de protection |
| [Icônes](socle/fondations/icones.md) | Lucide, son trait, ses trois tailles |
| [Rédaction](socle/fondations/redaction.md) | le ton, le Registre, la typographie française, les mots interdits |
| [E-mails](socle/fondations/e-mails.md) | le gabarit transactionnel unique |
| [Accessibilité](socle/fondations/accessibilite.md) | WCAG 2.2 AA en Floor, le focus, les cibles, le lecteur d'écran |

### Les Fondations d'Éditorial

| Fiche | Ce qu'elle fixe |
|---|---|
| [Illustrations](editorial/fondations/illustrations.md) | la bibliothèque fermée d'illustrations des présentations, sa grammaire et ses règles |

### Les Composants d'Éditorial

L'[inventaire d'Éditorial](editorial/inventaire.md) liste 23 Composants, 3 Modèles et 7 Formes en P1 ; chaque Composant et chaque Modèle P1 a sa Fiche dans `editorial/composants/` et `editorial/modeles/`. Le code partagé est celui de la plateforme `doc` : la feuille et le JavaScript des Composants `k-`, livrés par le paquet (`packages/design/doc/`) et injectés par `katalyx-doc` dans chaque document. Un Composant Éditorial se vérifie par les documents d'exemple des Formes, rendus en CI (`skills/katalyx-doc/formes/<forme>/exemple.html`).

## Statuts

Chaque Fiche de Fondation, de Composant et de Modèle porte un champ `statut` :

| Statut | Ce qu'il veut dire |
|---|---|
| **Brouillon** | Fiche proposée : des rubriques manquent, ou des valeurs restent à trancher. |
| **Spécifiée** | La Fiche est complète sur le papier : toutes ses rubriques remplies, chaque valeur arrêtée dans la source et écrite entre balises, les paires de contraste calculées, au moins deux paires À faire / À éviter. C'est le statut d'une Fiche P1 **avant que son code commence**. |
| **Prête** | En plus, la preuve est faite. Pour un Composant de Produit : sa Planche, en clair et en sombre, dans tous ses états, avec ses captures comparées, et, s'il est interactif, son passage au lecteur d'écran. Pour un Composant Éditorial : son emploi dans le document d'exemple d'une Forme, rendu et vérifié par `katalyx-doc` en CI. Pour un Modèle : son exemple assemblé, capturé (Produit) ou rendu en CI (Éditorial). Pour une Fondation : ses jetons émis par la chaîne et employés par les Pilotes. Toutes les Fiches P1 sont Prêtes au tag `v1.0.0`. |
| **Dépréciée** | La Fiche nomme son remplaçant ; tout nouvel emploi est refusé. |

Toutes les Fiches P1 sont Prêtes depuis décembre 2026 : les Composants interactifs de Produit l'ont été les derniers, à leur passage au lecteur d'écran avec Orca ([#33](https://github.com/KatalyxOrg/katalyx-design/issues/33)). Une Fiche de Composant interactif dont le comportement change repasse ce passage (`pnpm parcours`).

## La forme d'une Fiche

Chaque Fiche part d'un gabarit, qui fixe ses rubriques et leur ordre : [Fondation](socle/_gabarits/fiche-fondation.md) ; Composant et Modèle d'[Éditorial](editorial/_gabarits/fiche-composant.md) ([Modèle](editorial/_gabarits/fiche-modele.md)) ; Composant et Modèle de [Produit](produit/_gabarits/fiche-composant.md) ([Modèle](produit/_gabarits/fiche-modele.md)). Éditorial décrit en plus l'**Impression** de chaque Composant (ses règles de saut de page) et son **Balisage** (`k-` en BEM) ; Produit, son **Contrat d'API**.

- **Une règle tient sur une ligne** et porte son niveau et ses vérificateurs, plus l'identifiant de `regles.md` quand un automate la juge : `- **À éviter** · Floor · lint \`bouton-icone-sans-nom\` : énoncé.`
- **Les valeurs** sont entre balises (`<!-- jetons:debut <famille> -->`). `pnpm design:tokens` réécrit leurs colonnes depuis la source DTCG (`tokens/`), et calcule les ratios des tableaux de paires de contraste.

## Provenance des valeurs

Les valeurs que les ADR ne fixent pas (espacements, tailles, interlignes, graisses, crénages, ombre, durées) sont **relevées dans les deux prototypes de direction**, où elles sont écrites en dur, puis proposées dans les Fiches, qui restent en Brouillon jusqu'à leur arbitrage. Chaque valeur dit d'où elle vient :

- **`ED:l.N`** : la ligne N du prototype Éditorial, dont l'en-tête et la feuille de style sont gardés à leurs numéros de ligne dans [`docs/research/prototypes/direction-editorial.html`](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/research/prototypes/direction-editorial.html) (direction « Aplats », ADR 0004). Ce prototype est en millimètres et en points ; les Fiches convertissent en px (1 mm = 3,78 px, 1 pt = 1,333 px).
- **`PR:l.N`** : la ligne N du prototype Produit, gardé de même dans [`docs/research/prototypes/direction-produit.html`](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/research/prototypes/direction-produit.html) (direction « Registre », ADR 0005), en px.
- **« aucun relevé »** : une valeur proposée sans source dans les prototypes (l'ombre, les durées), avec la référence qui l'inspire.

Les branches des prototypes ont été supprimées avant le passage du dépôt en public ; seule leur feuille de style est gardée, et les Fiches gardent les valeurs relevées elles-mêmes, pas seulement leur ligne. Tant qu'une Fiche propose des valeurs, elle a une section « À trancher » : des questions numérotées (`ESP-1`, `TYP-1`…), chacune avec la valeur proposée et l'autre option ; et dans ses tableaux, une colonne « Autre option ». Une fois arbitrée, la section devient « Tranché », qui garde chaque question et sa décision, et la colonne devient « Écartée ». Les Fondations du Socle ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26).

## Les tests de cohérence

La doc est tenue par des tests (`coherence/`, lancés par `pnpm verifier`), qui la lisent comme du texte :

- **règles** : identifiants uniques dans les trois `regles.md`, en français ASCII ; niveaux et vérificateurs connus ; Floor en tête ; Finish jamais vérifié par un automate ;
- **Fiches et gabarits** : les rubriques de leur sorte et de leur Déclinaison, dans l'ordre ; un statut connu ; une Fiche Spécifiée ou Prête a tout rempli ;
- **règles des Fiches** : une ligne, un niveau, l'identifiant cité au même niveau ;
- **frontière** : le rangement, les valeurs brutes au Socle seulement, pas de sombre dans Éditorial, les liens qui ne franchissent pas la frontière ;
- **inventaires** : chaque Fiche suit sa ligne d'inventaire, chaque P1 a sa Fiche ;
- **Composants Éditoriaux** : chaque Composant P1 a sa feuille dans le paquet, et le paquet rien d'autre ; une feuille ne nomme que ses classes et tient les règles d'Éditorial (ni ombre, ni rayon, ni puce ronde, ni filet gauche coloré, ni aplat orange hors du chiffre décisif et du Billet) ; le Balisage d'une Fiche n'emploie que des classes du paquet ; chaque Composant et chaque Modèle P1 figure dans un exemple de Forme ;
- **valeurs** : tout tableau de jetons est entre balises, et la chaîne le régénère à l'identique (test de dérive) ;
- **liens** : tout lien relatif mène à un fichier et à une ancre, sans sortir de la doc, pour rester vrai dans la copie du skill ;
- **skill** : sa version est celle du paquet, son Floor est la copie exacte des trois sections Floor ;
- **mots creux** : les copies de la liste fermée suivent la Fiche Rédaction ;
- **parité** : chaque règle vérifiée par `lint` a son plugin GritQL, et chaque plugin sa règle.
