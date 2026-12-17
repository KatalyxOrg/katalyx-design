# Forme : présentation

Une présentation est faite de diapositives de 960 × 540 pt, empilées à l'écran et projetées depuis le PDF (récit 45). Elle remplace le diaporama des formations et sa feuille à part (`katalyx-slides.css`) : une diapositive s'assemble avec les mêmes Composants qu'un document, dans un des deux Modèles de diapositive.

| | |
|---|---|
| Lecteur | ceux qui assistent à la séance, puis ceux qui reçoivent le PDF |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt, sans pied courant ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Modèles | Diapositive en aplat (`data-k-modele="diapositive-en-aplat"`), Diapositive en une phrase (`data-k-modele="diapositive-en-une-phrase"`) |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`) : couper en deux diapositives plutôt que réduire le texte |

## Ordre des diapositives

0. **Ouverture** : une Diapositive en aplat, le nom de la formation ou de la réunion en Surtitre, son titre, et ce que l'on va faire.
1. **Une diapositive par idée** : une Diapositive en aplat, le titre dans l'aplat d'encre à gauche, le contenu à droite (Étapes, Puces, Chiffres clés, Tableau court).
2. **Le message à retenir** de chaque partie : une Diapositive en une phrase, la phrase seule en affiche.
3. **Le déroulé**, s'il sert à se repérer : une Frise, en direct pour une séance (`k-frise--direct`, `data-heure`).
4. **La dernière diapositive** : ce que l'on remet après la séance, et comment nous joindre (Métadonnées).

Chaque diapositive porte le Pied de page en variante diapositive, logo noir seul (`k-pied--diapo`). L'aplat orange en fond de diapositive est banni (règle `aplat-orange-diapo`) ; un chiffre décisif au plus par rangée de Chiffres clés.

## Composants employés

Aplat, Surtitre, Étapes, Phrase-clé (affiche), Frise (en direct), Chiffres clés, Métadonnées, Pied de page (diapositive).

## Interactivité

À l'écran, la Frise en direct met en aplat l'étape de l'heure du poste ; elle est recalculée au retour sur la page, jamais sur minuterie (règle `defilement-automatique`). Dans le PDF, aucune étape n'est marquée.

## Exemple

[`exemple.html`](exemple.html) : la séance du Format Essentiel de la Formation IA Dirigeants, telle que son programme la publie sur katalyx.fr. Contenu réel, aucun client. Rendu en CI par `pnpm exemples`.
