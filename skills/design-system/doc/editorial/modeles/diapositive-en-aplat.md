---
nom: Diapositive en aplat
statut: Prête
resume: La diapositive d'une liste : le titre et une illustration dans un Panneau à bord diagonal, le contenu à côté.
rendus: [diapo]
orange: repère
---

# Diapositive en aplat

## Problème et usage

Une liste de quatre à six étapes remplit une diapositive, et la salle ne sait plus où regarder. Ici, le titre et une illustration prennent un Panneau à bord diagonal, et la liste se lit à côté : elle garde un point d'entrée ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Pour les Étapes et les Puces d'une séance, et pour la dernière diapositive, ce que l'on remet. Trois idées de même rang vont dans une [Diapositive en feuilles](diapositive-en-feuilles.md) ; ce qui a besoin de largeur, dans une [Diapositive pleine largeur](diapositive-pleine-largeur.md).

## Composition

- Un [Panneau](../composants/panneau.md), posé sur la page fixe (`k-page k-panneau`). Son cadre porte un [Surtitre](../composants/surtitre.md), le titre (`h2`), douze mots au plus, et un [Disque](../composants/disque.md) avec une [Illustration](../composants/illustration.md), ou un paragraphe court.
- Dans son contenu, un seul Composant principal : des [Étapes](../composants/etapes.md), des [Puces](../composants/puces.md), un [Tableau](../composants/tableau.md) court ; et au besoin un repère ([Métadonnées](../composants/metadonnees.md), [Contact](../composants/contact.md)).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo noir, sur le papier.

<!-- exemple diapositive-en-aplat:etapes -->

<!-- exemple diapositive-en-aplat:pierre -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place le Panneau, sa bande et le contenu, centré en hauteur. Aucune règle CSS à écrire.
- **Le Panneau est à l'encre ou sur Pierre** (`k-panneau--pierre`) : alterner d'une diapositive à l'autre.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Un contenu trop long refuse le rendu (`page-fixe-debordee`). Couper en deux diapositives plutôt que réduire le texte.

## Accessibilité

- Le titre est un `h2` sous le `h1` de la présentation : chaque diapositive devient un signet du PDF.
- L'ordre de lecture suit le DOM : surtitre, titre, contenu, pied.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-aplat"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, pour la deuxième offre, avec un [Clavier](../composants/clavier.md) au bas du Panneau et une [Grille](../composants/grille.md) en liste à côté.

## À faire / À éviter

- **À faire** · Reflex · relecture : tenir une diapositive en un titre et un seul Composant principal, plus au besoin un repère court.
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : écrire plus de 50 mots sur une diapositive, ou plus de 150 en densité lecture.
- **À éviter** · Reflex · katalyx-doc `diapo-monotone` : enchaîner trois Diapositives en aplat.
- **À faire** · Reflex · relecture : poser dans le Disque l'illustration qui dit l'idée de la diapositive, quand le titre laisse le Panneau vide.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser une seconde illustration dans le contenu.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le Panneau en orange.
