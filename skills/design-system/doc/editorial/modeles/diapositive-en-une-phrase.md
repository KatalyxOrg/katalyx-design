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

## Composition

- [Phrase-clé](../composants/phrase-cle.md) en variante `k-phrase--affiche` : la phrase seule, au corps du titre de niveau 1 du rendu.
- Un [Surtitre](../composants/surtitre.md) facultatif au-dessus (la séance, la partie).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`.

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. La phrase est alignée à gauche, centrée en hauteur, avec une marge intérieure de `marge-page` ; cette disposition s'écrit dans le document, avec des rôles.
- Sur le fond, jamais en aplat orange ; le fond reste celui du papier.
- **Écran** : les diapositives s'empilent, à leur taille.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`), sans pied courant ; son Pied de page porte le numéro « n / N », écrit par katalyx-doc.
- Une phrase trop longue déborde et bloque le rendu (`page-fixe-debordee`) : la raccourcir, jamais réduire le corps.

## Accessibilité

- La phrase est du texte, pas une image ; si la diapositive n'a pas d'autre titre, la phrase est dans un `h2`, pour rester un signet du PDF.
- La taille et la graisse portent l'emphase ; aucun mot n'est mis en couleur.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-une-phrase"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire une phrase de vingt mots au plus, qui se lit à voix haute.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser la phrase sur un aplat orange (la diapositive « partage coupé », écartée).
- **À faire** · Floor · relecture `temps-fort-unique` : garder le Temps fort de la présentation pour une seule diapositive.
- **À éviter** · Floor · relecture `titre-colore` : mettre un mot de la phrase en orange ou en italique.
