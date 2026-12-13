# Le thème de Produit se choisit sur l'appareil, Système par défaut

L'ADR 0002 réserve le thème sombre à Produit et le fait suivre le réglage du système. C'est tout ce que font aujourd'hui kstart, parkour, katapulse et le starter (une media query `prefers-color-scheme`). kpartners a un thème sombre, mais le force en clair. Or une personne qui travaille toute la journée dans un SaaS (la file du cold caller dans parkour) n'a aucun recours si son poste est réglé autrement qu'elle ne le veut pour cet outil.

**Tout Support Produit offre un choix du thème à trois valeurs : Système, Clair, Sombre.** Système est la valeur par défaut. Le choix est **mémorisé sur l'appareil**, jamais sur le compte : un cookie sur le web, `shared_preferences` sur Flutter. La même règle vaut pour les SaaS web et pour les apps Flutter.

Décidé au ticket [Choix du thème dans Produit](https://github.com/KatalyxOrg/katalyx-design/issues/18).

## Ce qui en découle

- **Les deux thèmes sont Reflex** pour tout Support Produit : un Support qui ne livre que le clair porte une Levée écrite.
- **Le choix se place dans le menu de l'utilisateur, au pied de la barre latérale**, sous forme d'un sélecteur à trois segments avec des libellés texte. Sur Flutter, le même sélecteur va dans l'écran du profil ou des réglages. Un Support qui a une page Préférences peut l'y montrer aussi, avec le même Composant.
- **`@katalyx/design/react` livre le Composant « Choix du thème » et sa mécanique** : la lecture du cookie pour que le serveur rende le bon thème dès le premier affichage, l'attribut posé sur `<html>`, et le repli sur `prefers-color-scheme` quand le choix est Système. Aucun Support ne réécrit la sienne. L'implémentation naît d'emblée dans le paquet, puisque parkour et le starter, tous deux Pilotes, en ont besoin (règle de l'ADR 0008).
- **Flutter** : `katalyx_design` livre `theme` et `darkTheme`, et l'app passe par `themeMode`. Tant que le paquet Dart n'existe pas (ADR 0007), kpartners écrit son choix à la main en suivant la Fiche.
- **Ce qui sort du Support reste clair**, quel que soit le choix : l'impression (`@media print`), les PDF et les e-mails. Le choix du thème ne s'applique qu'à l'écran.

## Pistes écartées

- **Le système seulement**, sans choix : c'est l'état actuel, sans recours pour qui veut un autre thème sur un seul outil.
- **Une bascule à deux états** (clair ou sombre) : une fois qu'on l'a touchée, on ne peut plus revenir au réglage du système.
- **Une icône soleil/lune dans l'en-tête** : un réflexe de template, qui ne montre pas l'état Système.
- **Mémoriser le choix sur le compte** : il faudrait un champ et une API dans chaque backend (kstart, parkour, kpartners), alors que le bon thème dépend souvent de l'appareil (un poste au bureau, un téléphone le soir).
- **`next-themes`** : le paquet ne dépend jamais de Next (ADR 0008).

## Conséquences

- kpartners réactive le thème sombre et le réglage du système (`main.dart` force aujourd'hui `Brightness.light`).
- Les SaaS issus du starter passent de la seule media query au Composant du paquet.
