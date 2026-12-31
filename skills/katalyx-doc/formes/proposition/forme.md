# Forme : proposition

Une proposition dit ce que Katalyx propose de faire, comment, pour quel prix, et comment l'accepter. Le prix y est dans un Billet, le seul de tout le document (règle `billet-hors-prix`).

| | |
|---|---|
| Lecteur | celui qui signe, et ceux qui suivront la prestation |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : lu en continu à l'écran, paginé en A4 à l'impression |
| Prix | hors taxes, écrit en clair dans le Tableau du budget et dans le Billet ; aucun prix inventé |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture, le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées, Chiffres clés (le décisif est le prix total), Phrase-clé « La proposition en une phrase ».
2. **Ce que nous avons compris** : le besoin, en quelques phrases, puis les objectifs en Puces.
3. **Notre démarche** : des Étapes.
4. **Le déroulé** : une Frise, minutée pour une séance, par phases pour un projet.
5. **Budget** : un Tableau avec sa ligne de total, puis le Billet.
6. **Conditions** : un Tableau à deux colonnes (lieu, groupe, préparation, report, accessibilité).
7. **Validation** : comment accepter, un Bloc à copier en variante texte (le message de réponse) et le Contact.
8. **Pied de page**, logo et mention.

## Composants employés

Motif, Disque, Couverture, Métadonnées, Mention de diffusion, Chiffres clés, Phrase-clé, Sommaire, Section, Puces, Étapes, Frise, Tableau, Billet, Bloc à copier (texte), Contact, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : la Formation IA Dirigeants en Format Appliqué pour un groupe de cinq dirigeants, aux prix publiés par son programme (édition octobre 2026). Aucun client. Rendu en CI par `pnpm exemples`.
