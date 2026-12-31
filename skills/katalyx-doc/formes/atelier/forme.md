# Forme : atelier

Un atelier est le guide d'animation d'une séance minutée : l'heure de chaque bloc, ce que l'animateur dit, ce qui peut coincer et ce qu'il colle dans le chat. Document interne, il tutoie l'animateur. Il remplace `formes/atelier.html` de l'ancien skill ; son panneau « horloge » devient la Frise en direct.

| | |
|---|---|
| Lecteur | l'animateur, pendant la séance, sur un second écran |
| Registre | tutoiement : document interne, le guide parle à l'animateur (règle `registre`, récit 48) ; les phrases à dire gardent le registre de la séance |
| Format | `data-k-format="a4"` (le défaut) : lu à l'écran pendant la séance, imprimable en A4 |
| Diffusion | « Guide interne, ne pas partager à l'écran », sur la Couverture et dans le Pied de page |

## Ordre des sections

0. **Première page** (Modèle, `data-k-modele="premiere-page"`) : le X, un Disque (une photo réelle, un chiffre ou une illustration), la Couverture avec le titre de la séance et un chapo qui dit sa forme (durée, nombre de blocs), le **Sommaire** cliquable et la Mention de diffusion.
1. **Avant** : ce qu'il faut préparer, en Puces.
2. **Le déroulé** : une Frise en direct (`k-frise--direct`, `data-heure` de chaque étape, durées proportionnelles), chaque étape avec ce que fait l'animateur ; un Encadré « attention » pour ce qui se sacrifie en cas de retard.
3. **Les phrases clés** : une Phrase-clé par moment, son intitulé dit quand la dire. Deux au plus par bloc.
4. **Si ça coince** : un Encadré repliable par objection ou incident, le titre dit la situation.
5. **Prêt à copier** : des Blocs à copier, en variante texte pour un message ou des instructions.
6. **Prérequis** et **Après** : des Tableaux ou des Puces, selon la matière.
7. **Pied de page**, logo et mention interne.

## Composants employés

Motif, Disque, Couverture, Mention de diffusion, Sommaire, Section, Puces, Frise (en direct), Encadré (attention, repliable), Phrase-clé, Bloc à copier (texte), Tableau, Pied de page. « À dire » et la Liste de contrôle sont P2 : les phrases passent par la Phrase-clé, les cases par des Puces.

## Interactivité

À l'écran, la Frise met en aplat l'étape de l'heure du poste, recalculée au retour sur la page (jamais sur minuterie), les Encadrés repliables se replient, les Blocs à copier ont leur bouton « Copier ». Dans le PDF, aucune étape n'est marquée, les Encadrés s'impriment dépliés, les boutons disparaissent.

## Exemple

[`exemple.html`](exemple.html) : l'animation du Format Essentiel de la Formation IA Dirigeants, avec le déroulé de son programme public et les consignes du plan formateur. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
