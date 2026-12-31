---
nom: Diapositive de format
statut: Prête
resume: La diapositive d'une offre, son titre et le Clavier dans un aplat en haut, son détail et qui fait quoi sur une feuille large qui passe devant.
rendus: [diapo]
orange: repère
---

# Diapositive de format

## Problème et usage

Katalyx propose plusieurs formats de travail, et le lecteur les choisit sur une question : qui fait ? Une [Diapositive en aplat](diapositive-en-aplat.md) par offre répond en texte, et les offres se ressemblent. La Diapositive de format y répond d'abord par le [Clavier](../composants/clavier.md), puis donne le détail ([ADR 0020](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0020-les-presentations-ont-deux-exceptions-bornees.md), #134).

Une par offre, dans une présentation commerciale en densité lecture (`data-k-densite="lecture"`). **Deux à la suite au plus** : pour trois offres, la deuxième prend la [Diapositive en aplat](diapositive-en-aplat.md), son Clavier au bas du Panneau et son détail à côté. Son contenu ne tient pas aux tailles de la projection : dans une présentation projetée, garder la Diapositive en aplat.

## Composition

- Le fond de Pierre (`k-page--pierre`).
- En haut, un [Aplat](../composants/aplat.md) sur toute la largeur. À gauche, un [Surtitre](../composants/surtitre.md) (le numéro et le nom du format), le titre (`h2`, à 62 px) et un paragraphe. À droite, le [Clavier](../composants/clavier.md) dans l'état de l'offre.
- Dessous, une [feuille large](../composants/feuilles.md) (`k-feuilles--large`), devant l'Aplat. Elle porte d'abord une [Grille](../composants/grille.md) de trois colonnes : ce que l'offre comprend, un titre (`h3`), au besoin une mention au-dessus (`k-grille__mention`), et une ou deux phrases par colonne.
- Puis, sous un filet, des [Métadonnées](../composants/metadonnees.md), deux ou trois entrées alignées sur les colonnes : qui fait, et ce que le client garde.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo tout encre.

<!-- exemple diapositive-de-format:vos-equipes -->

<!-- exemple diapositive-de-format:partage -->

<!-- exemple diapositive-de-format:katalyx -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. L'Aplat fait 440 px de haut, et la feuille le recouvre d'une trentaine de pixels, avec son ombre. Le paquet place tout. Aucune règle CSS à écrire.
- **L'Aplat a deux colonnes** : le texte, puis 534 px pour le Clavier. Chacun garde la sienne, et le titre ne passe jamais sur le clavier. Il tient en trois lignes au plus : environ dix-huit signes par ligne.
- La Grille et les Métadonnées ont les mêmes trois colonnes, séparées de 20 px.
- Les tailles viennent de la feuille du paquet : le titre passe à 62 px parce qu'il accompagne un Clavier, le texte est à 20 px, l'intitulé des Métadonnées et la légende à 16 px.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Rien ne déborde : un détail trop long bloque le rendu (`page-fixe-debordee`). Deux ou trois lignes par colonne au plus, selon la longueur du titre.

## Accessibilité

- Le titre est un `h2` sous le `h1` de la présentation, malgré son corps de niveau 1 : chaque offre devient un signet du PDF. Les colonnes sont des `h3`.
- L'ordre de lecture suit le DOM : surtitre, titre, paragraphe, clavier et sa légende, colonnes, puis qui fait.
- Le Clavier est une image nommée, et les Métadonnées redisent en texte qui fait.

## Formes qui l'emploient

- Présentation commerciale : la première et la troisième offre, dans `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, où la page fixe porte `data-k-modele="diapositive-de-format"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : garder les mêmes parties d'une offre à l'autre (le Clavier, trois points, qui fait), même quand le Modèle change.
- **À éviter** · Reflex · relecture : montrer un état du Clavier que les Métadonnées contredisent.
- **À faire** · Reflex · relecture `composant-hors-paquet` : laisser la place et les tailles au paquet.
- **À éviter** · Reflex · katalyx-doc `diapo-monotone` : enchaîner trois Diapositives de format.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : ajouter une illustration à côté du Clavier.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots.
