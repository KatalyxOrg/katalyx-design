# Forme : fiche

Une fiche est un pense-bête laissé après un atelier ou une mise en place : un mode d'emploi, des commandes, des demandes, les pièges fréquents. Courte, elle a trois à cinq rubriques, chacune utilisable seule. Elle remplace `formes/fiche.html` de l'ancien skill.

| | |
|---|---|
| Lecteur | celui qui refait seul ce qui a été montré |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : une ou deux pages A4 |
| Diffusion | la Mention de diffusion sur la Couverture ; « Diffusion libre » quand rien ne s'y oppose |

## Ordre des sections

0. **Couverture** en bandeau (sans page fixe) : le titre dit ce que la fiche permet de faire, le chapo liste ses rubriques.
1. **Trois à cinq Sections**, sans Sommaire : chacune se lit sans les autres, et commence par ce qui sert le plus (la commande, la demande, le réglage). Commandes et demandes en Blocs à copier, correspondances en Tableaux, consignes en Puces.
2. **Les pièges fréquents** : un Tableau cause, correction, et un Encadré « attention » pour le piège principal.
3. **Pied de page**, logo et mention.

## Composants employés

Couverture, Mention de diffusion, Section, Bloc à copier, Tableau, Puces, Encadré (attention), Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le pense-bête de la commande katalyx-doc, d'après son contrat. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
