---
nom: Diapositive en feuilles
statut: Prête
resume: Trois idées de même rang en feuilles de papier superposées, sous un Bandeau, chacune avec sa conclusion.
rendus: [diapo]
orange: repère
---

# Diapositive en feuilles

## Problème et usage

Trois idées en trois colonnes de texte flottent au milieu du blanc, et rien ne dit ce qu'il faut en retenir. Ici, chacune est une feuille de papier, avec son numéro, son texte et sa conclusion sur l'encre, posée devant la précédente ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Pour trois causes, trois séances, trois questions. Quatre rubriques vont dans une [Grille](../composants/grille.md) en fiches, sur une [Diapositive pleine largeur](diapositive-pleine-largeur.md) ; une suite d'actions, dans une [Diapositive en aplat](diapositive-en-aplat.md).

## Composition

- Le fond de Pierre (`k-page--pierre`).
- Un [Bandeau](../composants/bandeau.md), avec un [Surtitre](../composants/surtitre.md) facultatif et le titre (`h2`), deux lignes au plus.
- Trois [Feuilles](../composants/feuilles.md).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo tout encre (`logo-encre`).

<!-- exemple diapositive-en-feuilles:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet passe le Bandeau à 290 px et pose les Feuilles dessus. Aucune règle CSS à écrire.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Un texte trop long pour sa feuille refuse le rendu, avec son passage (`page-fixe-debordee`).

## Accessibilité

- Le titre est un `h2`, celui de chaque feuille un `h3` ; la liste est ordonnée, et se lit dans l'ordre du DOM.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-feuilles"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : finir chaque feuille par ce que la salle doit en conclure.
- **À éviter** · Reflex · relecture : y mettre deux idées, ou quatre.
- **À faire** · Reflex · relecture : garder aux trois feuilles la même structure et une longueur voisine.
- **À éviter** · Reflex · katalyx-doc `diapo-monotone` : enchaîner trois Diapositives en feuilles.
