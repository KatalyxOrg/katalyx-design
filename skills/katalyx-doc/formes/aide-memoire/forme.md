# Forme : aide-mémoire

Un aide-mémoire tient l'essentiel d'une formation sur une ou deux pages, à garder à côté de soi pendant la pratique : les étapes, les choix, le premier message, et quoi faire quand ça coince. Il remplace `aide_memoire.html` des formations, et sa feuille à part (`katalyx-print.css`).

| | |
|---|---|
| Lecteur | le stagiaire, pendant et après la formation |
| Registre | vouvoiement (règle `registre`) |
| Format | `data-k-format="a4"` (le défaut) : **deux pages A4 au plus** ; au-delà, c'est un guide stagiaire |
| Diffusion | « Aide-mémoire stagiaire » et le moment où il est remis, dans la Mention de diffusion |

## Ordre des sections

0. **Couverture** en bandeau (sans page fixe, sans chapo) : le nom de la formation en Surtitre, le titre de l'aide-mémoire.
1. **Trois à cinq Sections courtes**, sans Sommaire, dans l'ordre de la pratique : le déroulé en Étapes (en colonnes s'il tient sur une ligne), les choix en Tableau à deux colonnes, le message ou la commande de départ en Bloc à copier, les parcours côte à côte dans une Grille de deux cellules, chacune en Étapes.
2. **Quand ça coince** : un Tableau situation, que faire ; un Encadré « attention » pour la règle qui ne se discute pas.
3. **Pied de page**, logo et contact.

Les commandes et les noms de skills s'écrivent en code. Un aide-mémoire qui déborde de deux pages se coupe, il ne se réduit pas : retirer ce qui est dans le guide.

## Composants employés

Couverture, Surtitre, Mention de diffusion, Section, Étapes (en colonnes), Tableau, Bloc à copier (texte), Grille, Encadré (attention), Pied de page.

## Exemple

[`exemple.html`](exemple.html) : l'aide-mémoire stagiaire de la formation « Développer avec l'IA, Avancé », remis en séance 1. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
