---
nom: Schéma
identifiant: [k-schema]
statut: Prête
resume: Une idée qui se dessine plutôt qu'elle ne se lit, en HTML et en rôles, sans image : deux flux opposés, un axe entre deux pôles, ou un escalier d'offres.
rendus: [écran, A4, diapo]
orange: repère
lies: [Étapes, Figure, Comparaison, Grille]
---

# Schéma

## Usage

Montrer une idée dont la forme compte autant que les mots : une méthode où la formation descend de la direction au terrain pendant que les idées remontent, ou une offre rangée entre deux pôles (« vos équipes font », « nous faisons »). Quand chaque offre a besoin de quelques lignes, l'escalier les montre en trois marches. Une liste numérotée ou une phrase réduisent l'idée ; le Schéma la dessine. Passé en P1 quand la présentation commerciale en a eu besoin, après les formations (#90).

- Le Schéma est écrit en HTML, avec les rôles d'Éditorial : ses textes sont de vraies listes, aux tailles du rendu, que le lecteur d'écran lit dans l'ordre. Ce n'est ni une image ni un SVG à nommer.
- Une suite simple reste des [Étapes](etapes.md) ; des options à choisir, une [Comparaison](comparaison.md) ; une capture, une [Figure](figure.md).
- Trois cas seulement pour l'instant ; un autre cas vient avec le Support qui en a besoin.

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
  - `k-schema__repere` : un repère posé sur l'axe à `--k-position` (de `0%` à `100%`), un carré noir et son libellé dessous ; `k-schema__repere--accent` met le seul repère qui compte en grasse, et en orange (à l'encre sur Pierre).
- **Escalier** (`k-schema--escalier`) :
  - `k-schema__marches` : une `<ol>` de trois `k-schema__marche`, posées sur la même base, chacune plus haute que la précédente. La feuille donne le ton d'après le rang : `fond` cerné d'un filet `trait`, `fond-discret` (Pierre clair sur une diapositive), `aplat` ;
  - sur chaque marche : son numéro à la taille « affiche » du rendu (88 px en densité lecture), écrit par la feuille ; une mention facultative (`k-schema__mention`) ; le nom de l'offre (`k-schema__titre`, un `h3`) ; un paragraphe ; qui fait (`k-schema__qui`), sous un filet, la réponse en `<strong>` sur sa ligne ;
  - `k-schema__axe` : sous les marches, les deux pôles (`k-schema__pole`) et le filet qui les relie ;
  - `k-schema__tete`, facultatif : le surtitre et le titre de la diapositive, écrits dans le Schéma. La dernière marche monte alors à côté d'eux.

## Variantes

- `k-schema--flux` : deux flux opposés autour d'une pyramide de niveaux. Autant d'étapes dans chaque colonne que de niveaux : l'étape et son niveau se font face. Une étape plus longue agrandit surtout son niveau, et les autres dans une proportion limitée ; quand la hauteur le permet, les niveaux sont égaux. Au-delà de cinq niveaux, la pyramide redevient une pile droite, et une étape ne fait plus exactement face à son niveau que si les textes ont la même longueur.
- `k-schema--axe` : un axe entre deux pôles, de deux à cinq repères.
- `k-schema--escalier` : trois offres, de « vos équipes font » à « nous faisons ».
- `k-schema--escalier` avec `k-schema__tete` : le même, quand le titre de la diapositive tient dans les deux premières colonnes. Le Schéma est alors l'enfant direct de la diapositive, et la remplit.

<!-- exemple schema:flux -->

<!-- exemple schema:axe -->

<!-- exemple schema:escalier -->

<!-- exemple schema:escalier-titre -->

### Sur une diapositive

- **Deux flux** : le numéro de chaque étape est dans un disque orange de 44 px. Sous un Bandeau, le Schéma prend la hauteur jusqu'à la conclusion.
- **Escalier sous un [Bandeau](bandeau.md)** : les trois marches deviennent des feuilles superposées ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)), chacune devant la précédente, avec son ombre et son numéro dans un disque orange de 72 px à cheval sur le bord. L'axe et ses pôles restent dessous. C'est la disposition à prendre dans une présentation en densité lecture ; le titre va dans le Bandeau, pas dans `k-schema__tete`.
- **Sur l'encre**, la pyramide passe au papier et la troisième marche se cerne d'un filet.

<!-- exemple schema:escalier-devant -->

### L'aplat de l'escalier

Dans l'escalier, **l'aplat dit une progression** : du papier à l'encre, nous faisons de plus en plus. Il ne recommande rien. Dans une [Comparaison](comparaison.md), l'aplat dit au contraire « recommandé ». C'est le texte qui les distingue : l'escalier numérote ses marches et nomme ses deux pôles, la Comparaison écrit sa mention « Recommandée ». Pour laisser le lecteur choisir entre des offres, prendre ensuite la synthèse de la [Grille](grille.md), qui n'a aucun aplat.

## Comportement

Aucune interactivité. Un document continu rendu par `katalyx-doc` se replie à l'écran, sous 40 rem de large :

- les deux flux et les niveaux s'empilent sur une colonne, dans l'ordre du document ; les niveaux prennent toute la largeur, sans trapèze ; la colonne qui remonte se lit toujours de bas en haut ;
- les marches s'empilent dans leur ordre, le premier pôle au-dessus, le second dessous.

Une présentation ne se replie pas : la diapositive garde sa taille, donc sa disposition. Le Schéma n'a pas de rendu web.

## Impression

- Le Schéma ne se coupe jamais : `break-inside: avoid`.
- Il se lit en noir et blanc : flèches, libellés, numéros et pôles portent le sens, l'orange n'ajoute qu'un repère.
- Un texte ne sort jamais du trapèze de son niveau : il va à la ligne avant l'oblique, et la rangée grandit. En diapositive, des textes trop longs finissent par faire déborder la page, ce que `page-fixe-debordee` refuse. En projection, une étape de quinze mots tient sous un titre de deux lignes ; deux étapes de cette longueur face à deux niveaux différents n'y tiennent pas toujours.

## Rédaction

- **Règle** · Reflex · relecture : écrire le sens de chaque flux en toutes lettres (« La formation descend »), et les deux pôles d'un axe comme deux propositions opposées.
- **Règle** · Reflex · relecture : trois niveaux et trois étapes par flux au plus en diapositive, cinq repères au plus sur un axe.
- **Règle** · Reflex · relecture : un nom court au sommet de la pyramide (« Direction »), une précision de deux à quatre mots ; le nombre d'icônes dit un ordre de grandeur, pas un effectif.
- **Règle** · Reflex · relecture : sur une marche, un paragraphe de vingt-cinq mots au plus et une réponse à la même question, « Qui fait » ; avec ce texte, l'escalier demande la densité lecture.

## Accessibilité

- Des listes ordonnées : le lecteur d'écran annonce le rang de chaque étape et de chaque niveau, dans l'ordre du DOM, qui est l'ordre de lecture du PDF balisé (WCAG 1.3.2).
- Le sens ne passe pas par la couleur seule (WCAG 1.4.1) : les flèches et les libellés le disent, le repère orange est aussi en grasse ; sur Pierre, où l'orange ne tient pas 3:1, il est à l'encre.
- Les flèches, le filet et les carrés sont décoratifs : du contenu généré sans texte, que le lecteur d'écran ne lit pas. La rangée d'icônes d'un niveau est cachée (`aria-hidden`) : son nom et sa précision disent tout.
- L'escalier se lit sans la couleur ni la hauteur : ses numéros donnent l'ordre, ses deux pôles le sens.
- `sur-aplat` et `sur-aplat-secondaire` sur `aplat` tiennent 4,5:1, `texte` sur `fond-discret` et `texte-secondaire` sur `fond` aussi (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : dessiner une méthode en deux flux quand l'aller et le retour comptent autant l'un que l'autre.
- **À éviter** · Reflex · relecture : remplacer le Schéma par des Étapes en deux colonnes lues colonne par colonne, ambiguës dans l'ordre de lecture.
- **À faire** · Reflex · relecture : ranger des offres sur un axe entre deux pôles plutôt que de les décrire en une phrase.
- **À éviter** · Floor · lint `degrade-ou-halo` : peindre l'axe en dégradé d'un pôle à l'autre.
- **À éviter** · Reflex · lint `icone-sur-pastille` : poser une icône sur une pastille à chaque étape ou à chaque niveau.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : mettre un niveau, une marche ou une flèche en orange ; l'orange n'est qu'un repère de l'axe et le disque d'un numéro.
- **À faire** · Floor · test, relecture `ombre-editorial` : laisser l'ombre aux marches superposées d'une diapositive ; ailleurs, les marches sont côte à côte, sans ombre.
- **À faire** · Reflex · relecture : garder les trois tons de l'escalier, que la feuille pose.
- **À éviter** · Reflex · relecture : poser une marche sur un fond en `trait` : des puces orange y tomberaient à 2,16:1, sous le seuil de 3:1.

## Jetons consommés

`fond`, `ombre-recouvrement`, `sur-pierre-secondaire`, `sur-accent`, `fond-pierre-clair`, `fond-discret`, `aplat`, `sur-aplat`, `sur-aplat-secondaire`, `texte`, `texte-secondaire`, `trait`, `accent`, `police-titre`, `police-texte`, `graisse-normale`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `crenage-affiche`, `epaisseur-trait`, `epaisseur-indicateur`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `taille-cellule-a4`, `taille-cellule-diapo`, `taille-cellule-diapo-lecture`, `taille-cellule-ecran` (par `--k-rendu-cellule`), `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `taille-chiffre-a4`, `taille-chiffre-diapo`, `taille-chiffre-ecran` (par `--k-rendu-chiffre`), `taille-affiche-diapo-lecture` (par `--k-rendu-affiche`), `espace-1`, `espace-2`, `espace-3`, `espace-4`, `espace-5`, `espace-6`.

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

Un escalier : trois marches, puis les deux pôles de l'axe.

```html
<figure class="k-schema k-schema--escalier">
  <ol class="k-schema__marches">
    <li class="k-schema__marche">
      <p class="k-schema__mention" lang="en">Do it yourself</p>
      <h3 class="k-schema__titre">Former</h3>
      <p>Vos équipes apprennent à faire elles-mêmes, chacune sur ses vrais dossiers.</p>
      <p class="k-schema__qui"><strong>Qui fait : vos équipes.</strong> Formations de 4 h 30 à 2 jours.</p>
    </li>
    <li class="k-schema__marche">
      <p class="k-schema__mention" lang="en">Done with you</p>
      <h3 class="k-schema__titre">Faire avec vous</h3>
      <p>Vos équipes construisent leurs outils avec l'IA. Nous les rendons fiables.</p>
      <p class="k-schema__qui"><strong>Qui fait : vos équipes, avec nous.</strong> À temps partagé, sans engagement.</p>
    </li>
    <li class="k-schema__marche">
      <p class="k-schema__mention" lang="en">Done for you</p>
      <h3 class="k-schema__titre">Faire pour vous</h3>
      <p>Nous développons pour vous : agents sur mesure, logiciels métier, reprise ou refonte.</p>
      <p class="k-schema__qui"><strong>Qui fait : nous. Vous validez.</strong> Premier agent en 90 jours.</p>
    </li>
  </ol>
  <div class="k-schema__axe">
    <p class="k-schema__pole">Vos équipes font</p>
    <p class="k-schema__pole">Nous faisons</p>
  </div>
</figure>
```

Pour que la dernière marche monte à côté du titre, le Schéma est l'enfant direct de la diapositive, et porte son titre :

```html
<section class="k-page diapo-pleine" data-k-modele="diapositive-pleine-largeur">
  <figure class="k-schema k-schema--escalier">
    <header class="k-schema__tete">
      <p class="k-surtitre">Nos trois formats</p>
      <h2>Trois façons de travailler avec nous : vous choisissez qui fait</h2>
    </header>
    <ol class="k-schema__marches">…</ol>
    <div class="k-schema__axe">…</div>
  </figure>
  <footer class="k-pied k-pied--diapo">…</footer>
</section>
```
