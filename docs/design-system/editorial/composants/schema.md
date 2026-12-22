---
nom: Schéma
identifiant: [k-schema]
statut: Prête
resume: Une idée qui se dessine plutôt qu'elle ne se lit, en HTML et en rôles, sans image : deux flux opposés, ou un axe entre deux pôles.
rendus: [écran, A4, diapo]
orange: repère
lies: [Étapes, Figure, Comparaison]
---

# Schéma

## Usage

Montrer une idée dont la forme compte autant que les mots : une méthode où la formation descend de la direction au terrain pendant que les idées remontent, ou une offre rangée entre deux pôles (« vos équipes font », « nous faisons »). Une liste numérotée ou une phrase la réduisent ; le Schéma la dessine. Passé en P1 quand la présentation commerciale en a eu besoin, après les formations (#90).

- Le Schéma est écrit en HTML, avec les rôles d'Éditorial : ses textes sont de vraies listes, aux tailles du rendu, que le lecteur d'écran lit dans l'ordre. Ce n'est ni une image ni un SVG à nommer.
- Une suite simple reste des [Étapes](etapes.md) ; des options à choisir, une [Comparaison](comparaison.md) ; une capture, une [Figure](figure.md).
- Deux cas seulement pour l'instant ; un autre cas vient avec le Support qui en a besoin.

## Anatomie

- `k-schema` : le bloc, une `<figure>`, et sa légende facultative `k-schema__legende` (`<figcaption>`).
- **Deux flux opposés** (`k-schema--flux`) :
  - `k-schema__flux--descend` et `k-schema__flux--remonte` : les deux colonnes, chacune avec son sens écrit en clair (`k-schema__sens`, « La formation descend ») et ses étapes (`k-schema__etapes`, une `<ol>`). Chaque étape (`k-schema__etape`) a un filet `trait` au-dessus, son numéro en grand (au corps du chiffre clé du rendu), son nom en `k-schema__titre` et une ligne au corps de la cellule ;
  - `k-schema__niveaux` : la pyramide au milieu (`<ol>` de `k-schema__niveau`), du haut vers le bas, de plus en plus large, en aplat. Un niveau a son nom, une précision facultative (`k-schema__precision`) et une rangée d'icônes facultative (`data-k-personnes`) ;
  - une flèche par colonne, trait et pointe en `texte`, posée par la feuille : vers le bas contre la pyramide pour le flux qui descend, vers le haut pour celui qui remonte.
  - La colonne qui remonte s'écrit dans l'ordre où on la lit, du bas vers le haut : sa première étape (`start="4"` si la numérotation continue) se pose en bas, contre le dernier niveau.
  - `data-k-personnes="<nombre>"` sur un niveau : `katalyx-doc` y pose autant d'icônes `user` de [Lucide](../../socle/fondations/icones.md), de 1 à 10, pour dire la taille du niveau. Une autre valeur, ou le marqueur posé ailleurs, refuse le rendu. Le document ne dessine rien.
- **Axe entre deux pôles** (`k-schema--axe`) :
  - `k-schema__pole` : les deux libellés, aux deux bouts de l'axe, en grasse ;
  - `k-schema__reperes` : l'axe, un filet en `texte` à l'épaisseur `epaisseur-indicateur`, un trait à chaque bout ;
  - `k-schema__repere` : un repère posé sur l'axe à `--k-position` (de `0%` à `100%`), un carré noir et son libellé dessous ; `k-schema__repere--accent` met le seul repère qui compte en orange et en grasse.

## Variantes

- `k-schema--flux` : deux flux opposés autour d'une pyramide de niveaux. Autant d'étapes dans chaque colonne que de niveaux : l'étape et son niveau se font face. Au-delà de cinq niveaux, la pyramide redevient une pile droite.
- `k-schema--axe` : un axe entre deux pôles, de deux à cinq repères.

<!-- exemple schema:flux -->

<!-- exemple schema:axe -->

## Comportement

Aucune interactivité. À l'écran, sous 40 rem de large, dans un document qui n'est pas une présentation :

- les deux flux et les niveaux s'empilent sur une colonne, dans l'ordre du document ; les niveaux prennent toute la largeur, sans trapèze.

## Impression

- Le Schéma ne se coupe jamais : `break-inside: avoid`.
- Il se lit en noir et blanc : flèches, libellés et numéros portent le sens, l'orange n'ajoute qu'un repère.
- Un texte ne sort jamais du trapèze de son niveau : il va à la ligne avant l'oblique, et la rangée grandit. En diapositive, un nom trop long finit par faire déborder la page, ce que `page-fixe-debordee` refuse.

## Rédaction

- **Règle** · Reflex · relecture : écrire le sens de chaque flux en toutes lettres (« La formation descend »), et les deux pôles d'un axe comme deux propositions opposées.
- **Règle** · Reflex · relecture : trois niveaux et trois étapes par flux au plus en diapositive, cinq repères au plus sur un axe.
- **Règle** · Reflex · relecture : un nom court au sommet de la pyramide (« Direction »), une précision de deux à quatre mots ; le nombre d'icônes dit un ordre de grandeur, pas un effectif.

## Accessibilité

- Des listes ordonnées : le lecteur d'écran annonce le rang de chaque étape et de chaque niveau, dans l'ordre du DOM, qui est l'ordre de lecture du PDF balisé (WCAG 1.3.2).
- Le sens ne passe pas par la couleur seule (WCAG 1.4.1) : les flèches et les libellés le disent, le repère orange est aussi en grasse.
- Les flèches, le filet et les carrés sont décoratifs : du contenu généré sans texte, que le lecteur d'écran ne lit pas. La rangée d'icônes d'un niveau est cachée (`aria-hidden`) : son nom et sa précision disent tout.
- `sur-aplat` et `sur-aplat-secondaire` sur `aplat` tiennent 4,5:1, `texte-secondaire` sur `fond` aussi (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : dessiner une méthode en deux flux quand l'aller et le retour comptent autant l'un que l'autre.
- **À éviter** · Reflex · relecture : remplacer le Schéma par des Étapes en deux colonnes lues colonne par colonne, ambiguës dans l'ordre de lecture.
- **À faire** · Reflex · relecture : ranger des offres sur un axe entre deux pôles plutôt que de les décrire en une phrase.
- **À éviter** · Floor · lint `degrade-ou-halo` : peindre l'axe en dégradé d'un pôle à l'autre.
- **À éviter** · Floor · lint `icone-sur-pastille` : poser une icône sur une pastille à chaque étape ou à chaque niveau.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : mettre un niveau, une étape ou une flèche en orange ; l'orange n'est qu'un repère de l'axe.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `texte`, `texte-secondaire`, `trait`, `accent`, `police-titre`, `police-texte`, `graisse-normale`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `epaisseur-trait`, `epaisseur-indicateur`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `taille-cellule-a4`, `taille-cellule-diapo`, `taille-cellule-diapo-lecture`, `taille-cellule-ecran` (par `--k-rendu-cellule`), `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `taille-chiffre-a4`, `taille-chiffre-diapo`, `taille-chiffre-ecran` (par `--k-rendu-chiffre`), `espace-1`, `espace-2`, `espace-3`, `espace-4`, `espace-5`.

## Balisage

Deux flux opposés : la colonne qui remonte continue la numérotation par `start`, et s'écrit de bas en haut. La précision et les icônes d'un niveau sont facultatives : `<li class="k-schema__niveau">Direction</li>` suffit.

```html
<figure class="k-schema k-schema--flux">
  <div class="k-schema__flux k-schema__flux--descend">
    <p class="k-schema__sens">La formation descend</p>
    <ol class="k-schema__etapes">
      <li class="k-schema__etape"><strong class="k-schema__titre">Former la direction</strong> Vision, règles d'usage, priorités.</li>
      <li class="k-schema__etape"><strong class="k-schema__titre">Former les managers</strong> Le cap devient des usages.</li>
      <li class="k-schema__etape"><strong class="k-schema__titre">Former les équipes</strong> Chacun sur ses vrais dossiers.</li>
    </ol>
  </div>
  <ol class="k-schema__niveaux">
    <li class="k-schema__niveau" data-k-personnes="2">Direction <span class="k-schema__precision">Dirigeant, comité de direction</span></li>
    <li class="k-schema__niveau" data-k-personnes="5">Managers <span class="k-schema__precision">Responsables d'équipe</span></li>
    <li class="k-schema__niveau" data-k-personnes="9">Terrain <span class="k-schema__precision">Celles et ceux qui s'en servent</span></li>
  </ol>
  <div class="k-schema__flux k-schema__flux--remonte">
    <p class="k-schema__sens">Les idées remontent</p>
    <ol class="k-schema__etapes" start="4">
      <li class="k-schema__etape"><strong class="k-schema__titre">Le terrain a des idées</strong> Ce qui gagnerait à être outillé.</li>
      <li class="k-schema__etape"><strong class="k-schema__titre">Des produits internes</strong> Agents et outils métier.</li>
      <li class="k-schema__etape"><strong class="k-schema__titre">Un système assisté</strong> L'IA à chaque étage.</li>
    </ol>
  </div>
</figure>
```

Un axe entre deux pôles : chaque repère dit sa place sur l'axe.

```html
<figure class="k-schema k-schema--axe">
  <p class="k-schema__pole">Vos équipes font</p>
  <p class="k-schema__pole">Nous faisons</p>
  <ol class="k-schema__reperes">
    <li class="k-schema__repere" style="--k-position: 0%">Former</li>
    <li class="k-schema__repere k-schema__repere--accent" style="--k-position: 50%">Faire avec vous</li>
    <li class="k-schema__repere" style="--k-position: 100%">Faire pour vous</li>
  </ol>
  <figcaption class="k-schema__legende">De gauche à droite, vos équipes font de moins en moins elles-mêmes.</figcaption>
</figure>
```
