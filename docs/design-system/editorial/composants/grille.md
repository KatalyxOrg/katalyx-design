---
nom: Grille
identifiant: [k-grille]
statut: Prête
resume: Deux à quatre colonnes de contenu égales, sans cadre ni rayon ; en fiches numérotées ; en synthèse, trois colonnes aux lignes alignées.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Comparaison, Aplat, Schéma]
---

# Grille

## Usage

Poser côte à côte des blocs de même rang : trois raisons, quatre livrables, deux publics. La Grille range ; elle ne décore pas. Chaque cellule commence par un titre de niveau 3, suivi d'un court paragraphe ou de [Puces](puces.md).

- Pour opposer des options dont l'une est recommandée, prendre la [Comparaison](comparaison.md).
- Pour laisser le lecteur choisir entre trois offres, sans en recommander une, prendre la synthèse (`k-grille--synthese`), au besoin après l'escalier du [Schéma](schema.md) qui les a présentées.
- Pour une suite ordonnée, prendre les [Étapes](etapes.md).
- Pour des valeurs à comparer ligne à ligne, prendre le [Tableau](tableau.md).

## Anatomie

- `k-grille` : le conteneur, trois colonnes égales par défaut, écart `espace-5` entre les lignes et `espace-6` entre les colonnes.
- `k-grille__cellule` : une cellule, sans fond, sans filet, sans rayon ; son titre (`h3`) prend la taille du titre de niveau 3 du rendu. Une mention peut le précéder (« Parcours dirigeants »), en `texte-secondaire` : la tête et la mention de la synthèse (`k-grille__tete`, `k-grille__mention`).
- Dans la synthèse, chaque cellule a **quatre parties, toujours les quatre et dans cet ordre** :
  - `k-grille__tete` : le nom (`h3`), et au-dessus une mention facultative (`k-grille__mention`) ;
  - « Pour vous si » : un paragraphe, son début en `<strong>` ;
  - le contenu : des [Puces](puces.md) ;
  - `k-grille__resultat` : le résultat, en grasse sous un filet, après son intitulé (`k-grille__intitule`).

## Variantes

- `k-grille--2` : deux colonnes.
- `k-grille--4` : quatre colonnes, pour des cellules courtes (un titre, une phrase).
- `k-grille--fiches` : quatre rubriques sur du papier, deux par deux, chacune avec son numéro dans un disque orange de 66 px, sur une diapositive de Pierre ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Écrite en `<ol>`. Sans ombre : elles sont posées seules sur le fond.
- `k-grille--liste` : une seule colonne, un filet `trait` au-dessus de chaque cellule ; une liste courte (trois engagements) dans une colonne de diapositive ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)). Écrite en `<ul>`.
- `k-grille--synthese` : trois colonnes sur le fond, sous un filet épais, séparées par des filets `trait`, sans aucun aplat. Chaque partie s'aligne d'une colonne à l'autre, quelle que soit la longueur des textes. Écrite en `<ol>`, la Grille numérote ses offres, comme les marches de l'escalier ; en `<div>`, elle n'a pas de numéro. Sur une diapositive, ce numéro est dans un disque orange de 42 px ; sous un [Bandeau](bandeau.md), elle prend toute la hauteur, sans filet épais.
- Sans modificateur : trois colonnes.

<!-- exemple grille:simple -->

<!-- exemple grille:deux -->

<!-- exemple grille:quatre -->

<!-- exemple grille:fiches -->

<!-- exemple grille:liste -->

<!-- exemple grille:synthese -->

## Comportement

Aucune interactivité. Un document continu rendu par `katalyx-doc` (mémo, proposition) se replie à l'écran sous 40 rem de large : toutes les Grilles passent à une colonne, `k-grille--4` comprise, et un filet sépare les cellules empilées d'une synthèse. Une présentation ne se replie pas : la diapositive garde sa taille, donc ses colonnes. Sur le web, voir « Écran étroit ».

## Impression

- Une cellule ne se coupe jamais : `break-inside: avoid` sur `k-grille__cellule`.
- La synthèse ne se coupe jamais : ses lignes n'ont de sens qu'ensemble.
- La Grille garde son nombre de colonnes en A4 ; une rangée peut passer à la page suivante entière.

## Écran étroit

Sur le web, sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- `k-grille` et `k-grille--2` passent à une colonne, `k-grille--4` à deux.
- `k-grille--synthese` passe à une colonne ; un filet horizontal `trait` remplace les filets verticaux.
- L'écart entre les lignes reste `espace-5`.

## Rédaction

- **Règle** · Reflex · relecture : les titres des cellules sont de même nature et de même longueur (trois verbes, ou trois noms), pour se lire en parallèle.
- **Règle** · Reflex · relecture : une cellule tient en une idée ; au-delà de quatre lignes en A4, préférer une Section.
- **Règle** · Reflex · relecture : en synthèse, chaque partie répond à la même question dans les trois colonnes ; trois puces au plus par cellule. En diapositive, elle demande la densité lecture, et tient avec son titre en 150 mots (`diapo-dense`).

## Accessibilité

- En synthèse, une `<ol>` annonce le rang de chaque offre ; le numéro affiché est du contenu généré.
- L'ordre de lecture suit le DOM, cellule après cellule, de gauche à droite puis de haut en bas : c'est l'ordre du PDF balisé.
- Les titres de cellule sont de vrais `h3` sous le `h2` de la Section (`niveaux-de-titre`).
- La Grille ne porte aucun sens par sa seule disposition : chaque cellule se comprend seule.

## À faire / À éviter

- **À faire** · Reflex · relecture : garder des cellules de même longueur, pour que les colonnes s'alignent.
- **À éviter** · Reflex · relecture `kit-de-cartes` : poser une icône au-dessus de chaque titre, ou encadrer chaque cellule comme une carte.
- **À faire** · Reflex · relecture : prendre `k-grille--2` quand les cellules dépassent trois lignes en A4.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir ou ombrer une cellule pour la détacher.
- **À éviter** · Floor · test, relecture `filet-gauche-pastel` : marquer une cellule d'un filet gauche coloré.
- **À faire** · Reflex · relecture : dans une synthèse, donner la même place aux trois offres et laisser « Pour vous si » guider le choix.
- **À éviter** · Reflex · relecture : y poser une colonne en aplat, qui se lirait comme l'option recommandée d'une [Comparaison](comparaison.md).

## Jetons consommés

`fond`, `accent`, `sur-accent` (en fiches), `texte`, `texte-secondaire`, `trait`, `epaisseur-trait`, `epaisseur-indicateur`, `police-titre`, `graisse-normale`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `taille-chiffre-a4`, `taille-chiffre-diapo`, `taille-chiffre-ecran` (par `--k-rendu-chiffre`), `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-2`, `espace-3`, `espace-4`, `espace-5`, `espace-6`.

## Balisage

Chaque cellule commence par son titre ; la Grille n'a ni fond ni cadre.

```html
<div class="k-grille">
  <div class="k-grille__cellule">
    <h3>Une seule source</h3>
    <p>Le document est un HTML, lu à l'écran et imprimé en PDF.</p>
  </div>
  <div class="k-grille__cellule">
    <h3>Une seule chaîne</h3>
    <p>La commande du paquet rend chaque Forme.</p>
  </div>
  <div class="k-grille__cellule">
    <h3>Douze vérifications</h3>
    <p>Un document faux n'est jamais livré.</p>
  </div>
</div>

<div class="k-grille k-grille--2">…</div>
<div class="k-grille k-grille--4">…</div>
```

La synthèse : chaque cellule a ses quatre parties, dans le même ordre.

```html
<ol class="k-grille k-grille--synthese">
  <li class="k-grille__cellule">
    <div class="k-grille__tete">
      <p class="k-grille__mention" lang="en">Do it yourself</p>
      <h3>Former vos équipes à l'IA</h3>
    </div>
    <p><strong>Pour vous si</strong> vos équipes ont l'outil, mais pas encore la méthode.</p>
    <ul class="k-puces">
      <li>Dirigeants : gouvernance et règles d'usage</li>
      <li>Métiers : deux jours sur vos dossiers</li>
      <li>Développeurs : une méthode et ses garde-fous</li>
    </ul>
    <p class="k-grille__resultat"><span class="k-grille__intitule">Résultat</span> Des équipes autonomes, des usages mesurés à J+30</p>
  </li>
  <li class="k-grille__cellule">…</li>
  <li class="k-grille__cellule">…</li>
</ol>
```
