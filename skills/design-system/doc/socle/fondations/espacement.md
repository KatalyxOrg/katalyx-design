---
nom: Espacement
statut: Prête
resume: L'échelle d'espacement unique en neuf crans, l'intervalle de section du web, la marge de page, les hauteurs de contrôle et la cible minimale.
---

# Espacement

## Rôle

L'Espacement fixe les distances de Katalyx : l'échelle des marges, des écarts et des retraits, la marge d'une page imprimée, la hauteur des contrôles et la taille minimale d'une cible. **Une seule échelle** sert aux deux Déclinaisons : Produit y prend les petits crans de son registre dense (ADR 0005), Éditorial les grands crans de ses aplats et de ses pages.

- Elle ne fixe pas : les rayons ([Rayon](rayon.md)), les traits et l'ombre ([Élévation](elevation.md)), la taille des icônes ([Icônes](icones.md)), ni la mise en page d'un Composant, qui vit dans sa Fiche (largeur de la Barre latérale, du Panneau).

Les valeurs ont été relevées dans les deux prototypes, puis arbitrées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26). Le prototype Éditorial est en millimètres (1 mm = 3,78 px), le prototype Produit en px.

## Règles

- **Règle** · Reflex · relecture `espacement-en-dur` : une marge, un écart ou un retrait prend un cran `espace-*` ; une valeur hors de l'échelle demande une Levée.
- **Règle** · Reflex · relecture `espacement-en-dur` : 1 à 3 px ne sont pas des espacements ; ils vivent dans le trait, l'indicateur et le focus.
- **Règle** · Floor · test `cible-trop-petite` : toute cible fait au moins `dimension.cible-minimale` de côté, par son dessin ou par une zone élargie.
- **Règle** · Reflex · relecture : un contrôle de Produit (bouton, champ, liste de choix) prend la hauteur `dimension.hauteur-controle` ; une ligne de table dense, `dimension.hauteur-ligne`.
- **Règle** · Reflex · relecture : une page A4 et une diapositive gardent la marge latérale `dimension.marge-page`.
- **Règle** · Reflex · relecture `espacement-en-dur` : deux sections d'une page web sont séparées par un intervalle de section, jamais par un cran `espace-*` ni par une valeur écrite.

## Échelle ou valeurs

### L'échelle

Neuf crans sur une grille stricte de 4 px, sans demi-cran : la densité de Produit vient des hauteurs de contrôle et de ligne, pas de pas de 2 px. La colonne « Écartée » garde l'option que l'arbitrage n'a pas retenue.

<!-- jetons:debut espace -->
| Jeton | Valeur | Écartée | Relevés repris | Provenance |
|---|---|---|---|---|
| `dimension.espace-1` | 4 px | — | PR 4 (marge de titre, bouton Fermer), 2 (entre onglets) ; ED 1,5 à 1,8 mm = 6 à 7 px (légende, statut, définitions) | PR:l.109, 145, 156, 164 ; ED:l.96, 97, 122 |
| `dimension.espace-2` | 8 px | — | PR 8 (le `gap` le plus fréquent), 6 et 7 (bouton, compteur) ; ED 2 à 2,5 mm = 8 à 9 px (cellules) | PR:l.80, 110, 116, 118, 119 ; ED:l.100, 101, 125 |
| `dimension.espace-3` | 12 px | — | PR 12 (bouton), 10 (cellules, lien de navigation), 14 (compteurs) ; ED 3 mm = 11 px | PR:l.80, 98, 112, 127 ; ED:l.110, 124 |
| `dimension.espace-4` | 16 px | — | PR 16 (actions d'en-tête), 18 (barre latérale, en-tête de fiche) ; ED 4 à 4,5 mm = 15 à 17 px (chiffres clés, titre de section) | PR:l.91, 107, 151 ; ED:l.82, 91, 114 |
| `dimension.espace-5` | 24 px | 20 px | PR 22 (barre latérale, fiche, zone principale), 26 et 28 ; ED 6 mm = 23 px (métadonnées, sous une section), 7 mm = 26 px (grilles) | PR:l.91, 104, 159 ; ED:l.78, 91, 94, 103, 105, 113 |
| `dimension.espace-6` | 32 px | — | PR 34 ; ED 8 mm = 30 px (phrase-clé) | ED:l.88 |
| `dimension.espace-7` | 40 px | — | PR 40 (bas de la fiche) ; ED 10 et 11 mm = 38 à 42 px (bas de page, diapositive) | PR:l.159 ; ED:l.77, 108, 139 |
| `dimension.espace-8` | 48 px | — | ED 13 mm = 49 px (haut de la bande de programme) | ED:l.108 |
| `dimension.espace-9` | 64 px | — | ED 15 et 16 mm = 57 et 60 px (couverture, colonne de diapositive) | ED:l.70, 134, 137 |
<!-- jetons:fin -->

### L'intervalle de section

Une page web (katalyx.fr, #109) sépare ses sections de bien plus que 64 px : le site employait 80 à 112 px. Ces deux primitives ne prolongent pas l'échelle (aucun `espace-10`) : elles ne servent qu'entre deux sections d'une page web, jamais dans un Composant.

<!-- jetons:debut intervalle -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `dimension.intervalle-section-1` | 96 px | l'intervalle de section, au plus large |
| `dimension.intervalle-section-2` | 128 px | l'intervalle ample, au plus large |
<!-- jetons:fin -->

Éditorial en fait deux rôles fluides, comme les tailles de son rendu web ([Typographie](typographie.md)) : `intervalle-section` va de `espace-8` (48 px) sur l'écran le plus étroit à 96 px sur le plus large, et `intervalle-section-ample` de `espace-9` (64 px) à 128 px. Le premier sépare deux sections ; l'ample isole une section qui change de fond ou ouvre la page après son Ouverture de page d'Éditorial.

### L'écran étroit

Le web n'a qu'un seuil : l'**écran étroit**, sous 48 rem (768 px), le `md` de Tailwind. La rubrique « Écran étroit » des Fiches Éditoriales dit ce qui change en dessous ; au-dessus, le Composant suit sa Fiche. Le pont ne touche pas aux points de rupture de Tailwind : un Support écrit `md:` pour ce qui vaut au-delà de l'écran étroit, et ne règle pas d'autre seuil qu'une Fiche ne nomme.

### La page et les contrôles

<!-- jetons:debut mise-en-page -->
| Jeton | Valeur | Écartée | Relevés repris | Provenance |
|---|---|---|---|---|
| `dimension.marge-page` | 68 px | 64 px (`espace-9`) | ED 18 mm = 68 px, marge latérale de la page A4 et de la diapositive | ED:l.68, 70, 77, 90, 108, 112, 137 |
| `dimension.hauteur-controle` | 32 px | — | PR bouton ≈ 31 px (`padding` 6 × 12, 13 px / 1,45, bord 1 px), recherche ≈ 30 px | PR:l.80, 119 |
| `dimension.hauteur-ligne` | 36 px | 38 px (relevé) ou 40 px | PR ligne de table 38 px ; 36 px (direction « Dossier ») | PR:l.127 |
| `dimension.cible-minimale` | 24 px | — | WCAG 2.2, critère 2.5.8 (pas un relevé) | ADR 0012 |
<!-- jetons:fin -->

Les dimensions d'un format restent dans sa Forme : page A4 de 210 × 297 mm, diapositive de 960 × 540 pt (1280 × 720 px), bloc noir de couverture de 166 mm (ED:l.70), colonne noire de diapositive de 118 mm (ED:l.133). Les largeurs de Composant restent dans sa Fiche : barre latérale de 232 px (PR:l.89), fiche latérale de `min(620px, 92vw)` (PR:l.150), recherche de 280 px (PR:l.119), colonne de définitions de 140 px (PR:l.160).

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **ESP-1** Des demi-crans pour la grille de 2 px du prototype Produit ? | non : neuf crans `espace-1` à `espace-9` (4 à 64 px), aucun `espace-0-5`, `-1-5`, `-2-5` ni `-3-5` |
| **ESP-2** La marge de page de 18 mm | une primitive à part, `marge-page`, à 68 px |
| **ESP-3** `espace-5` | 24 px |
| **ESP-4** La hauteur de ligne de table | 36 px, sur la grille de 4 |

## Accessibilité

- Toute cible fait au moins 24 × 24 px (WCAG 2.2, critère 2.5.8, `cible-trop-petite`) : la case à cocher de 15 px du prototype Produit (PR:l.135) et ses repères de tentative de 6 × 12 px y gagnent une zone de clic élargie.
- L'espacement suit l'agrandissement du texte : les crans sortent en `rem` quand ils deviennent des rôles (WCAG 1.4.4, 1.4.12).

## À faire / À éviter

- **À faire** · Reflex · relecture `espacement-en-dur` : prendre le cran de l'échelle le plus proche de l'intention.
- **À éviter** · Reflex · relecture `espacement-en-dur` : écrire `padding: 22px` ou `gap-[18px]`.
- **À faire** · Floor · test `cible-trop-petite` : élargir la zone de clic d'une petite case à cocher.
- **À éviter** · Reflex · relecture : séparer les sections d'un écran toutes de la même façon, par le même cran et le même filet.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json`, sous `dimension.espace-*`, `dimension.intervalle-section-*`, `dimension.marge-page`, `dimension.hauteur-*` et `dimension.cible-minimale`. Elles ne sortent jamais en variable : chaque Déclinaison les choisit par des rôles, qui entrent dans la source avec les Composants qui les emploient. Éditorial les émet depuis ses Composants (#28 : `espace-1` à `espace-9`, `marge-page`, `cible-minimale`, `epaisseur-trait`, `epaisseur-indicateur`). Produit a les siens depuis ses premiers Composants ([#31](https://github.com/KatalyxOrg/katalyx-design/issues/31)) : `espace-1` à `espace-9`, `hauteur-controle`, `hauteur-ligne` et `cible-minimale`, en px. Le pont Tailwind remplace le `--spacing` de Tailwind par l'échelle, cran pour cran : `p-4` vaut `espace-4` (16 px), `gap-9` vaut `espace-9` (64 px), et aucune classe n'existe au-delà du neuvième cran (`p-10` ne produit rien). Seules trois hauteurs ont un nom, parce qu'un nom `--spacing-<nom>` crée une classe dans chaque utilitaire d'espacement : `h-controle`, `h-ligne`, `min-h-cible`.

Le pont Éditorial (`tailwind-editorial.css`, #109) suit la même règle : `p-5` vaut 24 px, et `p-10` ne produit plus rien. **Piège** pour un Support qui migre depuis l'échelle de Tailwind, où `p-5` valait 20 px et `p-10` 40 px : chaque classe d'espacement change de valeur sans erreur. Il les réécrit toutes, cran par cran. L'intervalle de section y a deux noms, `section` et `section-ample`, pour tout utilitaire d'espacement : `gap-section` entre les Sections d'une page, `py-section-ample` dans une Section qui change de fond (`intervalle-section`, `intervalle-section-ample`, en rem).
