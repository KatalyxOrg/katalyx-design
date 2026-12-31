# Forme : mémo d'analyse

Un mémo d'analyse fait l'état d'une situation et recommande une décision : avant une vente, un chantier, un choix d'outil. Il remplace la feuille à part des anciens mémos et son thème sombre (ADR 0016) : il n'a plus que le clair, et les Composants `k-` du paquet.

| | |
|---|---|
| Lecteur | celui qui décide, et celui qui portera la décision |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : lu en continu à l'écran, paginé en A4 à l'impression |
| Diffusion | une Mention de diffusion sur la Couverture, toujours (Fiches dans la doc du skill `design-system`) |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture avec le Surtitre « Mémo d'analyse », le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées, Chiffres clés (un seul décisif), Phrase-clé « Le mémo en une phrase ».
2. **Ce que l'on sait** : un Tableau des faits, chacun avec son Statut, et la Barre des statuts qui le résume. Une Figure si un schéma dit mieux.
3. **Pourquoi agir maintenant** : une Grille de deux à quatre raisons.
4. **Les options** : une Comparaison, l'option recommandée en aplat, devant les autres.
5. **Ce que nous recommandons** : un Aplat (Surtitre, titre, Puces), puis ce qu'il faut lancer, avec un Bloc à copier si c'est une commande ou un message.
   Dans un mémo d'avant-vente, le prix de la mission proposée va dans un Billet, une fois (règle `billet-hors-prix`).
6. **Risques et suite** : un Encadré « attention » pour le risque principal, un Tableau à Statuts s'il y en a plusieurs (« Élevé », « Modéré », « Faible »), des Puces pour la suite.
7. **Pied de page**, logo et mention.

Les titres de section donnent leur conclusion quand l'ordre le permet. Un fait manquant s'écrit `[À compléter]` : la commande refuse alors de livrer.

## Composants employés

Motif, Disque, Couverture, Métadonnées, Mention de diffusion, Chiffres clés, Phrase-clé, Sommaire, Section, Tableau, Statut, Barre des statuts, Figure, Grille, Comparaison, Puces, Aplat, Surtitre, Bloc à copier, Encadré (simple, attention, repliable), Pied de page.

## Interactivité

L'exemple montre l'interactivité permise et son rendu A4 dégradé : à l'écran, le Bloc à copier reçoit un bouton « Copier » et l'Encadré repliable se replie ; dans le PDF, le bouton disparaît et l'Encadré s'imprime déplié.

## Exemple

[`exemple.html`](exemple.html) : le constat qui a mené à une seule chaîne de documents pour Katalyx. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
