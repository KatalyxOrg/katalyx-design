# Forme : programme de formation

Un programme de formation dit à qui la formation s'adresse, ce que l'on saura faire à la fin, comment elle se déroule, combien elle coûte et comment s'inscrire. Il est publié sur katalyx.fr et joint à une convention. Il remplace les programmes des formations (`programme.html`, Archivo et Inter par Google Fonts) et les PDF du site.

| | |
|---|---|
| Lecteur | le dirigeant ou le responsable de formation qui choisit, et le financeur qui vérifie |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : publié en PDF, paginé en A4 |
| Prix | hors taxes, par personne, dans un Tableau ; pas de Billet, puisqu'il y en a plusieurs (règle `billet-hors-prix`) |
| Diffusion | « Programme public » et l'édition, dans la Mention de diffusion |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture avec le public en Surtitre, le **Sommaire** cliquable « Ce que vous trouverez dans ce document » et la Mention de diffusion.
1. **En tête, page 2** : Métadonnées (organisme, public, modalité, édition), Chiffres clés « en bref ». L'édition est dans la Mention de diffusion.
2. **Notre approche** : le besoin du public en un paragraphe, une Phrase-clé, la méthode en Étapes, ce qui distingue la formation en Grille.
3. **La préparation** : un Tableau des étapes (étape, qui et durée, ce que cela permet), et des exemples de tâches.
4. **Un programme par format** (`k-section--saut` pour commencer une page, si la précédente est assez pleine) : un Tableau des modalités (durée, groupe, public, prérequis, préparation, ce que l'on remporte), les objectifs pédagogiques en Puces, le déroulé en Frise proportionnelle, et « Horaires donnés à titre indicatif ».
5. **Le guide et le choix du format** : une Grille des parties du guide, une Comparaison des formats, les méthodes pédagogiques et l'évaluation en Puces.
6. **Tarifs et modalités** : un Tableau des prix, un Tableau des modalités pratiques (lieu, groupes, inscription, équipement, report, accessibilité), un Encadré « Pour aller plus loin ».
7. **Dernière page** (Modèle, `data-k-modele="derniere-page"`) : une Section qui commence une page, au titre qui dit la suite, l'inscription en trois Étapes au plus et le Contact en grand (`k-contact--grand`), aux liens réels.
8. **Pied de page**, logo et mention.

Les objectifs pédagogiques et l'accessibilité sont exigés d'un programme de formation : ils ne se retirent pas. Les objectifs commencent par un verbe d'action.

## Composants employés

Motif, Disque, Couverture, Surtitre, Métadonnées, Mention de diffusion, Chiffres clés, Sommaire, Section, Phrase-clé, Étapes, Grille, Tableau, Puces, Frise, Comparaison, Encadré, Contact, Pied de page.

## Exemple

[`exemple.html`](exemple.html) : la Formation IA Dirigeants, édition octobre 2026, telle que son programme est publié sur katalyx.fr. Contenu réel et public, aucun client. Rendu en CI par `pnpm exemples`.
