# Forme : rapport

Un rapport rend un audit, un diagnostic ou une étude : ce que l'on a observé, ce que cela fait courir, ce que nous recommandons et dans quel ordre. Il remplace `formes/rapport.html` de l'ancien skill et son panneau latéral : le Sommaire cliquable en tient lieu.

| | |
|---|---|
| Lecteur | celui qui a commandé l'audit, et ceux qui feront les corrections |
| Registre | vouvoiement, « nous » pour Katalyx, jamais « je » (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : lu en continu à l'écran, paginé en A4 à l'impression |
| Diffusion | une Mention de diffusion sur la Couverture, toujours |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture, le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées (périmètre, date du relevé, outil), Chiffres clés (le décisif est le constat qui pèse le plus), Phrase-clé « Le rapport en une phrase ».
2. **Synthèse** : un Aplat qui se lit seul (Surtitre, titre, trois Puces au plus).
3. **Contexte et périmètre** : ce qui a été audité, comment, et ce qui est hors périmètre ; un Tableau si le périmètre a plusieurs éléments.
4. **Constats** : la Barre des statuts, puis un Tableau trié du plus grave au plus léger, en colonnes « ce que l'on observe », « le risque », « ce que nous recommandons », et un Statut. Le risque se dit en conséquences, pas en jargon. Au moins un bon point (Statut succès).
5. **Recommandations** : des Étapes dans l'ordre où les faire, un Encadré « attention » pour le piège principal.
6. **Plan d'action** : un Tableau qui, quand, effort.
7. **Annexes** (`k-section--saut` pour commencer une page, si la précédente est assez pleine) : le relevé détaillé.
8. **Pied de page**, logo et mention.

Un chiffre qui n'a pas été relevé s'écrit comme tel (« non relevé »), jamais estimé. Un fait manquant s'écrit `[À compléter]`.

## Composants employés

Motif, Disque, Couverture, Métadonnées, Mention de diffusion, Chiffres clés, Phrase-clé, Sommaire, Section, Aplat, Surtitre, Puces, Tableau, Statut, Barre des statuts, Étapes, Encadré (attention), Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le sondage des garde-fous du design system sur parkour, kstart et katalyx.fr, avant leur installation. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
