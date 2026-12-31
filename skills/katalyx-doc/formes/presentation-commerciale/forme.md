# Forme : présentation commerciale

Une présentation commerciale dit qui est Katalyx, ce que nous proposons, comment nous travaillons, ce que nous avons prouvé, et quelle est la suite. Elle est projetée en rendez-vous, mais surtout envoyée en PDF et lue seule : elle doit s'ouvrir fort, montrer ses preuves et finir sur un appel. Elle reprend les Modèles de diapositive de la [présentation](../presentation/forme.md), qui reste celle des séances (#98).

| | |
|---|---|
| Lecteur | le dirigeant qui reçoit le PDF après un premier échange, puis ceux à qui il le transmet |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Densité | lecture par défaut : `data-k-densite="lecture"` sur `<html>`, à côté du format, une fois pour tout le document (texte courant à 20 px, légende et cellule à 16 px, titres inchangés). Retirer l'attribut quand la présentation est projetée dans une grande salle : elle reprend les tailles de la projection (24 px, 50 mots), et ses diapositives se coupent en conséquence |
| Modèles | Diapositive d'ouverture (`diapositive-d-ouverture`), Diapositive d'équipe (`diapositive-d-equipe`), Diapositive pleine largeur (`diapositive-pleine-largeur`), Diapositive de format (`diapositive-de-format`), Diapositive en aplat (`diapositive-en-aplat`), Diapositive en deux colonnes (`diapositive-en-deux-colonnes`), Diapositive en une phrase (`diapositive-en-une-phrase`), en deux parties, Dernière page (`derniere-page`), en bandeau ; au besoin, Diapositive avec photo (`diapositive-avec-photo`) |
| Fonds | le papier, Pierre et l'encre alternent d'une diapositive à l'autre ; le logo suit le fond où tombe le pied : `logo-noir` sur le papier, `logo-encre` sur Pierre, `logo-blanc` sur l'encre |
| Temps fort | l'ouverture, et elle seule (règle `temps-fort-unique`) |
| Références | les clients qui ont accepté de figurer dans un document transmis à des tiers, accord noté (`data-accord`) et vérifié par l'auteur avant l'envoi : c'est la seule exception à la règle « un document remis ne nomme que son client » |
| Images | seulement des photos de Katalyx ou de ses clients, avec leur accord (règle `photo-hors-katalyx`) ; jamais de banque d'images. L'équipe paraît en photo sur l'ouverture et en portraits sur la Diapositive d'équipe ; le Clavier montre qui fait dans chaque offre. Une illustration du paquet (`data-k-illustration`) va dans un Disque, une au plus par diapositive |
| Motif | sur l'ouverture, derrière le Disque et la Couverture (`data-k-motif`, règle `motif-hors-place`) ; ailleurs, la diagonale vient du Bandeau, du Panneau ou des Deux colonnes |
| Orange | en grand, une seule fois ici : le Disque du chiffre décisif (`aplat-orange-diapo`) ; en petit, les numéros, les bandes diagonales, les repères et la touche Entrée |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`), un titre de plus de douze mots aussi (`titre-diapo-long`) ; plus de 150 mots (50 sans la densité lecture), trois diapositives du même Modèle à la suite, plus d'un Tableau pour trois diapositives ou plus d'un dessin sur une diapositive, illustrations et Claviers comptés ensemble, valent un avertissement (`diapo-dense`, `diapo-monotone`, `tableau-diapo`, `rangee-de-pictogrammes`) : couper ou alléger, jamais réduire le texte |

## Ordre des diapositives

Douze diapositives suffisent ; l'exemple les suit dans cet ordre.

1. **Ouverture** (Diapositive d'ouverture), le Temps fort : le X, la photo réelle de l'équipe dans son Disque (`k-disque--groupe` pour un groupe), et sur la Couverture de papier le titre qui dit ce que nous faisons pour le lecteur, le chapo et les formats en une ligne. Sans photo, un chiffre dans le Disque.
2. **Qui nous sommes** (Diapositive d'équipe) : le titre dans un Bandeau, d'où nous venons en trois courts paragraphes, la phrase à retenir en bas, et l'équipe en portraits.
3. **L'offre** (Diapositive pleine largeur) : le Schéma en escalier devant le Bandeau, une marche par format, et l'axe qui dit qui fait.
4. **Une diapositive par format**, trois au plus : la promesse et le Clavier sur l'encre, puis ce que le format apporte et qui fait. La première et la troisième en Diapositive de format, la deuxième en Diapositive en aplat : jamais trois fois la même mise en page.
5. **La méthode** (Diapositive pleine largeur) : le Schéma en deux flux, puis sa phrase dans la conclusion du Bandeau.
6. **Ce qu'elle change** (Diapositive en deux colonnes) : ce que l'équipe y gagne sur le fond ; ce qui reste quand nous partons sur l'encre, avec une illustration.
7. **Les preuves** (Diapositive pleine largeur) : le chiffre décisif dans un grand Disque orange, les autres sur l'encre, une seule fois dans la présentation ; dessous, les Références, logos des clients qui ont accepté d'y figurer.
8. **Les engagements** (Diapositive en une phrase, en deux parties) : une Citation signée dans un Panneau, trois engagements à côté.
9. **La synthèse** (Diapositive pleine largeur) : la Grille de synthèse, quel format pour quel besoin. Si vous en recommandez un, une Comparaison.
10. **L'appel à l'action** (Dernière page, en bandeau) : un titre qui dit la suite, trois étapes au plus sous leur grand disque, et le Contact dans la conclusion, aux liens réels.

Une Diapositive en une phrase est permise par partie, jamais deux à la suite. Chaque diapositive porte le Pied de page en variante diapositive (`k-pied--diapo`), posé en dernier, dans l'Équipe sur la Diapositive d'équipe. L'aplat orange en fond de diapositive est banni (règle `aplat-orange-diapo`).

## Densité et mise en page

- En densité lecture, une diapositive se lit seule : elle porte ses phrases, pas des mots-clés, et reste sous 150 mots.
- Le contenu remplit la hauteur : le titre en haut, l'essentiel en bas, au-dessus du Pied de page. Un Schéma en deux flux ou une synthèse prend d'elle-même la hauteur qui reste sous le Bandeau.
- Un vide se comble par la disposition d'un Modèle ou par la variante d'un Composant, jamais par un texte plus gros ni par un décor.
- Projetée, la présentation perd ses Diapositives de format, qui demandent la densité lecture : chacune devient une Diapositive en aplat.

## Composants employés

Motif, Disque (photo de groupe, chiffre décisif, illustration), Couverture, Bandeau (conclusion), Surtitre, Équipe, Schéma (escalier, deux flux), Clavier, Aplat, Feuilles (feuille large), Panneau, Deux colonnes, Illustration, Étapes (affiche), Phrase-clé (seule), Métadonnées (en lignes), Grille (liste, synthèse), Puces, Chiffres clés, Références, Citation (affiche), Contact (en grand, en bandeau), Pied de page (diapositive).

## Interactivité

Aucune. Le PDF se lit seul : rien n'y dépend d'un clic, sauf les liens du Contact.

## Exemple

[`exemple.html`](exemple.html) : la présentation de Katalyx de décembre 2026, en douze diapositives et en densité lecture, avec les Composants et les Modèles du paquet. Aucun client n'y est nommé : les logos des Références sont factices, et la diapositive le dit. Les photos sont celles des trois associés, publiées avec leur accord : ensemble sur l'ouverture, en portraits sur la diapositive d'équipe. Les trois Claviers disent qui fait dans chaque format ; une seule illustration, `autonomie`, sur la diapositive en deux colonnes. Le paquet place chaque diapositive ; le CSS du document ne règle que l'illustration à côté de ses trois étapes et la note sous les logos factices. Rendu en CI par `pnpm exemples`.
