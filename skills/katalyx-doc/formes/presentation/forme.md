# Forme : présentation

Une présentation est faite de diapositives de 960 × 540 pt, empilées à l'écran et projetées depuis le PDF (récit 45). Elle remplace le diaporama des formations et sa feuille à part (`katalyx-slides.css`) : une diapositive s'assemble avec les mêmes Composants qu'un document, dans un des Modèles de diapositive. Elle se lit du fond de la salle : un texte courant de 24 px, une idée par diapositive, et des images qui disent l'idée plutôt qu'un mur de texte (ADR 0019). Elle garde la densité de la projection, sans `data-k-densite`. Une présentation commerciale, envoyée en PDF et lue seule, a sa propre Forme, en densité lecture : [`presentation-commerciale`](../presentation-commerciale/forme.md).

| | |
|---|---|
| Lecteur | ceux qui assistent à la séance, puis ceux qui reçoivent le PDF |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt, sans pied courant ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Modèles | Diapositive en aplat (`data-k-modele="diapositive-en-aplat"`), Diapositive intercalaire (`diapositive-intercalaire`), Diapositive pleine largeur (`diapositive-pleine-largeur`), Diapositive en deux colonnes (`diapositive-en-deux-colonnes`), Diapositive illustrée (`diapositive-illustree`), Diapositive de capture (`diapositive-de-capture`), Diapositive en une phrase (`diapositive-en-une-phrase`), sur le fond ou sur aplat |
| Images | une illustration du paquet par idée, au plus une par diapositive (`data-k-illustration`) ; la capture du vrai outil pour montrer un outil ; **aucune photo d'ambiance** : en formation, une photo illustre Katalyx, pas l'idée de la diapositive |
| Motif | sur l'ouverture, les intercalaires, la phrase-clé et la dernière diapositive seulement (`data-k-motif`, règle `motif-hors-place`) |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`) : couper en deux diapositives plutôt que réduire le texte |

## Ordre des diapositives

0. **Ouverture** : une Diapositive en aplat, le nom de la formation en Surtitre, le titre de la séance (`h1`) et ce que l'on saura faire à la fin. Le Motif se pose dans le coin de l'Aplat (`data-k-motif="coin"`).
1. **Le déroulé**, s'il sert à se repérer : une Frise, en direct pour une séance (`k-frise--direct`, `data-heure`), sur une Diapositive pleine largeur.
2. **Chaque partie s'ouvre sur une Diapositive intercalaire** : son numéro en très grand, son titre, le Motif à droite ; alterner le fond et l'aplat d'une partie à l'autre.
3. **Une diapositive par idée**, en variant les Modèles :
   - une Diapositive en aplat, le titre dans l'aplat d'encre, le contenu à droite (Étapes, Puces, Chiffres clés) ; quand le titre laisse l'aplat vide, une illustration en trait blanc en bas de l'aplat ;
   - une Diapositive illustrée, pour l'idée qui porte la partie : l'illustration en demi-cadre, sur le fond discret ou l'aplat, à gauche ou à droite ;
   - une Diapositive en deux colonnes, pour un avant et un après : le fond contre l'aplat, plutôt qu'un Tableau ;
   - une Diapositive de capture, pour montrer un outil : la capture réelle et ses repères ;
   - une Diapositive pleine largeur, pour ce qui a besoin de place (Frise, Schéma, Tableau court).
   Plus de trois diapositives du même Modèle à la suite valent un avertissement (`diapo-monotone`).
4. **Le message à retenir** d'une partie : une Diapositive en une phrase, la phrase seule en affiche, sur le fond ou sur un aplat d'encre plein cadre, le Motif dans le coin ; jamais deux à la suite.
5. **La dernière diapositive** : ce que l'on remet après la séance, et comment nous joindre (Métadonnées).

Chaque diapositive porte le Pied de page en variante diapositive (`k-pied--diapo`), logo noir sur le fond, logo blanc sur un aplat ; katalyx-doc y écrit le numéro « n / N ». Sur une diapositive qui porte le Motif, le pied passe à gauche.

## Seuils

- Un titre de douze mots au plus (`titre-diapo-long`, bloquant).
- **50 mots au plus** par diapositive, sans le pied (`diapo-dense`) : au-delà, couper en deux ou porter le détail dans le guide remis, jamais réduire la taille du texte.
- **Un Tableau au plus pour trois diapositives à la suite** (`tableau-diapo`) : un lexique se met en Grille ou en liste de définitions, un avant / après en deux colonnes.
- **Une illustration au plus par diapositive** (`rangee-de-pictogrammes`) : trois idées se disent par une seule illustration et des Étapes numérotées, jamais par trois colonnes chacune sous son pictogramme.
- L'aplat orange en fond de diapositive est banni (règle `aplat-orange-diapo`) ; un chiffre décisif au plus par rangée de Chiffres clés.

## Composants employés

Aplat, Surtitre, Puces, Étapes, Phrase-clé (affiche), Frise (en direct), Métadonnées, Illustration, Motif, Pied de page (diapositive).

Une séance peut aussi employer les Chiffres clés, le Schéma, la Grille, le Tableau et la Figure (une capture).

## Interactivité

À l'écran, la Frise en direct met en aplat l'étape de l'heure du poste ; elle est recalculée au retour sur la page, jamais sur minuterie (règle `defilement-automatique`). Dans le PDF, aucune étape n'est marquée.

## Exemple

[`exemple.html`](exemple.html) : la séance du Format Essentiel de la Formation IA Dirigeants, telle que son programme la publie sur katalyx.fr, en quatre parties : ouverture et objectifs, déroulé, avant et pendant la séance en deux colonnes, quatre intercalaires, le panorama des outils, les quatre éléments d'une demande, la phrase à retenir, les usages et la vérification en demi-cadre illustré, et le guide remis dans un aplat illustré. Contenu réel, aucun client, aucune capture : le programme public n'en a pas. Rendu en CI par `pnpm exemples`.
