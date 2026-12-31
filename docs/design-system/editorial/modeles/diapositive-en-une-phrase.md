---
nom: Diapositive en une phrase
statut: Prête
resume: Une diapositive qui ne porte qu'une phrase, au corps d'un titre, pour ce que la salle doit retenir.
rendus: [diapo]
orange: —
---

# Diapositive en une phrase

## Problème et usage

Une séance a des moments où une seule idée doit rester : la règle à retenir, la conclusion d'une partie. Une diapositive chargée la noie. Celle-ci ne porte qu'une phrase, très grande, sur le fond (emprunt à la direction « Lettre », ADR 0004).

Elle revient dans la Forme présentation, au plus une fois par partie.

Sa variante **sur aplat** pose la phrase sur un aplat d'encre plein cadre : elle fait l'alternance du clair et du sombre dans un deck tout en papier (#96). Ce n'est pas un Temps fort : ni X géant, ni photo.

## Composition

- [Phrase-clé](../composants/phrase-cle.md) en variante `k-phrase--affiche` : la phrase seule, au corps du titre de niveau 1 du rendu.
- Un [Surtitre](../composants/surtitre.md) facultatif au-dessus (la séance, la partie).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`.
- Le [Motif](../composants/motif.md), facultatif, dans le coin (`data-k-motif="coin"`), à l'opposé de la phrase : la phrase-clé est l'un des quatre endroits où il paraît.
- Variante sur aplat : un [Aplat](../composants/aplat.md) qui remplit la page fixe porte le Surtitre, la Phrase-clé et le Pied de page, au logo blanc.

- Variante **en deux parties** : l'Aplat ne prend que la gauche et porte une [Citation](../composants/citation.md) en affiche (`k-citation--affiche`), la phrase et sa source ; à droite, sur le fond, un Surtitre, un titre (`h2`) et une liste courte, une [Grille](../composants/grille.md) en liste (`k-grille--liste`) de trois cellules au plus. Pour une phrase signée et ce qu'elle engage ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)). Ni Motif, ni illustration : les deux parties prennent toute la place.

<!-- exemple diapositive-en-une-phrase:simple -->

<!-- exemple diapositive-en-une-phrase:aplat -->

<!-- exemple diapositive-en-une-phrase:parties -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. La phrase est alignée à gauche, centrée en hauteur, avec une marge intérieure de `marge-page` ; cette disposition s'écrit dans le document, avec des rôles.
- Avec le Motif dans le coin, la phrase se limite aux deux tiers de la largeur, et le Pied de page passe à gauche : le Motif ne passe jamais sous un texte.
- En deux parties : l'Aplat prend 58 % de la largeur et toute la hauteur, la phrase au milieu et sa source en bas ; la liste est centrée dans la hauteur qui reste sous son titre, avec le Pied de page à sa place, logo noir.
- Sur le fond papier, ou, dans la variante sur aplat, sur l'aplat d'encre plein cadre (paire `sur-aplat` sur `aplat`) ; jamais en aplat orange.
- **Écran** : les diapositives s'empilent, à leur taille.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`), sans pied courant ; son Pied de page porte le numéro « n / N », écrit par katalyx-doc.
- Une phrase trop longue déborde et bloque le rendu (`page-fixe-debordee`) : la raccourcir, jamais réduire le corps.

## Accessibilité

- La phrase est du texte, pas une image ; si la diapositive n'a pas d'autre titre, la phrase est dans un `h2`, pour rester un signet du PDF.
- La taille et la graisse portent l'emphase ; aucun mot n'est mis en couleur.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-une-phrase"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, en deux parties.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire une phrase de vingt mots au plus, qui se lit à voix haute.
- **À faire** · Reflex · relecture : poser au plus une Diapositive en une phrase sur aplat par partie, pour alterner le clair et le sombre.
- **À éviter** · Reflex · relecture : poser à droite, dans la variante en deux parties, un contenu qui demande plus de place que la phrase ; une [Diapositive en aplat](diapositive-en-aplat.md) lui convient mieux.
- **À éviter** · Reflex · relecture : enchaîner deux Diapositives en une phrase, sur le fond ou sur aplat.
- **À éviter** · Floor · relecture `temps-fort-unique` : poser le X géant ou une photo sur la variante sur aplat, qui n'est pas un Temps fort.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser la phrase sur un aplat orange (la diapositive « partage coupé », écartée).
- **À faire** · Floor · relecture `temps-fort-unique` : garder le Temps fort de la présentation pour une seule diapositive.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot de la phrase en orange ou en italique.
