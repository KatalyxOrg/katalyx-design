# Forme : cahier des charges

Un cahier des charges dit ce qu'un logiciel à construire doit faire, et à quoi on reconnaîtra qu'il le fait : Katalyx l'écrit avec le porteur d'un projet, à partir de ses réponses, puis le lui remet pour qu'il le valide ou le confie à qui le construira. C'est un document de référence : on le consulte exigence par exigence plus qu'on ne le lit d'un trait. Il remplace la mise en page des cahiers des charges que produit kstart, héritée de l'ancienne charte.

Le mémoire technique est l'inverse : la réponse à un cahier des charges écrit par un autre (voir `memoire-technique`).

| | |
|---|---|
| Lecteur | le porteur du projet, qui valide le besoin ; puis l'équipe qui le construira et le recettera |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : remis en PDF, paginé en A4 |
| Prix | **aucun** : le prix d'une réalisation va dans une `proposition` |
| Diffusion | une Mention de diffusion sur la Couverture, toujours, même dans un cahier généré |

## Ordre des sections

L'ordre suit le chemin d'un lecteur qui valide le besoin, puis celui d'un développeur qui le construit. Renommer, fusionner ou retirer une section sans objet ; garder les exigences dans leurs tableaux et les annexes à la fin. Par défaut :

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture avec son Surtitre « Cahier des charges technique et fonctionnel », le **Sommaire** et la Mention de diffusion, qui ne manque jamais. Le Sommaire a deux niveaux : chaque Section, et les intertitres numérotés des Sections d'exigences (`k-sommaire__sous-liste`). S'il ne tient pas sur la page, n'y garder que les Sections.
1. **En tête, page 2** : Métadonnées (version, date de rédaction, porteur de projet, nature, statut), Phrase-clé « Le projet en une phrase », si le porteur a dit ce qui la fonde : sinon, pas de Phrase-clé, plutôt qu'une phrase inventée (règle `rien-d-invente`). Des Chiffres clés seulement si le porteur les a donnés (nombre d'utilisateurs, de sites) ; jamais un prix.
2. **Contexte et objectifs** : le porteur, ce qui ne va pas aujourd'hui, et ce que le projet doit changer ; une Citation d'entretien quand les mots du porteur disent le besoin mieux que les nôtres.
3. **Périmètre** : ce qui est dans le projet et ce qui n'y est pas, en deux listes de Puces.
4. **Utilisateurs** : un Tableau des rôles, ce que chacun fait et combien ils sont.
5. **Exigences fonctionnelles** : un intertitre numéroté (`h3`, « 4.1 Réservation ») par domaine, chacun avec son Tableau d'exigences.
6. **Exigences non fonctionnelles** : sécurité et données, performance, accessibilité, chacune en Tableau d'exigences ; la Citation du texte qui impose une exigence (une loi, une norme).
7. **Contraintes techniques et intégrations** : l'existant à reprendre, les outils à relier.
8. **Planning et livrables** : une Frise par lots.
9. **Recette** : comment les exigences seront vérifiées, dans un Encadré quand une condition bloque.
10. **Annexes** (`k-section--saut` pour une page neuve, si la précédente est assez pleine) : glossaire, formats d'échange en Bloc à copier, matrice de traçabilité, extraits d'entretiens en Citations. Chaque annexe est un intertitre numéroté (« A.1 »), cité au second niveau du Sommaire.
11. **Pied de page** : le logo et les mentions légales de Katalyx (raison sociale, capital, adresse, RCS, SIRET, TVA).

### Un cahier généré

Un cahier que kstart produit, puis que l'on retouche à la main, suit sa propre trame. Son socle (résumé exécutif, contexte et objectifs, périmètre, points de vigilance, hypothèses, risques, questions ouvertes) peut précéder les sections d'exigences, et la trame du porteur peut fixer ces sections, leurs noms et leur ordre : la suivre plutôt que l'ordre ci-dessus. Le résumé exécutif est une Section courte, en prose ; les points de vigilance et les risques, des Puces, ou un Encadré « attention » pour celui qui bloque ; les hypothèses et les questions ouvertes, des Puces, chacune adressée au porteur. Restent fixes : la Première page, le Sommaire, les exigences dans leurs Tableaux, les annexes à la fin et le Pied de page.

## Le Tableau d'exigences

Deux dispositions, toutes deux en Tableau, qui peuvent coexister dans un même cahier (une par section d'exigences, jamais deux dans un même tableau) :

- **En colonnes** : les critères dans une quatrième colonne. À prendre quand chaque exigence tient en une phrase et de une à trois Puces courtes : le tableau se lit d'un coup d'œil, et se compare ligne à ligne.
- **Critères sous la ligne** : la ligne porte identifiant, intitulé et priorité ; une ligne de détail la suit, avec les critères et les précisions. À prendre quand une exigence porte plus que ses critères (une description, ce qui reste à préciser, des cas limites), quand ses critères sont plus de trois ou longs, et pour un cahier généré, dont chaque exigence se présente ainsi.

Les priorités sont quatre, toujours en texte, sans couleur ni Statut : la priorité n'est pas un Statut.

| Priorité | Ce qu'elle engage |
|---|---|
| Indispensable | non tenue, elle bloque la recette |
| Souhaitable | peut être reportée à un lot suivant, d'un commun accord |
| Facultative | se fait s'il reste du temps, sans engagement |
| Exclue de cette version | ne sera pas construite dans cette version : elle fait partie du cadrage, puisqu'elle dit ce qui ne sera pas fait. Ses critères disent pourquoi, ou renvoient au Périmètre |

### En colonnes

Chaque exigence est une ligne d'un Tableau, à quatre colonnes, dans cet ordre :

| Colonne | Contenu |
|---|---|
| Identifiant | un `<th scope="row">`, unique dans le document, préfixé par son domaine (« RES-03 ») ; il ne change plus une fois le cahier remis |
| Intitulé | ce que le logiciel doit permettre, en une phrase, sujet compris (« Le membre annule sa réservation ») |
| Priorité | l'une des quatre, en texte |
| Critères d'acceptation | de une à trois Puces, chacune vérifiable à la recette, sans adverbe flou (« en moins de 2 secondes », jamais « rapidement ») |

Le Tableau se coupe entre deux lignes et répète son en-tête en haut de chaque page ; une ligne ne se coupe jamais : garder des critères courts, et découper une exigence trop longue en deux, ou passer aux critères sous la ligne. Une légende (`k-tableau__legende`) nomme le domaine.

### Critères sous la ligne

Le Tableau par groupes de la Fiche Tableau : trois colonnes (Identifiant, Intitulé, Priorité), et un `<tbody>` par exigence, qui en contient deux lignes :

1. la ligne de l'exigence : l'identifiant en `<th scope="row">` avec un `id`, l'intitulé, la priorité ;
2. sa ligne de détail : une cellule `k-tableau__detail`, `colspan="2"`, sous l'intitulé et la priorité ; l'identifiant (`<th scope="row" rowspan="2">`) couvre les deux lignes. Elle porte, dans cet ordre et selon ce que l'exigence a : sa description en paragraphes ; « Critères d'acceptation » en paragraphe gras, puis les critères en Puces ; « À préciser » de même, puis ce qui manque pour la construire.

Une exigence et ses critères ne sont jamais séparés : le groupe ne se coupe pas, il commence la page suivante, sous l'en-tête répété. Une exigence plus haute qu'une page se coupe dans son détail, jamais entre sa ligne et le début de ses critères. Une légende nomme le domaine, comme dans l'autre disposition.

## Composants employés

Motif, Disque, Couverture, Surtitre, Métadonnées, Mention de diffusion, Phrase-clé (si le porteur l'a fondée), Sommaire (deux niveaux), Section, Puces, Tableau (en colonnes et par groupes), Citation, Frise, Encadré, Bloc à copier, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le cahier des charges d'un projet fictif, la réservation des salles d'un réseau de tiers-lieux. Aucun client réel, aucun prix. Les exigences fonctionnelles y sont en colonnes, les exigences non fonctionnelles en critères sous la ligne ; le paiement en ligne y est une exigence « Exclue de cette version ». Rendu en CI par `pnpm exemples`.
