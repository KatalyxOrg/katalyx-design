# Forme : plan formateur

Un plan formateur est le déroulé d'une formation pour celui qui l'anime, séance par séance : le minutage, ce que fait le formateur, ce que fait le stagiaire, les phrases clés, le résultat attendu et les plans B. Il remplace le plan formateur des formations (`plan_formateur.html` et ses fragments, assemblés par `formations/commun/build.py`). L'assemblage par couches (socle, secteur, client) reste l'affaire du dossier des formations : la Forme reçoit un HTML déjà assemblé.

| | |
|---|---|
| Lecteur | le formateur, avant et pendant la séance |
| Registre | vouvoiement (règle `registre`) : le plan décrit le formateur et le stagiaire à la troisième personne, les phrases à dire vouvoient le stagiaire |
| Format | `data-k-format="a4"` (le défaut) : lu à l'écran, imprimé en A4 |
| Diffusion | « Usage interne Katalyx », sur la Couverture et dans le Pied de page |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture, le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées de la formation (programme accompagné, format, modalité ; le stagiaire et les dates quand le plan est assemblé pour lui).
2. **Comment lire ce plan** : un Tableau des repères (codes d'objectifs, qui fait quoi, heures relatives, phrases, plans B).
3. **La fiche de la formation** : un Tableau à deux colonnes (durée et rythme, modalité, public et prérequis, équipement, préparation, supports remis, évaluation, accessibilité).
4. **Les objectifs** : un Tableau code, objectif, travaillé en, preuve.
5. **Une section par séance** (`k-section--saut` si la page précédente est assez pleine) : ce que le stagiaire a en fin de séance ; une Frise proportionnelle en heures relatives (« 0:25 »), chaque étape avec ses objectifs ; un Encadré « attention » pour les séquences sacrifiables ; puis chaque séquence sous un titre « heure, durée, intitulé », avec « Formateur : » et « Stagiaire : » en gras, une Phrase-clé « À dire », un Encadré « Si ça coince ».
6. **Bilan et consigne d'intersession** : des Étapes.
7. **Risques et plans B**, **Adapter à un autre public** : des Tableaux, quand le plan les demande.
8. **Pied de page**, logo et mention interne.

## Composants employés

Motif, Disque, Couverture, Mention de diffusion, Métadonnées, Sommaire, Section, Tableau, Frise, Encadré (simple, attention), Phrase-clé, Puces, Étapes, Pied de page. « À dire » est P2 : la phrase passe par la Phrase-clé.

## Exemple

[`exemple.html`](exemple.html) : le plan formateur de la Formation IA Dirigeants en individuel, sa fiche, ses objectifs et sa séance 1, sans les variables d'un stagiaire. Contenu réel, aucun client ni stagiaire. Rendu en CI par `pnpm exemples`.
