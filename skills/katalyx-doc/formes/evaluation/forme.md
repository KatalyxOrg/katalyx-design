# Forme : évaluation

Une évaluation des acquis mesure ce que le stagiaire sait faire à l'issue d'une formation, au regard des objectifs de sa convention : son autopositionnement, les mises en situation observées par le formateur, et la synthèse du formateur, signée par les deux. Elle remplace `evaluation.html` des formations et ses fragments.

| | |
|---|---|
| Lecteur | le stagiaire qui se positionne, le formateur qui observe, le financeur qui contrôle |
| Registre | vouvoiement (règle `registre`) : on vouvoie le stagiaire, le formateur est décrit à la troisième personne |
| Format | `data-k-format="a4"` (le défaut) : imprimée, remplie à la main ou à l'écran, signée |
| Diffusion | « Pièce du dossier de formation », sur la Couverture |

## Ordre des sections

0. **Couverture** en bandeau (sans page fixe) : le chapo dit ce que la fiche mesure et ses trois parties ; puis un **Tableau d'identité** à deux colonnes (stagiaire, convention, séances, formateur), rempli quand la fiche est assemblée pour un stagiaire.
1. **Autopositionnement** : un Tableau des affirmations du formulaire de cadrage, reprises à l'identique, avec une colonne vide par niveau, à marquer d'une croix.
2. **Mises en situation** : un Tableau des codes de résultat, un Encadré « attention » pour le critère bloquant ; puis une sous-partie par mise en situation, avec sa consigne entre guillemets et un Tableau critère, objectif, indispensable, observation en cours, résultat final.
3. **Synthèse du formateur** : un Tableau objectif par objectif, avec une colonne vide par conclusion et un commentaire ; un Encadré pour la règle de décision ; l'appréciation générale et les signatures dans des Tableaux aux cellules vides.
4. **Pied de page**, logo et mention de l'organisme de formation.

Une case à cocher est une cellule de Tableau vide : la Liste de contrôle est P2, et un glyphe de case (☐) n'est pas couvert par les polices. Un critère indispensable se dit dans sa colonne, jamais par un symbole seul.

## Composants employés

Couverture, Mention de diffusion, Tableau, Section, Encadré (simple, attention), Pied de page.

## Exemple

[`exemple.html`](exemple.html) : l'évaluation des acquis de la Formation IA Dirigeants en individuel, avec sa première mise en situation, champs vides. Contenu réel, aucun client ni stagiaire. Rendu en CI par `pnpm exemples`.
