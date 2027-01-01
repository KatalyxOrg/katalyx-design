---
nom: Étapes
identifiant: [k-etapes]
statut: Prête
resume: Une suite ordonnée d'actions ou d'objectifs, chaque numéro dans un disque orange.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Puces, Frise, Section, Aplat]
---

# Étapes

## Usage

Donner un ordre qui compte : la démarche d'une proposition, les objectifs pédagogiques, les quatre éléments d'une bonne demande. Le numéro est à l'encre dans un disque orange, comme celui des [Feuilles](feuilles.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)), sur le `web` comme dans un document ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).

- Une liste sans ordre est une liste de [Puces](puces.md).
- Un déroulé avec des durées est une [Frise](frise.md).

## Anatomie

- `k-etapes` : la liste ordonnée (`<ol>`).
- Chaque `<li>` : une étape, précédée de son numéro dans un disque `accent` (32 px à l'écran et en A4, 1,85 fois son corps, celui du chapo, sur une diapositive), en Bricolage Grotesque extra-grasse, chiffres tabulaires. Le numéro vient d'un compteur CSS : l'ordre de la liste le donne.
- `k-etapes__titre` : le nom de l'étape, en grasse, sur sa propre ligne, suivi au besoin d'une phrase. À l'écran et en A4, il prend la police de titre au corps du chapo ; sur une diapositive, celle du titre de niveau 3 et son corps.

## Variantes

- `k-etapes--colonnes` : les étapes sur deux colonnes (des objectifs courts, une diapositive).
- `k-etapes--affiche` : deux à quatre étapes côte à côte, chacune sous son numéro dans un grand disque (120 px en densité lecture, 88 px en projection), et le titre au corps du titre de niveau 3. Pour la [Dernière page](../modeles/derniere-page.md) d'une présentation ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)).
- Sur un [Aplat](aplat.md), le disque reste orange.
- **Sur le web**, le numéro est dans un [Disque](disque.md) de 40 px, à gauche du titre. Trois étapes qui ont chacune leur photo réelle prennent un Disque de 96 px, « Étape 1 », à cheval sur le bas de la photo.

<!-- exemple etapes:simple -->

<!-- exemple etapes:colonnes -->

<!-- exemple etapes:affiche -->

<!-- exemple etapes:web -->

## Comportement

Aucune interactivité. Un document continu rendu par `katalyx-doc` passe à une seule colonne à l'écran, sous 40 rem de large. Une présentation ne se replie pas : la diapositive garde sa taille, donc ses colonnes. Sur le web, voir « Écran étroit ».

## Impression

- Une étape ne se coupe jamais : `break-inside: avoid` sur chaque `<li>`.
- La liste peut se couper entre deux étapes.

## Écran étroit

Sur le web, sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Une seule colonne, `k-etapes--colonnes` et `k-etapes--affiche` compris.
- Le Disque du numéro garde ses 40 px, et celui d'une photo ses 96 px ; le titre et sa phrase suivent la taille du texte courant web.

## Rédaction

- **Règle** · Reflex · relecture : chaque étape commence par un verbe à l'infinitif ou par un nom, de la même forme dans toute la liste.
- **Règle** · Reflex · relecture : sept étapes au plus ; au-delà, regrouper ou passer à des Sections.

## Accessibilité

- Une vraie liste ordonnée : le lecteur d'écran annonce le rang de chaque étape. Le numéro est du contenu généré, que le rang de la liste double.
- `sur-accent` sur `accent` tient 4,5:1 (paire déclarée).

## À faire / À éviter

- **À faire** · Reflex · relecture : laisser la liste numéroter, et écrire les étapes dans l'ordre où on les fait.
- **À éviter** · Reflex · relecture : écrire les numéros à la main dans le texte des étapes.
- **À faire** · Reflex · relecture : prendre `k-etapes--colonnes` pour des étapes courtes qui tiennent sur deux ou trois lignes.
- **À éviter** · Floor · test, relecture `rayon-editorial` : mettre le numéro dans un carré aux coins arrondis ; c'est un rond entier.
- **À éviter** · Floor · relecture `mono-decorative` : écrire les numéros en JetBrains Mono.

## Jetons consommés

`accent`, `sur-accent`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `crenage-titre`, `crenage-document`, `taille-affiche-diapo-lecture` (par `--k-rendu-affiche`), `taille-chapo-diapo`, `taille-chapo-diapo-lecture` (par `--k-rendu-chapo`), `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-2`, `espace-3`, `espace-5`, `espace-6`.

## Balisage

Le numéro n'est pas écrit : il est donné par la liste.

```html
<ol class="k-etapes k-etapes--colonnes">
  <li><strong class="k-etapes__titre">Le cadrage</strong> Un formulaire de dix minutes recense vos outils et vos questions.</li>
  <li><strong class="k-etapes__titre">La formation</strong> Les bases des outils, puis vos propres cas.</li>
</ol>
```
