# Forme : présentation

Une présentation est faite de diapositives de 960 × 540 pt, empilées à l'écran et projetées depuis le PDF (récit 45). Elle remplace le diaporama des formations et sa feuille à part (`katalyx-slides.css`) : une diapositive s'assemble avec les mêmes Composants qu'un document, dans un des Modèles de diapositive. Elle se lit du fond de la salle : un texte courant de 24 px, une idée par diapositive, et des images qui disent l'idée plutôt qu'un mur de texte (ADR 0019). Elle garde la densité de la projection, sans `data-k-densite`. Une présentation commerciale, envoyée en PDF et lue seule, a sa propre Forme, en densité lecture : [`presentation-commerciale`](../presentation-commerciale/forme.md).

| | |
|---|---|
| Lecteur | ceux qui assistent à la séance, puis ceux qui reçoivent le PDF |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt, sans pied courant ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Modèles | Diapositive d'ouverture (`data-k-modele="diapositive-d-ouverture"`), intercalaire (`diapositive-intercalaire`), pleine largeur (`diapositive-pleine-largeur`), en feuilles (`diapositive-en-feuilles`), en aplat (`diapositive-en-aplat`), en deux colonnes (`diapositive-en-deux-colonnes`), illustrée (`diapositive-illustree`), de capture (`diapositive-de-capture`), en une phrase (`diapositive-en-une-phrase`). Le paquet les dispose : aucune règle CSS à écrire |
| Images | la photo réelle du formateur ou de l'équipe, dans le Disque de l'ouverture ; une illustration du paquet par idée, au plus une par diapositive (`data-k-illustration`) ; la capture du vrai outil pour montrer un outil ; **aucune photo d'ambiance** |
| X | sur l'ouverture, les intercalaires et la phrase-clé (`data-k-motif`) ; ailleurs, le rendu est refusé (`motif-hors-place`) |
| Fonds | l'encre et le Pierre alternent d'une intercalaire à l'autre ; le papier et le Pierre, d'une diapositive de contenu à l'autre (`k-page--pierre`, `k-page--encre`) |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`) : couper en deux diapositives plutôt que réduire le texte |

## Ordre des diapositives

0. **Ouverture** : le X, un Disque (la photo du formateur, sinon un chiffre ou une illustration), et la Couverture de papier avec le nom de la formation en Surtitre, le titre de la séance (`h1`) et ce que l'on saura faire à la fin, en trois Puces au plus.
1. **Le déroulé**, s'il sert à se repérer : une Frise, en direct pour une séance (`k-frise--direct`, `data-heure`), sous le Bandeau d'une Diapositive pleine largeur.
2. **Chaque partie s'ouvre sur une Diapositive intercalaire** : son numéro dans le Disque orange, son titre dans un Cartouche ; l'encre, puis Pierre, d'une partie à l'autre.
3. **Une diapositive par idée**, en variant les Modèles :
   - trois idées et leur conclusion : une Diapositive en feuilles ;
   - une suite de quatre à six étapes : une Diapositive en aplat, le titre et une illustration dans le Panneau ;
   - quatre rubriques : une Grille en fiches (`k-grille--fiches`) sous un Bandeau, et au besoin une conclusion en bas ;
   - un avant et un après : une Diapositive en deux colonnes, plutôt qu'un Tableau ;
   - l'idée qui porte la partie : une Diapositive illustrée ;
   - un outil : une Diapositive de capture, la capture réelle et ses repères ;
   - ce qui a besoin de place (Frise, Schéma, Tableau court) : une Diapositive pleine largeur.
   Trois diapositives du même Modèle à la suite valent un avertissement (`diapo-monotone`).
4. **Le message à retenir** d'une partie : une Diapositive en une phrase, dans son Disque orange ; jamais deux à la suite.
5. **La dernière diapositive** : ce que l'on remet après la séance, et comment nous joindre (Métadonnées), sur une Diapositive en aplat.

Chaque diapositive porte le Pied de page en variante diapositive (`k-pied--diapo`), enfant direct de la page fixe ; katalyx-doc y écrit le numéro « n / N ». Il tombe toujours sur un fond uni : logo noir sur le papier, blanc sur l'encre, tout encre (`logo-encre`) sur Pierre et sur l'orange.

## Seuils

- Un titre de douze mots au plus (`titre-diapo-long`, bloquant).
- **50 mots au plus** par diapositive, sans le pied (`diapo-dense`) : au-delà, couper en deux ou porter le détail dans le guide remis, jamais réduire la taille du texte.
- **Un Tableau au plus pour trois diapositives à la suite** (`tableau-diapo`) : un lexique se met en Grille ou en liste de définitions, un avant / après en deux colonnes.
- **Une illustration au plus par diapositive** (`rangee-de-pictogrammes`) : trois idées se disent par une seule illustration et des Étapes numérotées, jamais par trois colonnes chacune sous son pictogramme.
- L'orange en grand s'arrête au Disque de l'intercalaire, de la phrase-clé et du chiffre décisif (règle `aplat-orange-diapo`) ; un chiffre décisif au plus par rangée de Chiffres clés.

## Composants employés

Motif, Disque, Cartouche, Couverture, Bandeau, Feuilles, Panneau, Deux colonnes, Surtitre, Puces, Étapes, Grille (en fiches), Phrase-clé (affiche), Frise (en direct), Figure (devant le Bandeau), Métadonnées, Illustration, Pied de page (diapositive).

Une séance peut aussi employer les Chiffres clés, le Schéma et le Tableau.

## Interactivité

À l'écran, la Frise en direct met en aplat l'étape de l'heure du poste ; elle est recalculée au retour sur la page, jamais sur minuterie (règle `defilement-automatique`). Dans le PDF, aucune étape n'est marquée.

## Exemple

[`exemple.html`](exemple.html) : la séance du Format Essentiel de la Formation IA Dirigeants, telle que son programme la publie sur katalyx.fr, en quatre parties. Il montre chaque Modèle de séance : ouverture avec un chiffre dans le Disque, déroulé, avant et pendant la séance, capture de la page publique de la formation, quatre intercalaires, trois questions en feuilles, quatre éléments en fiches, la phrase à retenir, les usages en étapes, la vérification illustrée, et le guide remis. Contenu réel, aucun client, aucun portrait. Rendu en CI par `pnpm exemples`.
