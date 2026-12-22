---
nom: Diapositive en aplat
statut: Prête
resume: La diapositive de base d'une présentation, moitié en aplat d'encre pour le titre, moitié sur le fond pour le contenu.
rendus: [diapo]
orange: —
---

# Diapositive en aplat

## Problème et usage

Une présentation projetée doit se lire de loin et se reconnaître comme Katalyx, sans décor : le titre de la diapositive dans un aplat d'encre, le contenu à côté, sur le fond. C'est la diapositive de base de la Forme présentation : ouverture d'une séance, chaque partie, chaque contenu en puces, en étapes ou en frise.

## Composition

- [Aplat](../composants/aplat.md) à gauche, qui porte en haut un [Surtitre](../composants/surtitre.md) (la séance, l'heure) et le titre de la diapositive (`h2`), douze mots au plus.
- Facultatif, en bas de l'Aplat : une [Illustration](../composants/illustration.md) du paquet (`data-k-illustration`), en trait blanc, qui dit l'idée de la diapositive. L'aplat ne reste plus noir et vide sous un titre court ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md), #127).
- À droite, sur le fond : des [Puces](../composants/puces.md), des [Étapes](../composants/etapes.md), une [Frise](../composants/frise.md), une [Grille](../composants/grille.md), un [Tableau](../composants/tableau.md) court ou des [Chiffres clés](../composants/chiffres-cles.md) : un seul Composant principal, et au besoin un repère court ([Métadonnées](../composants/metadonnees.md), [Contact](../composants/contact.md)).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, en bas à droite, sur le fond.

<!-- exemple diapositive-en-aplat:simple -->

<!-- exemple diapositive-en-aplat:illustree -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux colonnes : l'Aplat prend un peu plus du tiers de la largeur et toute la hauteur ; le Surtitre et le titre s'y posent **en haut**, là où la salle les voit par-dessus les têtes (#89). La colonne de droite reçoit une marge intérieure de `marge-page`. Cette grille s'écrit dans le document, avec des rôles : un Modèle n'a pas de code dans le paquet.
- Les tailles sont celles du rendu diapositive (titre de niveau 2 à 44 px, texte courant à 24 px, légende et cellule à 20 px ; en densité lecture, texte courant à 18 px, légende et cellule à 16 px), choisies par la feuille du paquet.
- **L'illustration de l'Aplat** : environ 190 px de côté (`diapo-aplat__dessin`), posée en bas de l'Aplat, sous le titre, par une marge haute automatique ; l'Aplat devient une colonne flexible. Son trait passe en `sur-aplat`, l'accent reste orange. Une illustration au plus. Sur l'ouverture d'une séance seulement, l'Aplat porte le [Motif](../composants/motif.md) dans son coin (`data-k-motif="coin"`) à la place de l'illustration ; jamais sur une diapositive de contenu (`motif-hors-place`).
- **Écran** : les diapositives s'empilent, chacune cernée d'un filet, à leur taille.
- Pas d'A4 : un document imprimé ouvre sur une [Première page](premiere-page.md).

## Impression

- Une diapositive est une page du PDF, de 960 × 540 pt (`pdf-format`), sans pied courant ; son Pied de page porte le numéro « n / N », écrit par katalyx-doc.
- Rien ne déborde : un contenu trop long bloque le rendu (`page-fixe-debordee`). Couper en deux diapositives plutôt que réduire le texte.

## Accessibilité

- Le titre de la diapositive est un `h2` sous le `h1` de la présentation : chaque diapositive devient un signet du PDF.
- L'ordre de lecture suit le DOM : surtitre, titre, contenu, pied.
- Le texte de l'Aplat tient le contraste `sur-aplat` sur `aplat` (paire déclarée).

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-aplat"` ; l'ouverture y porte le Motif dans son Aplat, la dernière diapositive une illustration.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, où quatre Aplats portent leur illustration.

## À faire / À éviter

- **À faire** · Reflex · relecture : tenir une diapositive en un titre et un seul Composant principal, plus au besoin un repère court (Métadonnées, Contact).
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : écrire plus de 50 mots sur une diapositive, ou plus de 150 en densité lecture.
- **À éviter** · Reflex · relecture : poser trois paragraphes de prose sur une diapositive, même courts ; `katalyx-doc` ne compte que les mots.
- **À éviter** · Reflex · katalyx-doc `diapo-monotone` : enchaîner plus de trois Diapositives en aplat.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer l'aplat de la diapositive en orange.
- **À faire** · Reflex · relecture `composant-hors-paquet` : écrire la grille de la diapositive avec les rôles, et prendre les Composants pour tout le reste.
- **À éviter** · Floor · katalyx-doc `page-fixe-debordee` : laisser un contenu dépasser du bas de la diapositive.
- **À faire** · Reflex · relecture : poser en bas de l'Aplat l'illustration qui dit l'idée de la diapositive, quand le titre laisse l'aplat vide.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser une seconde illustration dans le contenu de droite.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots ; couper la diapositive ou porter le détail dans le contenu.
