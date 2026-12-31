---
nom: Diapositive illustrée
statut: Prête
resume: Une diapositive dont un Panneau porte une illustration du paquet dans un grand Disque, et l'autre côté le titre et le contenu.
rendus: [diapo]
orange: repère
---

# Diapositive illustrée

## Problème et usage

Une formation n'a pas toujours de photo à montrer, et une photo d'ambiance n'y a pas sa place. La Diapositive illustrée donne à une idée la place de cette photo : une [Illustration](../composants/illustration.md) de la bibliothèque du paquet, en grand, dans un Disque de 440 px ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Pour l'idée qui porte une partie. Une diapositive sur un outil montre sa capture, dans une [Diapositive de capture](diapositive-de-capture.md) ; une illustration ne dessine jamais une interface.

## Composition

- Un [Panneau](../composants/panneau.md) illustré (`k-page k-panneau k-panneau--illustre`), dont le cadre ne porte qu'un [Disque](../composants/disque.md) avec une seule Illustration (`data-k-illustration`).
- Dans son contenu : un [Surtitre](../composants/surtitre.md), le titre (`h2`), puis un seul Composant principal (des [Puces](../composants/puces.md), des [Étapes](../composants/etapes.md)) ou un court paragraphe.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo` : logo noir sur le papier, logo blanc quand le panneau d'encre est à droite.

<!-- exemple diapositive-illustree:gauche -->

<!-- exemple diapositive-illustree:droite -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place le panneau, à gauche ou à droite (`k-panneau--droite`), et le contenu, centré en hauteur. Aucune règle CSS à écrire.
- Le panneau est à l'encre, ou sur Pierre (`k-panneau--pierre`). Changer de côté et de ton d'une Diapositive illustrée à l'autre.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- L'illustration est un SVG vectoriel injecté en ligne : elle reste nette, son trait garde 4 px.

## Accessibilité

- Le titre est un `h2`, et l'ordre de lecture suit le DOM.
- L'illustration redit le texte : elle est décorative (`aria-hidden`), sauf si elle porte un `aria-label`.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-illustree"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : choisir une illustration qui dit l'idée du texte en face.
- **À éviter** · Reflex · relecture : poser une illustration en décor, ou une photo d'ambiance dans une formation.
- **À faire** · Reflex · relecture : changer de côté et de ton d'une Diapositive illustrée à l'autre.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser plus d'une illustration sur la diapositive.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : dessiner un SVG dans le document plutôt que prendre une illustration du paquet.
