# Forme : présentation commerciale

Une présentation commerciale dit qui est Katalyx, ce que nous proposons, comment nous travaillons, ce que nous avons prouvé, et quelle est la suite. Elle est projetée en rendez-vous, mais surtout envoyée en PDF et lue seule : elle doit s'ouvrir fort, montrer ses preuves et finir sur un appel. Elle reprend les Modèles de diapositive de la [présentation](../presentation/forme.md), qui reste celle des séances (#98).

| | |
|---|---|
| Lecteur | le dirigeant qui reçoit le PDF après un premier échange, puis ceux à qui il le transmet |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Densité | lecture par défaut : `data-k-densite="lecture"` sur `<html>`, à côté du format, une fois pour tout le document (texte courant à 18 px, légende et cellule à 16 px, titres inchangés). Retirer l'attribut quand la présentation est projetée dans une grande salle : elle reprend les tailles de la projection (24 px, 50 mots), et ses diapositives se coupent en conséquence |
| Modèles | Diapositive d'ouverture (`diapositive-d-ouverture`), Diapositive en aplat (`diapositive-en-aplat`), Diapositive pleine largeur (`diapositive-pleine-largeur`), Diapositive avec photo (`diapositive-avec-photo`), Diapositive en une phrase (`diapositive-en-une-phrase`), sur le fond ou sur aplat, Dernière page (`derniere-page`) |
| Temps fort | l'ouverture, et elle seule (règle `temps-fort-unique`) : la dernière diapositive reste sobre |
| Références | les clients qui ont accepté de figurer dans un document transmis à des tiers, accord noté (`data-accord`) et vérifié par l'auteur avant l'envoi : c'est la seule exception à la règle « un document remis ne nomme que son client » |
| Images | seulement des photos de Katalyx ou de ses clients, avec leur accord (règle `photo-hors-katalyx`) ; jamais de banque d'images. Un aplat qui ne porte qu'un titre reçoit l'illustration du paquet qui dit son idée (`data-k-illustration`), une au plus par diapositive |
| Motif | sur l'ouverture et la dernière page (`data-k-motif`, règle `motif-hors-place`), jamais sous un texte ni à côté de la photo |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`), un titre de plus de douze mots aussi (`titre-diapo-long`) ; plus de 150 mots (50 sans la densité lecture), plus de trois diapositives du même Modèle à la suite, plus d'un Tableau pour trois diapositives ou plus d'une illustration sur une diapositive valent un avertissement (`diapo-dense`, `diapo-monotone`, `tableau-diapo`, `rangee-de-pictogrammes`) : couper ou alléger, jamais réduire le texte |

## Ordre des diapositives

1. **Ouverture** : une Diapositive d'ouverture, le Temps fort. La Couverture, le titre qui dit ce que nous faisons pour le lecteur, et le Motif à droite, ou une photo réelle de l'équipe quand la suite n'en montre pas.
2. **Qui nous sommes** : d'où nous venons (Diapositive en aplat, illustrée), l'équipe (Diapositive avec photo), et la phrase à retenir.
3. **L'offre** : les formats rangés sur un axe (Diapositive pleine largeur, Schéma), puis une diapositive par offre (Diapositive en aplat) : pour qui, ce qu'elle apporte, qui fait.
4. **La méthode** : un Schéma pleine largeur, puis ce qu'elle apporte au lecteur (Diapositives en aplat, illustrées).
5. **Les preuves** : les Chiffres clés en affiche, une seule fois dans la présentation, un seul décisif ; les Références, logos des clients qui ont accepté d'y figurer ; les engagements (Diapositive en aplat, illustrée) ; une Citation au besoin.
6. **La synthèse** : un Tableau qui dit quel format pour quel besoin (Diapositive pleine largeur).
7. **L'appel à l'action** : la Dernière page, un titre qui dit la suite, trois étapes au plus et le Contact en grand, aux liens réels, le Motif dans le coin.

Une Diapositive en une phrase est permise par partie, jamais deux à la suite. Chaque diapositive porte le Pied de page en variante diapositive (`k-pied--diapo`), sauf l'ouverture, qui a le logo de sa Couverture ; sur la dernière page, qui porte le Motif, il passe à gauche. L'aplat orange en fond de diapositive est banni (règle `aplat-orange-diapo`).

## Composants employés

Couverture, Motif, Surtitre, Figure (à fond perdu), Aplat, Illustration, Puces, Étapes, Phrase-clé (affiche), Schéma, Tableau, Métadonnées, Chiffres clés, Références, Contact (en grand), Pied de page (diapositive).

## Interactivité

Aucune. Le PDF se lit seul : rien n'y dépend d'un clic, sauf les liens du Contact.

## Exemple

[`exemple.html`](exemple.html) : la présentation de Katalyx de décembre 2026, réécrite avec les Composants et les Modèles du paquet. Aucun client n'y est nommé : les logos des Références sont factices, et la diapositive le dit. La seule photo est celle des trois associés, publiée avec leur accord, sur la diapositive de l'équipe ; l'ouverture porte le Motif. Quatre aplats portent leur illustration : « Qui nous sommes » (`industrie-et-code`), « L'IA prend ce qui ne demande pas un humain » (`taches-automatisees`), « Ensuite, vous poursuivez seuls » (`autonomie`) et « Trois engagements » (`engagements`). Rendu en CI par `pnpm exemples`.
