---
nom: Barres
identifiant: [k-barres]
statut: Prête
resume: Des valeurs comparées d'un coup d'œil, une barre horizontale par valeur, sa valeur écrite à côté.
rendus: [écran, A4, diapo, web]
orange: chiffre
lies: [Chiffres clés, Tableau, Figure]
---

# Barres

## Usage

Comparer quelques valeurs de même nature d'un coup d'œil : le temps passé sur une tâche avant et après une formation (le rapport J+30 de katalyx.fr), une dette relevée dans trois Supports, la part de chaque poste d'un budget. Les Barres sont entrées au deuxième Support (#109) : katalyx.fr et les rapports de `katalyx-doc` en avaient besoin.

- Deux à sept barres. Une seule valeur se dit par un [Chiffre clé](chiffres-cles.md) ; au-delà de sept, ou quand chaque valeur demande une explication, un [Tableau](tableau.md).
- Les barres comparent des valeurs d'une même unité, sur un axe qui part de zéro : une barre tronquée ment sur l'écart.
- Ce n'est pas un graphique libre : ni secteurs, ni courbes, ni axe gradué. Un schéma vient d'une [Figure](figure.md) ou d'un [Schéma](schema.md).

## Anatomie

- `k-barres` : la figure, un `<figure>`.
- `k-barres__titre` : ce que les barres comparent, avec l'unité (« Temps passé sur la tâche, en minutes »), en Bricolage Grotesque au corps du titre de niveau 3 du rendu.
- `k-barres__liste` : un `<ul>` sans puce, une ligne par valeur, dans l'ordre que le titre annonce.
- `k-barres__ligne` : une valeur (`<li>`), en grille de trois colonnes : libellé, piste, valeur.
- `k-barres__libelle` : ce que mesure la barre (« Avant », « parkour »).
- `k-barres__piste` : la piste, sur `fond-pierre-clair` à l'écran et en A4, `fond-discret` ailleurs, `aria-hidden="true"`. Elle porte la barre `k-barres__barre`, en `aplat`, dont la longueur est la part de la valeur sur le maximum de l'axe : `style="--k-part: 0.62"`.
- `k-barres__valeur` : la valeur écrite, en grasse et en chiffres tabulaires, avec son unité.
- `k-barres__legende` : la source ou la condition de la mesure, un `<figcaption>` au corps de la légende, en `texte-secondaire`.

## Variantes

- `k-barres__ligne--decisive` : la barre que le lecteur doit retenir, en `accent` ; une seule par Barres, et aucune si la page a déjà un chiffre décisif (`chiffre-decisif-unique`). Les autres restent à l'encre.
- Sans ligne décisive : toutes les barres à l'encre.

<!-- exemple barres:simple -->

## Comportement

Aucune interactivité. Sur le web, et seulement là, les barres croissent une fois de zéro à leur longueur quand la figure entre dans la vue, en `duree-lente` sur `courbe-entree` ; en mouvement réduit, elles sont posées d'emblée. La feuille de `katalyx-doc` n'anime rien.

## Impression

- Les Barres ne se coupent jamais : `break-inside: avoid`.
- La barre et la piste s'impriment (`print-color-adjust: exact`) ; en noir et blanc, la barre reste plus sombre que sa piste, et la valeur écrite garde le sens.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le libellé passe au-dessus de sa piste ; la piste et la valeur restent sur la même ligne.
- La piste prend toute la largeur restante : aucune largeur fixe, la page ne défile jamais à l'horizontale.

## Rédaction

- **Règle** · Reflex · relecture : le titre dit ce qui est comparé et l'unité ; la valeur répète l'unité (« 45 min »).
- **Règle** · Floor · relecture `rien-d-invente` : chaque valeur est mesurée, et sa source est dans la légende ; une valeur d'exemple porte une [Étiquette](etiquette.md) « Exemple ».
- **Règle** · Reflex · relecture : `--k-part` est la valeur divisée par le maximum de l'axe, qui part de zéro ; le maximum est la plus grande valeur, sauf si le titre en nomme un autre (« sur 100 »).

## Accessibilité

- La valeur est du texte, dans la même ligne que son libellé : la piste est décorative (`aria-hidden="true"`), rien ne se lit par la longueur seule.
- La barre décisive n'est pas dite par la couleur seule : la phrase qui précède ou la légende la nomme.
- `aplat` et `accent` tiennent 3:1 sur `fond-discret` et sur `fond-pierre-clair`, le seuil d'un élément graphique (WCAG 1.4.11).

## À faire / À éviter

- **À faire** · Floor · relecture `rien-d-invente` : écrire chaque valeur à côté de sa barre, et la source dans la légende.
- **À éviter** · Floor · relecture `rien-d-invente` : couper l'axe pour grossir un écart, ou dessiner une barre sans valeur écrite.
- **À faire** · Floor · relecture `chiffre-decisif-unique` : mettre en orange la seule barre que le lecteur doit retenir.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir les barres ou leur piste.
- **À faire** · Reflex · relecture : ranger les barres dans l'ordre que le titre annonce (avant, après ; du plus grand au plus petit).
- **À éviter** · Floor · lint `degrade-ou-halo` : remplir une barre d'un dégradé.

## Jetons consommés

`aplat`, `accent`, `fond-discret`, `fond-pierre-clair`, `texte`, `texte-secondaire`, `police-titre`, `graisse-grasse`, `interligne-titre`, `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-*`), `taille-titre-3-web`, `taille-legende-web`, `duree-lente`, `courbe-entree` (sur le web), `espace-2`, `espace-3`, `espace-4`, `espace-5`.

## Balisage

Une ligne par valeur ; la piste est décorative, la valeur écrite porte le sens.

```html
<figure class="k-barres">
  <p class="k-barres__titre">Rayons écrits à la main, par Support</p>
  <ul class="k-barres__liste">
    <li class="k-barres__ligne">
      <span class="k-barres__libelle">parkour</span>
      <span class="k-barres__piste" aria-hidden="true"><span class="k-barres__barre" style="--k-part: 1"></span></span>
      <span class="k-barres__valeur">389</span>
    </li>
    <li class="k-barres__ligne">
      <span class="k-barres__libelle">katalyx.fr</span>
      <span class="k-barres__piste" aria-hidden="true"><span class="k-barres__barre" style="--k-part: 0.94"></span></span>
      <span class="k-barres__valeur">365</span>
    </li>
  </ul>
  <figcaption class="k-barres__legende">Relevé par katalyx-design verifier, décembre 2026.</figcaption>
</figure>
```
