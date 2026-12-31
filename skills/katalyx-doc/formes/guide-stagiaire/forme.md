# Forme : guide stagiaire

Un guide stagiaire est remis à l'issue d'une formation : il reprend tout ce qui a été vu, pour que le stagiaire refasse seul chaque exercice et retrouve chaque demande. Il remplace le guide complet des formations (`guide.html` et ses fragments, assemblés par `formations/commun/build.py`) ; l'assemblage reste au dossier des formations.

| | |
|---|---|
| Lecteur | le stagiaire, après la formation, devant son outil |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : remis en PDF, lu à l'écran |
| Diffusion | « Remis à l'issue de la formation », sur la Couverture |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture, le **Sommaire** cliquable, les parties numérotées puis les annexes A1, A2…, et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées (formation, séances ; le stagiaire et les dates quand le guide est assemblé pour lui), puis le **mode d'emploi** en Grille de deux cellules (la première semaine, ensuite), chacune en Étapes.
2. **Une section par partie** du guide (outils, méthode, demandes, cas traités) : un paragraphe d'entrée qui dit ce que la partie donne ; une Figure pour un mécanisme ; un Tableau pour une grille de questions ; une Phrase-clé pour la règle à retenir ; des Blocs à copier, variante texte, pour les demandes (les passages à remplacer entre crochets) ; une Grille pour des limites ou des cas.
3. **Les annexes** (`k-section--saut`), numérotées A1, A2… : la confidentialité (un Tableau dont chaque niveau porte un Statut, un Encadré « attention », la conduite en cas d'incident en Étapes), le plan d'usage et le suivi du temps (des Tableaux aux cellules vides, à remplir à la main), le glossaire.
4. **Pied de page**, logo et mention.

Une case à remplir est une cellule de Tableau vide : elle reste vide à l'impression.

## Composants employés

Motif, Disque, Couverture, Mention de diffusion, Métadonnées, Grille, Étapes, Sommaire, Section, Figure, Tableau, Phrase-clé, Bloc à copier (texte), Statut, Encadré (attention), Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le guide complet de la Formation IA Dirigeants, sa méthode et ses annexes de confidentialité et de plan d'usage, sans les variables d'un stagiaire ni l'entreprise fictive de ses exemples. Contenu réel, aucun client ni stagiaire. Rendu en CI par `pnpm exemples`.
