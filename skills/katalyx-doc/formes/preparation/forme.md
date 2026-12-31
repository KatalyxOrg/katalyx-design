# Forme : préparation

Une préparation est le plan d'un bloc de travail mené seul, pas à pas : chaque étape a son objectif, ce qu'il faut lancer ou coller, et le critère « c'est fini quand ». Document interne, elle tutoie. Elle remplace `formes/preparation.html` de l'ancien skill ; son panneau « progression » devient le Sommaire des étapes.

| | |
|---|---|
| Lecteur | celui qui fait le travail, seul |
| Registre | tutoiement : document interne (règle `registre`, récit 48) |
| Format | `data-k-format="a4"` (le défaut) : lu à l'écran pendant le travail, imprimable en A4 |
| Diffusion | « Document interne », sur la Couverture |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture (le titre dit le résultat visé, le chapo le nombre d'étapes), le **Sommaire** cliquable « Les étapes », une entrée par étape, et la Mention de diffusion.
1. **Une section par étape** : le titre dit l'action ; un Surtitre « Étape N, durée » juste dessous ; l'objectif en une phrase ; ce qu'il faut faire, en texte ou en Étapes ; les commandes et les demandes à coller en Blocs à copier ; un Encadré « attention » pour le piège de l'étape ; « C'est fini quand » suivi de Puces vérifiables.
2. **Pied de page**, logo et mention interne.

## Composants employés

Motif, Disque, Couverture, Mention de diffusion, Sommaire, Section, Surtitre, Étapes, Bloc à copier, Encadré (attention), Puces, Pied de page. La Liste de contrôle mémorisée est P2 : le critère de fin s'écrit en Puces.

## Interactivité

À l'écran, chaque Bloc à copier a son bouton « Copier », retiré dans le PDF.

## Exemple

[`exemple.html`](exemple.html) : le travail qui a fait passer les Formes de l'ancien skill de documents aux Composants du paquet. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
