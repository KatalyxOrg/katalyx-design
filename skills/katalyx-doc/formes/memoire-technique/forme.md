# Forme : mémoire technique

Un mémoire technique répond à un cahier des charges, le plus souvent celui d'un appel d'offres public : il reprend les mots de l'acheteur pour nommer chaque besoin, puis montre la réponse et sa preuve. Il remplace `formes/memoire-technique.html` de l'ancien skill.

| | |
|---|---|
| Lecteur | l'acheteur qui note la réponse, critère par critère |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : remis en PDF, paginé en A4 |
| Prix | **aucun** : les prix vont dans le bordereau, sauf si le règlement de la consultation les demande ici |
| Diffusion | une Mention de diffusion sur la Couverture, toujours |

## Ordre des sections

L'ordre suit le plan du mémoire demandé, lui-même calé sur les critères de jugement : renommer, réordonner, ajouter une section par sous-critère ou par exigence forte. Par défaut :

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture, le **Sommaire** cliquable et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées (référence de la consultation, acheteur, date limite), Chiffres clés (jamais un prix), Phrase-clé « Le mémoire en une phrase ».
2. **Synthèse** : le besoin en deux phrases, puis la réponse dans un Aplat.
3. **Katalyx** : qui nous sommes, et le Contact.
4. **Compréhension du besoin** : une Grille des exigences fortes, dans les mots du cahier des charges.
5. **La solution** : une Figure (schéma en SVG en ligne, avec son `aria-label`), puis un Tableau exigence, réponse, preuve.
6. **Méthodologie et planning** : une Frise par phases.
7. **Sécurité et conformité**, **Maintenance**, **Réversibilité**, **Environnement**, **Références** : une section chacune quand le cahier des charges les demande, sinon fusionnées ou retirées.
8. **Correspondance** : la dernière section, un Tableau qui relie chaque exigence du cahier des charges à la section qui y répond. Elle couvre toutes les exigences.
9. **Pied de page**, logo et mention.

Chaque section rattachée à un critère porte son libellé et sa pondération dans un Surtitre, juste sous son titre (« Critère 2.1, 15 % »). Les images sont en `data:` URI : le PDF remis est autonome.

## Composants employés

Motif, Disque, Couverture, Métadonnées, Mention de diffusion, Chiffres clés, Phrase-clé, Sommaire, Section, Surtitre, Aplat, Puces, Contact, Grille, Figure, Tableau, Frise, Encadré, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : le design system Katalyx en réponse à son propre cahier des charges, la spec 23 du dépôt ; les critères sont ses récits. Contenu réel, aucun acheteur ni client, aucun prix. Rendu en CI par `pnpm exemples`.
