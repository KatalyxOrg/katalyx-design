---
nom: Diapositive pleine largeur
statut: Prête
resume: Une diapositive au titre dans un Bandeau, et au contenu sur toute la largeur, pour ce qui a besoin de place.
rendus: [diapo]
orange: repère
---

# Diapositive pleine largeur

## Problème et usage

Une Frise, un Schéma, une Comparaison ou un Tableau sont serrés à côté d'un titre. Ici, le titre prend un Bandeau en haut, qui lui donne du poids sans remplir la page, et le contenu a toute la largeur dessous ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Elle revient dans les présentations : séances de formation et présentation commerciale.

## Composition

- Un [Bandeau](../composants/bandeau.md) : un [Surtitre](../composants/surtitre.md) facultatif, puis le titre (`h2`), deux lignes au plus.
- En dessous, un seul Composant principal : [Frise](../composants/frise.md), [Grille](../composants/grille.md) (en fiches pour quatre rubriques), [Comparaison](../composants/comparaison.md), [Schéma](../composants/schema.md), [Tableau](../composants/tableau.md), [Chiffres clés](../composants/chiffres-cles.md), [Références](../composants/references.md) ou [Figure](../composants/figure.md).
- Au besoin, une conclusion en bas (`k-bandeau k-bandeau--conclusion`).
- Sous le Bandeau, un escalier du [Schéma](../composants/schema.md) passe devant lui, en trois feuilles ; une [Comparaison](../composants/comparaison.md) met son option recommandée devant les autres.
- **Les preuves** : des [Chiffres clés](../composants/chiffres-cles.md) dont le décisif est dans un grand Disque orange. Le surtitre et le titre se posent alors directement sur la page, sans Bandeau, à gauche du Disque, et les [Références](../composants/references.md) dessous.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, avec son numéro : logo noir sur le papier, logo tout encre sur Pierre.

<!-- exemple diapositive-pleine-largeur:simple -->

<!-- exemple diapositive-pleine-largeur:fiches -->

<!-- exemple diapositive-pleine-largeur:preuves -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place le Bandeau, puis centre le contenu dans la hauteur qui reste, aux marges `marge-page`. Aucune règle CSS à écrire.
- Le fond est le papier ou Pierre (`k-page--pierre`) : alterner d'une diapositive à l'autre. Un Statut ne se pose pas sur Pierre.
- Une pyramide du Schéma ou une synthèse de la Grille prend d'elle-même la hauteur qui reste.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Un contenu qui passerait sous le Bandeau, le Pied de page ou la conclusion refuse le rendu (`page-fixe-debordee`).

## Accessibilité

- Le titre est un `h2` sous le `h1` de la présentation : chaque diapositive devient un signet du PDF.
- L'ordre de lecture suit le DOM : surtitre, titre, contenu, conclusion, pied.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-pleine-largeur"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`.

## À faire / À éviter

- **À faire** · Reflex · relecture : prendre la pleine largeur pour une Frise, un Schéma, une Comparaison, un Tableau, des Chiffres clés ou des Références.
- **À éviter** · Reflex · relecture : y poser trois paragraphes de prose sur toute la largeur, illisibles de loin.
- **À faire** · Reflex · katalyx-doc `diapo-monotone` : l'alterner avec les autres Modèles pour que le deck change de rythme.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : passer le Bandeau en orange.
