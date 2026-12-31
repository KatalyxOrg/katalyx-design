# Forme : guide d'équipe

Un guide d'équipe fait installer ou régler un outil par un membre de l'équipe, de son côté, et dit ce qu'il nous renvoie à la fin. Il remplace `formes/guide-equipe.html` de l'ancien skill. L'ancien guide tutoyait ; la règle `registre` réserve le tutoiement à l'atelier et à la préparation : le guide d'équipe vouvoie.

| | |
|---|---|
| Lecteur | un membre de l'équipe ou un associé, qui fait la manipulation seul |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : lu à l'écran pendant la manipulation |
| Diffusion | « Interne », sur la Couverture |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture (le titre dit le résultat, le chapo le nombre d'étapes et ce qui sera renvoyé), le **Sommaire** cliquable et la Mention de diffusion.
1. **Ce que l'outil attend** : un Tableau « ce qui est attendu, pourquoi », puis un Encadré « attention » pour le réglage qui casse tout.
2. **Une section par étape** : le titre dit l'action ; un Surtitre « Étape N, durée » ; les commandes en Blocs à copier, les valeurs exactes dans un Tableau (champ, valeur, pourquoi), les cas facultatifs dans un Encadré repliable.
3. **Ce que vous nous renvoyez** : un Tableau quoi, où le trouver, comment (jamais un secret en clair : un canal sûr pour chacun), puis un message type en Bloc à copier, variante texte.
4. **Pied de page**, logo et mention interne.

Les valeurs (commandes, chemins, noms de champs) viennent du code ou de la doc de l'outil, jamais de la mémoire.

## Composants employés

Motif, Disque, Couverture, Mention de diffusion, Sommaire, Section, Surtitre, Tableau, Encadré (attention, repliable), Bloc à copier (code et texte), Pied de page.

## Interactivité

À l'écran, les Blocs à copier ont leur bouton « Copier » et les Encadrés repliables se replient ; dans le PDF, les boutons disparaissent et les Encadrés s'impriment dépliés.

## Exemple

[`exemple.html`](exemple.html) : l'installation des garde-fous du design system dans un Support, d'après le README du paquet. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
