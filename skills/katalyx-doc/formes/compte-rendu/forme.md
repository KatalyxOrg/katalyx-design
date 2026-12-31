# Forme : compte-rendu

Un compte-rendu restitue une séance ou un lot de travail : ce qui a été fait, ce qui a été décidé, ce qui reste à trancher, et qui fait quoi ensuite. Il remplace `formes/compte-rendu.html` de l'ancien skill.

| | |
|---|---|
| Lecteur | ceux qui étaient là, et ceux qui doivent agir sans y avoir été |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : lu en continu à l'écran, paginé en A4 à l'impression |
| Diffusion | une Mention de diffusion sur la Couverture, toujours |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture (le titre dit le résultat), le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées (séance, date, présents ou arbitres), Chiffres clés, Phrase-clé « Le compte-rendu en une phrase ».
2. **En bref** : quatre Puces au plus, ce qu'il faut retenir.
3. **Ce qui a été fait** : des Étapes.
4. **Décisions** : un Tableau, chaque ligne avec son Statut : « Décidé » (succès), « À trancher » (attention), « Écarté » (neutre). Une décision et une question ouverte ne se mélangent jamais.
5. **Actions** : un Tableau quoi, qui, quand ; chaque action a un responsable.
6. **Temps passé**, si la mission a un budget de temps : un Tableau du temps consommé sur le budget. Sans budget, la section disparaît.
7. **La suite** : la prochaine étape, et les remarques gardées pour plus tard, en Puces.
8. **Pied de page**, logo et mention.

## Composants employés

Motif, Disque, Couverture, Métadonnées, Mention de diffusion, Chiffres clés, Phrase-clé, Sommaire, Section, Puces, Étapes, Tableau, Statut, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : l'arbitrage des valeurs du Socle du design system par un conseil de trois modèles d'IA (ticket 26). Sans budget de temps, il n'a pas de section « Temps passé ». Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
