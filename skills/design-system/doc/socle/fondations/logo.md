---
nom: Logo
statut: Prête
resume: Les fichiers du logo livrés par le paquet, leurs fonds, leur taille minimale, leur zone de protection et ce qui leur est interdit.
---

# Logo

## Rôle

Le Logo est une **Signature** (ADR 0001) : il fait reconnaître Katalyx sur tout Support. Le design system reprend les fichiers et les règles de l'ancienne charte graphique, qu'il remplace (ADR 0002) : tailles minimales, zone de protection ×1,618, fonds, interdits.

- Le logotype (« KATALYX » et « AI & Digital Performance ») et le symbole (le X) existent en deux versions : **noire**, pour un fond clair, et **blanche**, pour un fond sombre ou un aplat. Le X et les points restent orange dans les deux. Le logotype a une troisième version, **tout encre**, pour les fonds où l'orange se lit mal : Pierre et l'orange lui-même (ADR 0021).
- Les fichiers gardent leurs couleurs d'origine (`#1B1B1E` et `#FFFFFF` pour le texte, `#E85431` pour l'orange) : on ne recolore pas une Signature. La règle `noir-ou-blanc-purs` vise la source des jetons, pas les fichiers de marque.
- Produit n'affiche pas le logo dans la barre latérale (le nom du Support y suffit, PR:l.92 à 93) : seulement sur l'écran d'accès et dans les e-mails.
- Elle ne fixe pas : le PNG des e-mails, décrit dans [E-mails](e-mails.md).

## Règles

- **Règle** · Floor · relecture `logo-deforme` : le logo se pose tel que livré par le paquet, sans le redessiner ni le recolorer.
- **Règle** · Floor · relecture `logo-trop-petit` : le logotype fait au moins `dimension.logo-largeur-minimale` de large, le symbole `dimension.symbole-largeur-minimale`, à l'écran comme à l'impression (37 mm de large en A4).
- **Règle** · Floor · relecture `logo-sans-zone` : la zone de protection reste libre.
- **Règle** · Reflex · relecture : la version noire va sur un fond clair, la blanche sur l'aplat ou un fond sombre ; jamais sur un fond qui ne tient pas l'AA avec le texte du logo.
- **Règle** · Reflex · relecture : sur Pierre ou sur l'orange, le logo est la version tout encre ; elle ne remplace pas la noire sur le papier, ni la blanche sur l'aplat.
- **Règle** · Reflex · relecture : sur un écran de Produit qui suit le thème, les deux versions sont posées avec `si-clair` et `si-sombre`, et la feuille montre celle du thème affiché.
- **Règle** · Reflex · relecture : le X géant d'une couverture Éditoriale (le Temps fort, ADR 0004) est le symbole blanc, ton sur ton dans l'aplat d'encre : c'est la seule opacité permise, nommée par l'ADR 0004.

## Échelle ou valeurs

### Les fichiers

| Fichier du paquet | Source (`assets/logos/`) | Emploi |
|---|---|---|
| `logos/logo-noir.svg` | `logo-noir.svg` (charte, « Logo-Black ») | en-tête et pied d'un document, page web sur papier, écran d'accès en clair |
| `logos/logo-blanc.svg` | `logo-blanc.svg` (« Logo-white ») | couverture en aplat, diapositive, écran d'accès en sombre |
| `logos/logo-encre.svg` | `logo-encre.svg` (le tracé de « Logo-Black », d'une seule couleur) | un document ou une page web, sur Pierre ou sur l'orange |
| `logos/symbole-noir.svg` | `symbole-noir.svg` (« X-black ») | favicon, icône d'application, pied discret |
| `logos/symbole-blanc.svg` | `symbole-blanc.svg` (« X-white ») | X géant de couverture |
| `logos/logo-email.png` | rendu du logo noir sur le papier, 320 px de large | e-mails ([E-mails](e-mails.md)) |

Les SVG du paquet préfixent leurs identifiants internes (`k-<nom>-`), pour qu'un logo et un symbole posés dans la même page ne se marchent pas dessus. La version tout encre est le logo monochrome de la charte, qui le réservait à l'impression en une couleur ; l'ADR 0021 l'étend à Pierre et à l'orange. Le symbole n'en a pas.

### Selon le thème

Sur un écran de Produit, le fond suit le thème : la préférence du système, le Choix du thème (`data-theme` sur `<html>`) ou un bloc au thème forcé. `produit.css` livre deux classes qui suivent exactement ces règles, le bloc le plus proche l'emportant, et l'impression en clair :

| Classe | Montrée | Pour |
|---|---|---|
| `si-clair` | dans un thème clair, et à l'impression | `logo-noir.svg`, `symbole-noir.svg` |
| `si-sombre` | dans un thème sombre | `logo-blanc.svg`, `symbole-blanc.svg` |

```html
<img class="si-clair" src="/logos/logo-noir.svg" alt="Katalyx" width="140">
<img class="si-sombre" src="/logos/logo-blanc.svg" alt="Katalyx" width="140">
```

Le Support sert les fichiers du paquet (exports `@katalyx/design/logos/*`) à l'adresse de son choix ; la classe ne touche que l'affichage. L'image masquée est `display: none` : le lecteur d'écran n'entend qu'un « Katalyx ». La classe tient contre une classe de Tailwind (`block`, `hidden`) : pour placer le logo, envelopper les deux images. Éditorial n'a pas de thème sombre : la version y est choisie par le fond, sans classe.

### Les mesures

<!-- jetons:debut logo -->
| Jeton | Valeur | Provenance |
|---|---|---|
| `dimension.logo-largeur-minimale` | 140 px | charte, p. 8 ; ADR 0002 |
| `dimension.symbole-largeur-minimale` | 32 px | charte, p. 8 ; ADR 0002 |
| `pente.x` | `32.2deg` | le biais du Bandeau, un retrait de 0,63 fois la hauteur ; ADR 0021, 0023 |
<!-- jetons:fin -->

- **Pente du X** : celle de toutes les diagonales d'une page, du X au Bandeau ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Éditorial la prend par son rôle `pente` (`--k-pente`, classe `-skew-x-pente`) ; le retrait d'une forme vaut `tan(var(--k-pente))` fois sa hauteur.
- **Le X en images**, pour un site : `motif/x-sur-clair.svg` et `motif/x-sur-encre.svg`, tirés du symbole. Ce n'est pas un logo : la Fiche [Motif d'Éditorial](https://design.katalyx.fr/editorial/motif/) dit où il se pose.
- **Zone de protection** : autour du logo, un espace libre égal à 1,618 fois la hauteur du X (charte, p. 7).
- **X géant de couverture** : 250 mm de haut, décalé de −48 mm à droite et −70 mm en bas, à 7,5 % d'opacité dans l'aplat (ED:l.73, 417).

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **LOG-1** Le prototype Éditorial affiche le logo sous la taille minimale. | la taille minimale vaut partout, imprimé compris : au moins 140 px (≈ 37 mm en A4) pour le logotype, 32 px pour le symbole ; les petits logos des prototypes sont un écart à corriger |
| **LOG-2** La version du logo pour un fond sombre de Produit | `logo-blanc.svg` tel que livré, texte `#FFFFFF` ; aucune recoloration |

## Accessibilité

- Le logo, quand il est une image, porte `alt="Katalyx"` ; décoratif (le X géant), il porte `alt=""` ou `aria-hidden` (WCAG 1.1.1, `alt-manquant`).
- Le texte du logo tient l'AA sur son fond : la version noire sur le papier, la blanche sur l'aplat, la version tout encre sur Pierre (10,9:1) et sur l'orange (4,6:1).

## À faire / À éviter

- **À faire** · Floor · relecture `logo-deforme` : prendre le SVG du paquet tel quel.
- **À éviter** · Floor · relecture `logo-deforme` : redessiner le logotype en JSX, l'incliner ou le poser dans une boîte.
- **À faire** · Floor · relecture `logo-sans-zone` : laisser la zone de protection libre autour du logo de couverture.
- **À éviter** · Floor · relecture `logo-trop-petit` : réduire le logotype sous 140 px de large dans un pied de page.
- **À éviter** · Floor · relecture `logo-deforme` : passer le logo à l'encre par un filtre CSS ; prendre `logo-encre.svg`.
- **À faire** · Reflex · relecture : poser les deux versions avec `si-clair` et `si-sombre` sur un écran qui suit le thème.
- **À éviter** · Reflex · relecture : recopier dans le Support les sélecteurs du thème (`prefers-color-scheme`, `data-theme`) pour choisir la version du logo.

## Jetons

Les deux tailles minimales et la pente vivent dans `tokens/socle.tokens.json` ; les tailles ne sortent pas en variable, la pente sort dans Éditorial par son rôle `pente`. Les fichiers sont produits par `pnpm design:tokens` dans `packages/design/logos/`, depuis `assets/logos/` (exports `@katalyx/design/logos/*`) ; un Support ne garde aucune copie du logo. `katalyx-doc` les intègre au document en données, sans requête réseau.
