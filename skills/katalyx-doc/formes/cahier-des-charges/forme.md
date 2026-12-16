# Forme : cahier des charges

Un cahier des charges dit ce qu'un logiciel à construire doit faire, et à quoi on reconnaîtra qu'il le fait : Katalyx l'écrit avec le porteur d'un projet, à partir de ses réponses, puis le lui remet pour qu'il le valide ou le confie à qui le construira. C'est un document de référence : on le consulte exigence par exigence plus qu'on ne le lit d'un trait. Il remplace la mise en page des cahiers des charges que produit kstart, héritée de l'ancienne charte.

Le mémoire technique est l'inverse : la réponse à un cahier des charges écrit par un autre (voir `memoire-technique`).

| | |
|---|---|
| Lecteur | le porteur du projet, qui valide le besoin ; puis l'équipe qui le construira et le recettera |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : remis en PDF, paginé en A4 |
| Prix | **aucun** : le prix d'une réalisation va dans une `proposition` |
| Diffusion | une Mention de diffusion sur la Couverture, toujours |

## Ordre des sections

L'ordre suit le chemin d'un lecteur qui valide le besoin, puis celui d'un développeur qui le construit. Renommer, fusionner ou retirer une section sans objet ; garder les exigences dans leurs tableaux et les annexes à la fin. Par défaut :

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : Couverture avec son Surtitre « Cahier des charges technique et fonctionnel », Métadonnées (version, date de rédaction, porteur de projet, nature, statut), Phrase-clé « Le projet en une phrase ». Des Chiffres clés seulement si le porteur les a donnés (nombre d'utilisateurs, de sites) ; jamais un prix.
1. **Sommaire** sur deux niveaux : chaque Section, et les intertitres numérotés des Sections d'exigences (`k-sommaire__sous-liste`).
2. **Contexte et objectifs** : le porteur, ce qui ne va pas aujourd'hui, et ce que le projet doit changer ; une Citation d'entretien quand les mots du porteur disent le besoin mieux que les nôtres.
3. **Périmètre** : ce qui est dans le projet et ce qui n'y est pas, en deux listes de Puces.
4. **Utilisateurs** : un Tableau des rôles, ce que chacun fait et combien ils sont.
5. **Exigences fonctionnelles** : un intertitre numéroté (`h3`, « 4.1 Réservation ») par domaine, chacun avec son Tableau d'exigences.
6. **Exigences non fonctionnelles** : sécurité et données, performance, accessibilité, chacune en Tableau d'exigences ; la Citation du texte qui impose une exigence (une loi, une norme).
7. **Contraintes techniques et intégrations** : l'existant à reprendre, les outils à relier.
8. **Planning et livrables** : une Frise par lots.
9. **Recette** : comment les exigences seront vérifiées, dans un Encadré quand une condition bloque.
10. **Annexes** (`k-section--saut`, sur une page neuve) : glossaire, formats d'échange en Bloc à copier, matrice de traçabilité, extraits d'entretiens en Citations. Chaque annexe est un intertitre numéroté (« A.1 »), cité au second niveau du Sommaire.
11. **Pied de page** : le logo et les mentions légales de Katalyx (raison sociale, capital, adresse, RCS, SIRET, TVA).

## Le Tableau d'exigences

Chaque exigence est une ligne d'un Tableau, à quatre colonnes, dans cet ordre :

| Colonne | Contenu |
|---|---|
| Identifiant | un `<th scope="row">`, unique dans le document, préfixé par son domaine (« RES-03 ») ; il ne change plus une fois le cahier remis |
| Intitulé | ce que le logiciel doit permettre, en une phrase, sujet compris (« Le membre annule sa réservation ») |
| Priorité | « Indispensable », « Souhaitable » ou « Facultative », en texte : la priorité n'est pas un Statut, et ne prend pas de couleur |
| Critères d'acceptation | de une à trois Puces, chacune vérifiable à la recette, sans adverbe flou (« en moins de 2 secondes », jamais « rapidement ») |

Le Tableau se coupe entre deux lignes et répète son en-tête en haut de chaque page ; une ligne ne se coupe jamais : garder des critères courts, et découper une exigence trop longue en deux. Une légende (`k-tableau__legende`) nomme le domaine.

## Composants employés

Couverture, Surtitre, Métadonnées, Mention de diffusion, Phrase-clé, Sommaire (deux niveaux), Section, Puces, Tableau, Citation, Frise, Encadré, Bloc à copier, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le cahier des charges d'un projet fictif, la réservation des salles d'un réseau de tiers-lieux. Aucun client réel, aucun prix. Rendu en CI par `pnpm exemples`.
