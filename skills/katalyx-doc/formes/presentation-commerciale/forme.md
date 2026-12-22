# Forme : présentation commerciale

Une présentation commerciale dit qui est Katalyx, ce que nous proposons, comment nous travaillons, ce que nous avons prouvé, et quelle est la suite. Elle est projetée en rendez-vous, mais surtout envoyée en PDF et lue seule : elle doit s'ouvrir fort, montrer ses preuves et finir sur un appel. Elle reprend les Modèles de diapositive de la [présentation](../presentation/forme.md), qui reste celle des séances (#98).

| | |
|---|---|
| Lecteur | le dirigeant qui reçoit le PDF après un premier échange, puis ceux à qui il le transmet |
| Registre | vouvoiement, « nous » pour Katalyx (règle `registre`) |
| Format | `data-k-format="presentation"` sur `<html>` : chaque `.k-page` est une diapositive de 960 × 540 pt ; katalyx-doc numérote « n / N » le pied de chaque diapositive, sauf la première |
| Densité | lecture par défaut : `data-k-densite="lecture"` sur `<html>`, à côté du format, une fois pour tout le document (texte courant à 18 px, légende et cellule à 16 px, titres inchangés). Retirer l'attribut quand la présentation est projetée dans une grande salle : elle reprend les tailles de la projection (24 px, 50 mots), et ses diapositives se coupent en conséquence |
| Modèles | Diapositive d'ouverture (`diapositive-d-ouverture`), Diapositive d'équipe (`diapositive-d-equipe`), Diapositive pleine largeur (`diapositive-pleine-largeur`), Diapositive de format (`diapositive-de-format`), Diapositive en deux colonnes (`diapositive-en-deux-colonnes`), Diapositive en une phrase (`diapositive-en-une-phrase`), en deux parties, Dernière page (`derniere-page`), en bandeau ; au besoin, Diapositive en aplat (`diapositive-en-aplat`) et Diapositive avec photo (`diapositive-avec-photo`) |
| Temps fort | l'ouverture, et elle seule (règle `temps-fort-unique`) : la dernière diapositive reste sobre |
| Références | les clients qui ont accepté de figurer dans un document transmis à des tiers, accord noté (`data-accord`) et vérifié par l'auteur avant l'envoi : c'est la seule exception à la règle « un document remis ne nomme que son client » |
| Images | seulement des photos de Katalyx ou de ses clients, avec leur accord (règle `photo-hors-katalyx`) ; jamais de banque d'images. L'équipe paraît en photo sur l'ouverture et en portraits sur la Diapositive d'équipe ; le Clavier montre qui fait dans chaque Diapositive de format. Un aplat qui ne porte qu'un titre reçoit l'illustration du paquet qui dit son idée (`data-k-illustration`), une au plus par diapositive |
| Motif | sur une ouverture sans photo, ou sur une dernière page sans bandeau (`data-k-motif`, règle `motif-hors-place`) ; jamais sous un texte ni à côté de la photo |
| Débordement | une diapositive qui déborde bloque le rendu (`page-fixe-debordee`), un titre de plus de douze mots aussi (`titre-diapo-long`) ; plus de 150 mots (50 sans la densité lecture), plus de trois diapositives du même Modèle à la suite, plus d'un Tableau pour trois diapositives ou plus d'un dessin sur une diapositive, illustrations et Claviers comptés ensemble, valent un avertissement (`diapo-dense`, `diapo-monotone`, `tableau-diapo`, `rangee-de-pictogrammes`) : couper ou alléger, jamais réduire le texte |

## Ordre des diapositives

Douze diapositives suffisent ; l'exemple les suit dans cet ordre.

1. **Ouverture** (Diapositive d'ouverture), le Temps fort : la Couverture, le titre qui dit ce que nous faisons pour le lecteur, le chapo, les formats en une ligne, et la photo réelle de l'équipe sur la moitié droite. Sans photo, le Motif à droite.
2. **Qui nous sommes** (Diapositive d'équipe) : d'où nous venons en trois courts paragraphes, la phrase à retenir en bas, et l'équipe en portraits.
3. **L'offre** (Diapositive pleine largeur) : le Schéma en escalier, une marche par format, l'axe qui dit qui fait, et le titre dans l'angle libre.
4. **Un format par diapositive** (Diapositive de format, trois au plus) : la promesse et le Clavier dans l'aplat, puis ce que le format apporte et qui fait, en trois colonnes. C'est la seule suite de trois diapositives du même Modèle.
5. **La méthode** (Diapositive pleine largeur) : le Schéma en deux flux, étiré dans la hauteur, puis sa conclusion dans un Aplat.
6. **Ce qu'elle change** (Diapositive en deux colonnes) : ce que l'équipe y gagne sur le fond ; ce qui reste quand nous partons sur l'aplat, avec une illustration.
7. **Les preuves** (Diapositive pleine largeur) : les Chiffres clés en affiche, une seule fois dans la présentation, un seul décisif ; dessous, les Références, logos des clients qui ont accepté d'y figurer.
8. **Les engagements** (Diapositive en une phrase, en deux parties) : une Citation signée sur l'aplat, trois engagements sur le fond.
9. **La synthèse** (Diapositive pleine largeur) : la Grille de synthèse, quel format pour quel besoin.
10. **L'appel à l'action** (Dernière page, en bandeau) : un titre qui dit la suite, trois étapes au plus, numérotées en grand, et le Contact en bandeau d'aplat en bas, aux liens réels. Ni X géant, ni aplat plein cadre.

Une Diapositive en une phrase est permise par partie, jamais deux à la suite. Chaque diapositive porte le Pied de page en variante diapositive (`k-pied--diapo`), sauf l'ouverture, qui a le logo de sa Couverture ; il se pose en dernier dans l'Équipe et dans le bandeau du Contact, logo blanc. L'aplat orange en fond de diapositive est banni (règle `aplat-orange-diapo`).

## Densité et mise en page

- En densité lecture, une diapositive se lit seule : elle porte ses phrases, pas des mots-clés, et reste sous 150 mots.
- Le contenu remplit la hauteur : le titre en haut, l'essentiel en bas, au-dessus du Pied de page. Un Schéma ou une synthèse s'étire (`align-self: stretch; display: grid` sur son conteneur).
- Un vide se comble par la disposition d'un Modèle ou par la variante d'un Composant, jamais par un texte plus gros ni par un décor.
- Projetée, la présentation perd ses trois Diapositives de format, qui demandent la densité lecture : chacune devient une Diapositive en aplat.

## Composants employés

Couverture, Motif (sans photo), Surtitre, Équipe, Schéma (escalier, deux flux), Clavier, Aplat, Illustration, Étapes (affiche), Phrase-clé (seule), Métadonnées (en lignes), Grille (liste, synthèse), Puces, Chiffres clés (affiche), Références, Citation (affiche), Contact (en grand, en bandeau), Pied de page (diapositive).

## Interactivité

Aucune. Le PDF se lit seul : rien n'y dépend d'un clic, sauf les liens du Contact.

## Exemple

[`exemple.html`](exemple.html) : la présentation de Katalyx de décembre 2026, en douze diapositives et en densité lecture, avec les Composants et les Modèles du paquet. Aucun client n'y est nommé : les logos des Références sont factices, et la diapositive le dit. Les photos sont celles des trois associés, publiées avec leur accord : ensemble sur l'ouverture, en portraits sur la diapositive d'équipe. Les trois Claviers disent qui fait dans chaque format ; une seule illustration, `autonomie`, sur la diapositive en deux colonnes. Son CSS ne pose que des grilles, des positions et des espacements par rôles. Rendu en CI par `pnpm exemples`.
