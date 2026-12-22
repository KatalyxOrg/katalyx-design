---
nom: Grille
identifiant: [k-grille]
statut: Prête
resume: Deux à quatre colonnes de contenu égales, sans cadre ni rayon.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Comparaison, Aplat]
---

# Grille

## Usage

Poser côte à côte des blocs de même rang : trois raisons, quatre livrables, deux publics. La Grille range ; elle ne décore pas. Chaque cellule commence par un titre de niveau 3, suivi d'un court paragraphe ou de [Puces](puces.md).

- Pour opposer des options dont l'une est recommandée, prendre la [Comparaison](comparaison.md).
- Pour une suite ordonnée, prendre les [Étapes](etapes.md).
- Pour des valeurs à comparer ligne à ligne, prendre le [Tableau](tableau.md).

## Anatomie

- `k-grille` : le conteneur, trois colonnes égales par défaut, écart `espace-5` entre les lignes et `espace-6` entre les colonnes.
- `k-grille__cellule` : une cellule, sans fond, sans filet, sans rayon ; son titre (`h3`) prend la taille du titre de niveau 3 du rendu.

## Variantes

- `k-grille--2` : deux colonnes.
- `k-grille--4` : quatre colonnes, pour des cellules courtes (un titre, une phrase).
- Sans modificateur : trois colonnes.

<!-- exemple grille:simple -->

<!-- exemple grille:deux -->

<!-- exemple grille:quatre -->

## Comportement

Aucune interactivité. À l'écran, sous 40 rem de large, la Grille passe à une colonne.

## Impression

- Une cellule ne se coupe jamais : `break-inside: avoid` sur `k-grille__cellule`.
- La Grille garde son nombre de colonnes en A4 ; une rangée peut passer à la page suivante entière.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- `k-grille` et `k-grille--2` passent à une colonne, `k-grille--4` à deux.
- L'écart entre les lignes reste `espace-5`.

## Rédaction

- **Règle** · Reflex · relecture : les titres des cellules sont de même nature et de même longueur (trois verbes, ou trois noms), pour se lire en parallèle.
- **Règle** · Reflex · relecture : une cellule tient en une idée ; au-delà de quatre lignes en A4, préférer une Section.

## Accessibilité

- L'ordre de lecture suit le DOM, cellule après cellule, de gauche à droite puis de haut en bas : c'est l'ordre du PDF balisé.
- Les titres de cellule sont de vrais `h3` sous le `h2` de la Section (`niveaux-de-titre`).
- La Grille ne porte aucun sens par sa seule disposition : chaque cellule se comprend seule.

## À faire / À éviter

- **À faire** · Reflex · relecture : garder des cellules de même longueur, pour que les colonnes s'alignent.
- **À éviter** · Floor · relecture `kit-de-cartes` : poser une icône au-dessus de chaque titre, ou encadrer chaque cellule comme une carte.
- **À faire** · Reflex · relecture : prendre `k-grille--2` quand les cellules dépassent trois lignes en A4.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir ou ombrer une cellule pour la détacher.
- **À éviter** · Floor · test, relecture `filet-gauche-pastel` : marquer une cellule d'un filet gauche coloré.

## Jetons consommés

`police-titre`, `graisse-grasse`, `interligne-titre`, `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-2`, `espace-5`, `espace-6`.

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
