---
nom: Diapositive en une phrase
statut: Prête
resume: Une diapositive qui ne porte qu'une phrase, dans un grand Disque orange, pour ce que la salle doit retenir.
rendus: [diapo]
orange: repère
---

# Diapositive en une phrase

## Problème et usage

Une séance a des moments où une seule idée doit rester : la règle à retenir, la conclusion d'une partie. Une diapositive chargée la noie. Celle-ci ne porte qu'une phrase, très grande, dans un Disque orange qui prend les trois quarts de la diapositive ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Elle s'impose après des pages denses.

Au plus une fois par partie.

## Composition

- Le fond d'encre (`k-page--encre`) et le [Motif](../composants/motif.md) (`data-k-motif`), posé en premier.
- Un [Disque](../composants/disque.md) en variante `k-disque--phrase`, qui contient un [Surtitre](../composants/surtitre.md) facultatif (« À retenir ») et la [Phrase-clé](../composants/phrase-cle.md) en affiche (`k-phrase--affiche`).
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo tout encre : il se pose sur l'orange, sous la phrase, jamais sur le X.
- Variante **en deux parties** : un [Panneau](../composants/panneau.md) (`k-page k-panneau`) dont le cadre d'encre porte une [Citation](../composants/citation.md) en affiche (`k-citation--affiche`), la phrase et sa source ; à droite, dans `k-panneau__contenu`, un titre (`h2`) et une [Grille](../composants/grille.md) en liste (`k-grille--liste`) de trois cellules au plus. Pour une phrase signée et ce qu'elle engage ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)). Sans Disque ni Motif.

<!-- exemple diapositive-en-une-phrase:simple -->

<!-- exemple diapositive-en-une-phrase:parties -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le paquet place le X, le Disque et la phrase, à 62 px, centrée en hauteur. Aucune règle CSS à écrire.
- En deux parties : le Panneau s'élargit à 740 px, la phrase au milieu et sa source en bas, et la bande orange le sépare de la liste. Aucune règle CSS à écrire.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Une phrase trop longue sort de son Disque et refuse le rendu (`page-fixe-debordee`) : la raccourcir, jamais réduire le corps.

## Accessibilité

- La phrase est du texte, dans un `h2` : elle reste un signet du PDF.
- `sur-accent` tient 4,5:1 sur `accent` (paire déclarée) ; le X et le Disque ne sont pas lus.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-en-une-phrase"`.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, en deux parties.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire une phrase de vingt mots au plus, qui se lit à voix haute.
- **À faire** · Floor · katalyx-doc `page-fixe-debordee` : raccourcir une phrase qui sort de son Disque.
- **À éviter** · Reflex · relecture : enchaîner deux Diapositives en une phrase.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : étendre l'orange au fond de la diapositive ; il s'arrête au Disque.
- **À éviter** · Reflex · relecture `titre-colore` : mettre un mot de la phrase en italique ou dans une autre couleur.
