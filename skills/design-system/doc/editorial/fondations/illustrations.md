---
nom: Illustrations
statut: Prête
resume: La bibliothèque fermée d'illustrations des présentations, sa grammaire de trait et les règles qui la bornent.
---

# Illustrations

## Rôle

Les Illustrations fixent la **bibliothèque fermée** de dessins que les présentations, et la couverture d'un document A4, peuvent porter ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md)). Ce sont des SVG versionnés dans le paquet, comme les logos (`@katalyx/design/illustrations/<nom>.svg`). Un document les pose par leur nom, `data-k-illustration="<nom>"`, et `katalyx-doc` les injecte en ligne : le Composant [Illustration](../composants/illustration.md) en donne le balisage et la couleur.

- **Une diapositive, ou la couverture d'un A4.** Dans un A4, l'illustration se pose dans le Disque de la [Première page](../modeles/premiere-page.md), et là seulement ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) : `katalyx-doc` refuse le rendu ailleurs. Elle est interdite sur katalyx.fr, dans Produit et dans les e-mails ; un nouveau Support ne s'y ajoute que par une décision écrite.
- **Une bibliothèque fermée.** Un document ne dessine jamais son propre SVG : une illustration s'ajoute au paquet par PR, quand un Support en a besoin, dans la grammaire ci-dessous. Celle qu'une seule présentation demande y entre aussi, puisqu'elle ne peut pas vivre ailleurs.
- **Un seul dessin est en volume, et ce n'est pas une illustration** : le [Clavier](../composants/clavier.md), qui montre qui fait le travail dans une présentation commerciale. Il est généré, a ses propres règles, et n'ouvre pas de famille d'illustrations en volume ([ADR 0020](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0020-les-presentations-ont-deux-exceptions-bornees.md)).
- **C'est la porte 80 de Hallmark (« l'illustration dessinée »), assumée** comme une décision d'identité, et bornée par les règles de cette Fiche. Une rangée de pictogrammes reste refusée (porte 3, le kit de cartes).

La Fondation ne fixe pas les photos : une photo réelle de Katalyx se pose dans une [Figure](../composants/figure.md), et une capture du vrai outil aussi.

## Règles

- **Règle** · Floor · relecture : une illustration ne paraît que dans une présentation (`data-k-format="presentation"`) ou sur la couverture d'un A4 ; jamais sur une autre page d'un A4, sur katalyx.fr, dans Produit ou dans un e-mail.
- **Règle** · Reflex · relecture `composant-hors-paquet` : une illustration vient de la bibliothèque du paquet, posée par son nom ; un document ne dessine pas son propre SVG.
- **Règle** · Reflex · katalyx-doc `rangee-de-pictogrammes` : une diapositive porte une illustration au plus ; un Clavier compte comme une illustration.
- **Règle** · Reflex · relecture : une illustration dit une idée du texte de sa diapositive ; elle n'est jamais un décor.
- **Règle** · Reflex · relecture : une illustration ne remplace jamais une capture du vrai outil (« montrer, ne pas décrire ») ; elle ne dessine ni interface, ni fenêtre de navigateur, ni écran.
- **Règle** · Reflex · relecture : une illustration se pose dans un [Disque](../composants/disque.md), dont elle prend les trois cinquièmes ; en grand (440 px) sur une Diapositive illustrée, en petit (270 px) au bas d'un Panneau, ou au centre du X sur une ouverture ou une couverture A4 sans photo.

## Échelle ou valeurs

### La grammaire

La grammaire est celle de [Lucide](../../socle/fondations/icones.md), notre seul jeu d'icônes, à l'échelle d'une diapositive :

- **un carré de 200** (`viewBox="0 0 200 200"`), que le dessin remplit : il occupe son carré, pas une bande au milieu ;
- **un trait de 4 px à la taille d'affichage**, quelle que soit la taille de l'illustration : la feuille pose `vector-effect: non-scaling-stroke` sur chaque forme ;
- **les extrémités et les jointures arrondies** (`round`) : à 4 px, la différence avec des extrémités carrées ne se voit pas, et Lucide les arrondit ;
- **`currentColor`** pour le trait et pour les formes pleines (`plein`) : `texte` sur le papier et dans un Disque, `sur-aplat` sur l'aplat ;
- **un seul accent orange**, un disque ou un carré plein, sans trait (`accent`) ;
- **ni texte, ni dégradé, ni ombre, ni filtre, ni image** dans le dessin ; le Disque qui le porte est un Composant, pas une pastille du dessin.

### Le contrat de format

Chaque fichier de `assets/illustrations/` suit ce contrat, que `pnpm design:tokens` contrôle avant de copier la bibliothèque dans le paquet (`chaine/illustrations.ts`), et qu'un test garde pour chaque dessin :

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 134h176"/>
  <circle class="plein" cx="40" cy="134" r="10"/>
  <circle class="accent" cx="170" cy="134" r="13"/>
</svg>
```

- La racine est exactement celle-ci, sans `width`, `height`, `style`, `id` ni `<defs>`.
- Les formes n'ont aucun attribut de couleur (`fill`, `stroke`, `color`, `style`, `opacity`) ni d'`id`. Deux classes seulement : `accent` (un seul élément) et `plein`.
- Pas de `<text>`, de dégradé, de filtre ni d'image.
- Le nom du fichier est en kebab-case : c'est le nom donné à `data-k-illustration`.

### La liste fermée

| Nom | Ce qu'elle dit |
|---|---|
| `conversation-saturee` | une conversation trop longue, où l'agent perd le fil : la première consigne déborde du contexte |
| `besoin-flou` | un besoin jamais écrit, précisé à coups de corrections : un chemin qui tourne autour du but |
| `sans-filet` | ni versions ni tests, la casse se voit trop tard : un bloc tombe d'un fil, sans filet |
| `branches` | une branche part de la version principale et y revient : les branches et le merge de Git |
| `trois-conversations` | trois conversations séparées, chacune son rôle : cadrer, livrer, corriger |
| `tests` | les tests comme boussole : une liste de vérifications, la suivante à cocher |
| `glossaire` | un vocabulaire partagé, écrit dans le projet : un livre de termes, un terme repéré |
| `chef-de-produit` | vous décidez, l'agent exécute : un chemin parcouru pas à pas jusqu'au drapeau |
| `tranche-verticale` | chaque ticket livre un morceau utilisable de bout en bout : une tranche qui traverse toutes les couches |
| `industrie-et-code` | des industriels et des développeurs : une usine dont la façade porte le chevron du code |
| `taches-automatisees` | l'IA prend ce qui ne demande pas un humain : un tapis qui emporte relances, comptes rendus et recherches |
| `autonomie` | ensuite, vous poursuivez seuls : des marches gravies, une flèche qui part plus loin |
| `engagements` | des engagements tenus à chaque projet : un document scellé |

Un nom inconnu refuse le rendu : `katalyx-doc` donne alors la liste des noms du paquet.

## Accessibilité

- Une illustration qui redit ce que le texte dit déjà est **décorative** : `katalyx-doc` la marque `aria-hidden="true"`, et un lecteur d'écran ne la lit pas. C'est le cas ordinaire.
- Une illustration qui porte une information que le texte n'a pas reçoit un nom : l'élément source porte `aria-label="…"`, et `katalyx-doc` en fait une image nommée (`role="img"`). Mieux vaut d'abord écrire cette information dans le texte.
- Le trait tient le contraste d'un élément non textuel (3:1, WCAG 1.4.11) : `texte` sur `fond`, `sur-aplat` sur `aplat`, deux paires déclarées. L'accent orange ne porte jamais seul une information.

## À faire / À éviter

- **À faire** · Reflex · katalyx-doc `rangee-de-pictogrammes` : dire trois idées par une seule illustration et des Étapes numérotées.
- **À éviter** · Reflex · katalyx-doc `rangee-de-pictogrammes` : poser trois colonnes égales, chacune sous son pictogramme (le trio illustré, porte 3 de Hallmark).
- **À faire** · Reflex · relecture : montrer la capture du vrai outil, dans une Figure, quand la diapositive parle de l'outil.
- **À éviter** · Reflex · relecture : dessiner une fenêtre de navigateur ou une interface à la place de la capture.
- **À faire** · Reflex · relecture `composant-hors-paquet` : demander une illustration par PR sur katalyx-design quand la bibliothèque n'a pas celle qu'il faut.
- **À éviter** · Reflex · relecture `composant-hors-paquet` : dessiner un SVG dans le document.
- **À faire** · Floor · relecture : garder les illustrations aux présentations et à la couverture d'un A4.
- **À éviter** · Floor · relecture : poser une illustration sur katalyx.fr, dans Produit, dans un e-mail ou sur une page intérieure d'un A4.

## Jetons

Les illustrations ne définissent aucun jeton : leur couleur suit les rôles d'Éditorial par `currentColor`, posés par la feuille du Composant [Illustration](../composants/illustration.md) (`texte`, `sur-aplat`, `accent`). Leur taille est celle que la disposition du Modèle leur donne ; le trait reste de 4 px.
