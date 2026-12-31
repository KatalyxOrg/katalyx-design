---
nom: Typographie
statut: Prête
resume: Le couple typographique et la mono, une échelle de tailles unique pour tous les rendus, web compris, les interlignes, les graisses, le crénage et le chargement des polices sur le web.
---

# Typographie

## Rôle

La Typographie fixe les polices de Katalyx et une **seule échelle** de tailles, d'interlignes, de graisses et de crénages, dans laquelle chaque rendu choisit : l'interface dense de Produit, la page A4, la diapositive de 1280 × 720 px (960 × 540 pt), l'écran continu d'Éditorial (un document de `katalyx-doc` lu à l'écran) et le web d'Éditorial (une page de katalyx.fr, #109).

- **Un seul couple typographique** pour tous les Supports, c'est une Signature (ADR 0001, amendement) : Bricolage Grotesque pour les titres, Schibsted Grotesk pour le texte. JetBrains Mono ne sert qu'au code et aux identifiants. Produit peut se contenter de Schibsted.
- Les chiffres d'une cellule ou d'un compteur sont en **Schibsted Grotesk tabulaire**, jamais en mono (ADR 0005).
- Les polices sont livrées par le paquet (woff2 variables pour l'écran, instances statiques pour l'impression et Flutter), jamais chargées depuis Google Fonts. Les e-mails sont l'exception nommée : ils prennent les polices du système ([E-mails](e-mails.md)).
- Elle ne fixe pas : l'écriture ([Rédaction](redaction.md)), ni le choix des tailles d'un Composant, qui vit dans sa Fiche.

Les polices sont fixées par l'ADR 0002. L'échelle, les interlignes, les graisses et le crénage ont été relevés dans les deux prototypes, puis arbitrés en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26).

## Règles

- **Règle** · Floor · lint, katalyx-doc `police-hors-design-system` : aucune police hors des trois du Socle, et aucune chargée depuis le réseau.
- **Règle** · Floor · relecture `mono-decorative` : JetBrains Mono pour le code et les identifiants seulement.
- **Règle** · Reflex · relecture `titre-colore` : aucun mot d'un titre mis en valeur par la couleur, l'italique ou la graisse.
- **Règle** · Floor · relecture `capitales-espacees` : aucun libellé en capitales espacées ni en petites capitales.
- **Règle** · Reflex · relecture : une taille prend un cran `taille-texte-*` ; une valeur hors de l'échelle demande une Levée.
- **Règle** · Reflex · relecture : trois graisses au plus par rendu : Produit prend `normale`, `demi-grasse` et `grasse` (400, 600, 700) ; chaque rendu d'Éditorial prend `normale`, `grasse` et `extra-grasse` (400, 700, 800), et dans un document tous les titres sont en `extra-grasse` (ADR 0021).
- **Règle** · Reflex · relecture : dans Éditorial, le gras d'un mot dans le texte et l'en-tête d'une cellule prennent `grasse` (700), jamais 500 ni 600.
- **Règle** · Finish · relecture `chiffres-tabulaires` : les chiffres d'une colonne sont tabulaires, ceux d'une phrase ne le sont pas.

## Échelle ou valeurs

Les valeurs relevées viennent des deux prototypes de direction (voir [Provenance des valeurs](../../README.md#provenance-des-valeurs)). Éditorial y est en points, convertis en px (1 pt = 1,333 px).

### Les polices

<!-- jetons:debut police -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `police.titre` | `"Bricolage Grotesque"` | les titres, les chiffres clés d'Éditorial |
| `police.texte` | `"Schibsted Grotesk"` | le texte, les libellés, les chiffres tabulaires |
| `police.code` | `"JetBrains Mono"` | le code et les identifiants seulement |
<!-- jetons:fin -->

Les instances statiques de Bricolage Grotesque sont figées à la chasse 100 et à la taille optique 96 (celle du prototype validé) ; les woff2 variables du web sont figés à la chasse 100, et gardent la taille optique et la graisse ([#115](https://github.com/KatalyxOrg/katalyx-design/issues/115)) : aucun Support n'emploie la chasse étroite sur le web. La pile de repli d'un document Éditorial est Bricolage Grotesque, puis Schibsted Grotesk, puis JetBrains Mono, sans police système (ADR 0010).

### L'échelle des tailles

Dix-neuf crans en px, dans l'ordre des tailles. Les crans 15 à 20, venus avec la direction D ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)), se rangent entre les autres : renuméroter l'échelle aurait changé le sens de chaque cran déjà cité. Ils ne servent qu'aux documents. Le cran 14 (18 px), le texte courant de la densité lecture en 2.x, est retiré, et son numéro ne resservira pas. Le cran 13 ne sert qu'à la densité lecture d'une présentation. La colonne « Écartée » garde l'option que l'arbitrage n'a pas retenue.

<!-- jetons:debut taille-texte -->
| Jeton | Valeur | Écartée | Relevés repris (px) | Provenance |
|---|---|---|---|---|
| `dimension.taille-texte-1` | 10 px | — | ED 7,5 pt = 10 (pied, métadonnées, en-tête courant) | ED:l.68, 79, 100 |
| `dimension.taille-texte-2` | 11 px | — | ED 8,3 pt = 11,1 (cellule) ; 8,5 pt = 11,3 (définition, note, horaires en mono) | ED:l.80, 95, 101, 129 |
| `dimension.taille-texte-3` | 12 px | — | ED 9 pt = 12 (corps A4) ; PR 12 et 12,5 (légendes, `th`, filtres) | ED:l.66 ; PR:l.97, 117, 126 |
| `dimension.taille-texte-4` | 13 px | — | PR 13 (tables, boutons, champs) et 13,5 ; ED 10 pt = 13,3 (phrase-clé) | PR:l.80, 119, 125 ; ED:l.88 |
| `dimension.taille-texte-5` | 15 px | 14 px | PR 14 (`body`), 14,5 et 15 (h3) ; ED 11 pt = 14,7 (chapo, h3) | PR:l.71, 163 ; ED:l.76, 89 |
| `dimension.taille-texte-6` | 16 px | — | ED 12 pt = 16 (texte et séquence de diapositive, h3 en trois colonnes) ; ED 13 pt = 17,3 (carré de section) | ED:l.92, 106, 135, 143 |
| `dimension.taille-texte-7` | 20 px | — | ED 15 pt = 20 (intro de diapositive) ; ED 14 pt = 18,7 (h2 de programme) | ED:l.124, 138 |
| `dimension.taille-texte-15` | 22 px | — | aucun : la phrase « À retenir » d'un A4 | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-8` | 24 px | 22 px | PR 22 (h2 de fiche, chiffre de compteur) ; ED 19 pt = 25,3 (h3 de diapositive) | PR:l.116, 153 ; ED:l.142 |
| `dimension.taille-texte-16` | 27 px | — | aucun : le titre de niveau 3 d'une diapositive | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-9` | 28 px | 26 px | ED 21 pt = 28 (titre de section) ; PR 26 (h1 de page) | ED:l.93 ; PR:l.108 |
| `dimension.taille-texte-10` | 32 px | — | ED 23 pt = 30,7 (chiffre clé) ; 25 pt = 33,3 (chiffre de programme) | ED:l.84, 117 |
| `dimension.taille-texte-11` | 44 px | 40 px | ED 32 pt = 42,7 (h1 de programme) | ED:l.110 |
| `dimension.taille-texte-17` | 52 px | — | aucun : le titre d'une diapositive | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-12` | 56 px | 60 px | ED 42 pt = 56 (titre de diapositive) ; 44 pt = 58,7 (h1 de couverture) | ED:l.75, 136 |
| `dimension.taille-texte-18` | 58 px | — | aucun : le titre de couverture d'un A4 | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-19` | 62 px | — | aucun : le titre d'ouverture et la phrase d'une présentation | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-20` | 74 px | — | aucun : le titre d'une intercalaire | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
| `dimension.taille-texte-13` | 88 px | — | aucun : l'affiche en densité lecture | [#132](https://github.com/KatalyxOrg/katalyx-design/issues/132) |
<!-- jetons:fin -->

### Les interlignes

<!-- jetons:debut interligne -->
| Jeton | Valeur | Relevés repris | Provenance |
|---|---|---|---|
| `interligne.serre` | 1 | .98 (h1 de couverture) ; 1 (titre de section, chiffres, titre de diapositive) ; 1,05 et 1,1 (chiffres, h3 de diapositive, h1 de la direction « Dossier ») | ED:l.75, 84, 93, 136, 142 ; PR:l.116, 244 |
| `interligne.titre` | 1.15 | 1,15 (h1 de page) ; 1,2 (h2 de fiche, titres ED) | PR:l.108, 153 ; ED:l.89, 106 |
| `interligne.sous-titre` | 1.3 | 1,25 et 1,3 (h3, sous-titres) | PR:l.163, 181 |
| `interligne.corps` | 1.45 | 1,45, le corps des deux prototypes ; 1,4 (cellules, texte de diapositive) | ED:l.66, 101, 143 ; PR:l.71 |
| `interligne.ample` | 1.5 | 1,5 (phrase-clé) | ED:l.88 |
<!-- jetons:fin -->

### Les graisses

Quatre graisses, prises dans les instances statiques livrées par le paquet. Les 650 des titres de Produit sont ramenées à 700, les 750 des titres d'affiche d'Éditorial à 800 ; la 500 des prototypes (boutons, horaires) n'est plus employée.

<!-- jetons:debut graisse -->
| Jeton | Valeur | Emploi | Provenance |
|---|---|---|---|
| `graisse.normale` | 400 | le texte ; les horaires d'Éditorial | ED:l.66 ; PR:l.71 |
| `graisse.demi-grasse` | 600 | Produit : les boutons, les en-têtes de table, les chiffres de compteur, les h3 | PR:l.116, 126, 163 |
| `graisse.grasse` | 700 | les titres ; dans Éditorial, le gras d'un mot et l'en-tête de cellule | ED:l.67 |
| `graisse.extra-grasse` | 800 | Éditorial : les titres d'un document, le chiffre clé | 750 relevé, ramené à 800 (TYP-1) |
<!-- jetons:fin -->

### Le crénage

En em, négatif : il resserre les titres.

<!-- jetons:debut crenage -->
| Jeton | Valeur | Emploi | Relevés repris | Provenance |
|---|---|---|---|---|
| `crenage.code` | -0.01 | les identifiants en mono | −.01em | PR:l.75 |
| `crenage.titre` | -0.02 | les titres | −.015em (titres ED, h2 de fiche) ; −.02em (h1 de page, chiffre clé) | ED:l.67, 84 ; PR:l.108, 153 |
| `crenage.affiche` | -0.025 | les titres de 40 px et plus | −.025em (h1 de couverture) | ED:l.75 ; PR:l.244 |
| `crenage.document` | -0.035 | les titres de niveau 1 et 2 d'un document, en extra-grasse | aucun : le prototype de la direction D | [#140](https://github.com/KatalyxOrg/katalyx-design/issues/140) |
<!-- jetons:fin -->

### Les rôles par rendu

Chaque Déclinaison donne ces rôles à ses Composants et à ses Formes. Une ligne se lit : cran (taille en px) / interligne, graisse. Les graisses employées sont 400, 600 et 700 dans Produit, 400, 700 et 800 dans chaque rendu d'Éditorial.

| Rôle | Interface dense (Produit) | A4 (Éditorial) | Diapositive (Éditorial) | Diapositive, lecture (Éditorial) | Écran continu (Éditorial) | Web (Éditorial) |
|---|---|---|---|---|---|---|
| texte courant | 4 (13) / corps, normale | 4 (13) / corps, normale | 8 (24) / corps, normale | 7 (20) / corps, normale | 6 (16) / corps, normale | 6 (16) / corps, normale |
| texte secondaire, légende | 3 (12) / corps, normale | 1 (10) / corps, normale | 7 (20) / corps, normale | 6 (16) / corps, normale | 4 (13) / corps, normale | 4 (13) / corps, normale |
| cellule de table | 4 (13) / corps ; en-tête demi-grasse | 2 (11) / corps ; en-tête grasse | 7 (20) / corps ; en-tête grasse | 6 (16) / corps ; en-tête grasse | 5 (15) / corps ; en-tête grasse | 5 (15) / corps ; en-tête grasse |
| bouton | 4 (13) / corps, demi-grasse | — | — | — | — | — |
| chapo | 5 (15) / corps, normale | 5 (15) / corps, normale | 9 (28) / titre, normale | 8 (24) / titre, normale | 7 (20) / corps, normale | 6 → 7 (16 → 20) / corps, normale |
| titre de niveau 3 | 5 (15) / sous-titre, demi-grasse | 7 (20) / titre, extra-grasse | 16 (27) / titre, extra-grasse | 16 (27) / titre, extra-grasse | 7 (20) / titre, extra-grasse | 7 → 8 (20 → 24) / titre, grasse |
| titre de niveau 2 | 8 (24) / titre, grasse | 10 (32) / serre, extra-grasse | 17 (52) / serre, extra-grasse | comme la diapositive | 9 (28) / serre, extra-grasse | 9 → 11 (28 → 44) / titre, grasse |
| titre de niveau 1 | 9 (28) / titre, grasse | 11 (44) / serre, extra-grasse | 19 (62) / serre, extra-grasse | comme la diapositive | 11 (44) / serre, extra-grasse | 10 → 12 (32 → 56) / serre, grasse |
| chiffre clé, compteur | 8 (24) / serre, demi-grasse, tabulaire | 10 (32) / serre, extra-grasse | 11 (44) / serre, extra-grasse | 11 (44) / serre, extra-grasse | 10 (32) / serre, extra-grasse | 10 → 12 (32 → 56) / serre, extra-grasse |
| titre d'intercalaire | — | — | 20 (74) / serre, extra-grasse | comme la diapositive | — | — |
| titre de couverture | — | 18 (58) / serre, extra-grasse, affiche | — | — | 11 (44) / serre, extra-grasse, affiche | — |
| phrase « À retenir » | — | 15 (22) / titre, extra-grasse | — | — | — | — |
| affiche | — | — | — | 13 (88) / serre, extra-grasse, affiche | — | — |

La colonne « Web » (#109) est **fluide** : « 10 → 12 » se lit « du cran 10 sur l'écran le plus étroit au cran 12 sur le plus large ». La taille suit une droite entre 360 et 1280 px de large et sort en `clamp()` en rem, que la chaîne calcule à partir des deux crans : aucun Support n'écrit de `clamp()`. Le texte courant, la légende et la cellule ne varient pas. Le titre de niveau 1 est celui d'une Ouverture de page d'Éditorial : 56 px au plus, pas 60, écarté en #26. Le web n'a pas de titre de couverture, et le mot-symbole géant du footer de katalyx.fr reste son Temps fort, hors de l'échelle.

La colonne « Écran continu » n'a **aucun relevé** : les prototypes ne montrent qu'une page A4 et une diapositive. Ses valeurs partent de la base web de 16 px.

La colonne « Diapositive » a été revue en [#89](https://github.com/KatalyxOrg/katalyx-design/issues/89) : une diapositive est projetée, et 12 px ne se lisent pas au fond d'une salle. Le titre de la diapositive (`h2`) passe au cran 11 (44 px), et rien ne descend sous 16 px, ni la légende, ni les notes des Chiffres clés, ni les cellules de Tableau.

Elle a grandi en [#125](https://github.com/KatalyxOrg/katalyx-design/issues/125) ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md)) : à 16 px, le contenu n'occupait qu'un quart de la diapositive. Le texte courant passe au cran 8 (24 px), la légende et la cellule au cran 7 (20 px), le chapo au cran 9 (28 px) ; les titres et le chiffre ne changent pas. Une diapositive qui ne tient plus se coupe en deux, elle ne se réduit pas.

La colonne « Diapositive, lecture » est la **densité lecture** ([#132](https://github.com/KatalyxOrg/katalyx-design/issues/132), ADR 0019 amendé) : une présentation envoyée en PDF et lue seule, déclarée par `data-k-densite="lecture"` sur `<html>`. 16 px y est le plancher. Les titres de niveau 1, 2 et 3 gardent la taille de la projection. L'**affiche** (88 px) porte la valeur des Chiffres clés et les grands numéros ; un Composant la prend par `--k-rendu-affiche`, qui suit le chiffre clé dans les autres rendus.

Les titres et le texte de lecture ont grandi avec la direction D ([#140](https://github.com/KatalyxOrg/katalyx-design/issues/140), [ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) : le texte courant de la densité lecture passe de 18 à 20 px, le titre de niveau 3 à 27 px, le titre de niveau 2 à 52 px, le titre de niveau 1 à 62 px, et le titre d'une intercalaire prend 74 px. La projection garde son texte de 24 px et prend les mêmes titres : l'écart entre le titre et le texte est rétabli. En A4, le titre de section passe à 32 px, le titre de niveau 3 à 20 px, le titre de couverture à 58 px, et la phrase « À retenir » prend 22 px ; le corps reste à 13 px.

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **TYP-1** Les graisses 650 et 750, sans instance statique | 650 → 700 (`grasse`), 750 → 800 (`extra-grasse`) ; aucune instance 650 ni 750 |
| **TYP-2** Le corps A4 | 13 px (`taille-texte-4`), au lieu des 12 px relevés |
| **TYP-3** Les crans 5, 8, 9, 11 et 12 | 15, 24, 28, 44 et 56 px |
| **TYP-4** Le crénage −.015em des titres d'Éditorial | ramené à `crenage.titre` (−0.02) ; pas de `crenage.sous-titre` |
| **TYP-5** La taille optique des instances statiques de Bricolage Grotesque | 96 seulement, à la chasse 100 |

### Charger les polices sur le web

Un Support Éditorial web importe `@katalyx/design/tailwind-editorial.css` (ou `editorial-web.css` sans Tailwind) : ses `@font-face` pointent les woff2 variables du paquet, en `font-display: swap`, et le texte s'affiche pendant le chargement. Chaque police web est livrée en deux moitiés, déclarées par `unicode-range` ([#115](https://github.com/KatalyxOrg/katalyx-design/issues/115)) :

| Fichier | Contenu | Bricolage Grotesque | Schibsted Grotesk |
|---|---|---|---|
| `<police>-latin.woff2` | la plage latin de Google Fonts, plus « → » et « ≈ » : tout le texte français | 90 Ko | 49 Ko |
| `<police>-reste.woff2` | tous les autres glyphes, chargés seulement si la page en affiche | 43 Ko | 29 Ko |
| `<police>.woff2` | la police complète, tous axes, gardée pour la 1.x, sans `@font-face` | 205 Ko | 70 Ko |

Un framework qui sait précharger une police et calculer sa police de repli (`size-adjust`, pour un CLS nul) la charge lui-même, depuis les mêmes fichiers. Il passe la famille qu'il a renommée au rôle par une variable `--k-police-<rôle>-chargee`, que `editorial-web.css` préfère à la famille de ses `@font-face`. Avec Next.js :

```tsx
// app/polices.ts
import localFont from 'next/font/local'

export const titre = localFont({
  src: '../node_modules/@katalyx/design/polices/bricolage-grotesque-latin.woff2',
  variable: '--k-police-titre-chargee',
  weight: '200 800',
  display: 'swap',
  adjustFontFallback: false,
})
export const texte = localFont({
  src: [
    { path: '../node_modules/@katalyx/design/polices/schibsted-grotesk-latin.woff2', style: 'normal' },
    { path: '../node_modules/@katalyx/design/polices/schibsted-grotesk-italique-latin.woff2', style: 'italic' },
  ],
  variable: '--k-police-texte-chargee',
  weight: '400 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

// app/layout.tsx : <html lang="fr" className={`${titre.variable} ${texte.variable}`}>
```

- Le framework charge la moitié `-latin` : le texte français y tient tout entier. Dans le rôle, la famille du paquet suit toujours la famille chargée (`var(--k-police-titre-chargee, …), "Bricolage Grotesque"`) : un glyphe hors de `-latin` (une lettre d'Europe centrale, « ≠ ») y trouve `-reste`, que les `@font-face` du paquet chargent à la demande.
- `adjustFontFallback: false` : la police de repli que Next.js calcule (`size-adjust` sur une police système) se glisserait dans la famille chargée, avant celle du paquet, et dessinerait ces glyphes à la place de `-reste`. Sans elle, le texte attend sa police le temps du `swap` sur la pile du navigateur ; garder le repli calculé (pour un CLS nul) est permis à un Support qui n'affiche que du français, en sachant qu'un glyphe hors de `-latin` sera alors dessiné par la police système.
- Seul le titre est préchargé : il est souvent dans le plus grand élément de la page (le LCP), et le texte courant ne lui prend pas la bande passante. Sur katalyx.fr, le Lighthouse mobile passe de 82 à 89 sur l'accueil, et de 85 à 90 sur une offre ([#115](https://github.com/KatalyxOrg/katalyx-design/issues/115)).
- Les classes restent `font-titre`, `font-texte`, `font-code` avec le pont ; sans Tailwind, `font-family: var(--k-police-titre)` (et `-texte`, `-code`). La variable chargée ne se lit jamais directement.
- `next/font/local` passe `police-hors-design-system` : il charge un fichier du paquet, sans `next/font/google`, sans `@fontsource` ni `fontFamily` écrite.
- JetBrains Mono, réservée au code, peut se passer de préchargement : `editorial-web.css` la charge à la demande.

## Accessibilité

- Le texte courant ne descend pas sous 12 px à l'écran (`taille-texte-3`) ; 10 px est réservé aux pieds et métadonnées d'une page imprimée.
- Les tailles sortent en `rem` côté web quand le rôle est émis, pour suivre l'agrandissement du navigateur (WCAG 1.4.4) ; l'interligne du corps (1,45) et l'espacement permettent la mise à l'échelle du texte (WCAG 1.4.12).
- Une seule police par fonction, et les titres en Bricolage : le niveau de titre se lit par la taille et la graisse, jamais par la couleur seule.

## À faire / À éviter

- **À faire** · Reflex · relecture : prendre la taille d'un rôle de rendu, et la même dans tout le Support.
- **À éviter** · Floor · lint, katalyx-doc `police-hors-design-system` : charger Inter, DM Sans, Geist ou une police système en titre.
- **À faire** · Finish · relecture `chiffres-tabulaires` : aligner les chiffres d'une colonne en Schibsted tabulaire.
- **À éviter** · Floor · relecture `mono-decorative` : mettre des chiffres, un surtitre ou un libellé en JetBrains Mono.
- **À faire** · Reflex · relecture : resserrer un titre par le crénage de l'échelle.
- **À éviter** · Floor · relecture `capitales-espacees` : écrire un libellé en capitales espacées.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json` : `police.*`, `dimension.taille-texte-*`, `interligne.*`, `graisse.*`, `crenage.*`. Elles ne sortent jamais en variable : chaque Déclinaison les choisit par des rôles. Les deux Déclinaisons ont les rôles `police-titre`, `police-texte` et `police-code` (`--k-police-*`, classes Tailwind `font-titre`, `font-texte`, `font-code`). Éditorial émet en plus les rôles par rendu du tableau ci-dessus (#28) : une taille par rôle et par rendu (`taille-<rôle>-<a4|diapo|ecran>`, `taille-couverture-a4`, `taille-couverture-ecran`, `taille-intercalaire-diapo`, `taille-phrase-a4`), `interligne-*`, `graisse-normale`, `graisse-grasse`, `graisse-extra-grasse`, `crenage-titre`, `crenage-affiche` et `crenage-document` ; la feuille des Composants choisit le rendu courant. Produit prend la colonne « Interface dense » par ses rôles `taille-*` (`legende`, `corps`, `chapo`, `titre-3`, `titre-2`, `titre-1`, `chiffre`), `interligne-*`, `graisse-*` et `crenage-*`, entrés avec ses premiers Composants ([#31](https://github.com/KatalyxOrg/katalyx-design/issues/31)) : les tailles sortent en `rem`, le crénage sans unité comme dans Éditorial (le pont le multiplie par `1em` : `--tracking-titre: calc(var(--k-crenage-titre) * 1em)`), et le pont les expose seuls dans ses namespaces (`text-corps`, `leading-corps`, `font-demi-grasse`, `tracking-titre`). Chaque classe de taille pose aussi l'interligne de son rôle dans la colonne « Interface dense » (`text-corps` → `interligne-corps`, `text-titre-3` → `interligne-sous-titre`, `text-chiffre` → `interligne-serre`), et `produit.css` pose l'interligne du corps sur `body`. Éditorial émet aussi les rôles du rendu web (#109) : `taille-<rôle>-web`, fluides pour le chapo, les titres et le chiffre (l'extension `fluide` de la source nomme le cran du plus étroit), seulement dans `editorial-web.css`. Le pont Éditorial (`tailwind-editorial.css`) les expose sans leur suffixe, sous les noms du pont Produit : `text-corps` (le texte courant), `text-legende`, `text-cellule`, `text-chapo`, `text-titre-3`, `text-titre-2`, `text-titre-1`, `text-chiffre`, chacune avec l'interligne de la colonne « Web ». Les `@font-face` sont écrits par la chaîne dans `produit.css` et `editorial-web.css` (woff2, `swap`), et dans `editorial.css` (TTF statiques, `block`, pour l'impression de `katalyx-doc`).
