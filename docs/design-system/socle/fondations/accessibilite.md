---
nom: Accessibilité
statut: Prête
resume: WCAG 2.2 AA en Floor sur le web, Flutter et les PDF, le contraste vérifié sur les paires de jetons, le focus, les cibles et le passage au lecteur d'écran.
---

# Accessibilité

## Rôle

L'Accessibilité fixe l'engagement de Katalyx : **WCAG 2.2 AA, entièrement en Floor**, sur le web, sur Flutter et dans les PDF (ADR 0012). Katalyx n'est pas soumis au RGAA et ne publie pas de déclaration : l'AA de la WCAG en est le cœur.

- **Le contraste se vérifie sur les paires de jetons**, aplats compris, et non document par document : chaque rôle de couleur déclare ses paires, et la chaîne refuse d'écrire si l'une est sous son seuil ([Couleur](couleur.md#accessibilité)).
- **Le PDF Éditorial est balisé**, avec l'ordre de lecture du DOM ; `katalyx-doc` vérifie les `alt`, les noms accessibles des schémas et la langue (ADR 0010, amendement).
- **Un passage manuel au lecteur d'écran** (VoiceOver, NVDA ou Orca) est exigé pour qu'une Fiche de Composant interactif de Produit passe Prête : les tests axe ne voient ni l'ordre d'annonce ni le focus d'un menu.
- L'accessibilité n'est pas une couche à part : chaque Fiche de Composant la traite dans sa rubrique « Accessibilité ».

## Règles

- **Règle** · Floor · test `contraste-des-paires` : chaque rôle de couleur déclare ses paires, calculées dans chaque permutation émise.
- **Règle** · Floor · test `cible-trop-petite` : toute cible fait au moins 24 × 24 px.
- **Règle** · Floor · relecture `anneau-de-focus` : un focus visible et instantané sur tout élément interactif, tracé par les jetons de focus ; aucune transition ne l'anime, pas même `duree.rapide`. Dans un Support Produit, un élément interactif propre au Support prend `focusRing`, exporté par `@katalyx/design/react`, jamais l'anneau recopié.
- **Règle** · Floor · relecture `sens-par-la-couleur-seule` : aucun sens porté par la couleur seule.
- **Règle** · Floor · katalyx-doc, test `alt-manquant` : une image a un `alt`, un schéma un nom accessible.
- **Règle** · Floor · katalyx-doc, test `lang-manquante` : la langue est déclarée.
- **Règle** · Floor · relecture `mouvement-reduit-ignore` : le mouvement réduit est suivi.
- **Règle** · Floor · relecture `contenu-cache-sans-js` : le contenu est visible sans JavaScript, et s'imprime.
- **Règle** · Floor · relecture : une Fenêtre ou un Panneau modal rend le focus au déclencheur à sa fermeture et se ferme par Échap ; un champ relie son libellé, son aide et son erreur.

## Échelle ou valeurs

<!-- jetons:debut accessibilite -->
| Jeton | Valeur | Emploi | Provenance |
|---|---|---|---|
| `dimension.cible-minimale` | 24 px | le côté minimal d'une cible | WCAG 2.2, critère 2.5.8 |
| `dimension.focus-epaisseur` | 2 px | l'épaisseur de l'anneau de focus | PR:l.77 (`outline: 2px solid var(--accent)`) |
| `dimension.focus-decalage` | 2 px | l'écart entre le contrôle et l'anneau | PR:l.77 (`outline-offset: 2px`) |
<!-- jetons:fin -->

L'anneau de focus est **orange**, parce que le focus est l'un des trois usages réservés de l'orange dans Produit (ADR 0005). Produit le prend par son rôle `focus` : `couleur.orange.aplat` en clair, `couleur.orange.texte-sombre` en sombre. L'orange des aplats ne tient pas 3:1 sur la surface relevée sombre, où flottent le Menu, l'Infobulle et la Fenêtre, et le décalage n'y change rien : autour du contrôle, c'est la même surface. Le rôle `focus` déclare ses paires sur `fond`, `surface` et `surface-relevee`, que la chaîne vérifie dans les deux thèmes. Il tient 3:1 sur les fonds où il se pose :

<!-- jetons:debut contraste-focus -->
| Jeton | Sur | Seuil | Ratio | Tient | Emploi |
|---|---|---|---|---|---|
| `couleur.orange.aplat` | `couleur.neutre.0` | 3:1 | 3,57:1 | oui | sur le papier, la surface claire |
| `couleur.orange.aplat` | `couleur.neutre.50` | 3:1 | 3,37:1 | oui | sur le fond clair de Produit |
| `couleur.orange.aplat` | `couleur.neutre.100` | 3:1 | 3,13:1 | oui | sur la surface relevée claire |
| `couleur.orange.aplat` | `couleur.neutre.950` | 3:1 | 5,12:1 | oui | sur l'aplat |
| `couleur.orange.aplat` | `couleur.neutre.900` | 3:1 | 4,44:1 | oui | sur le fond sombre |
| `couleur.orange.aplat` | `couleur.neutre.800` | 3:1 | 3,48:1 | oui | sur la surface sombre |
| `couleur.orange.aplat` | `couleur.neutre.700` | 3:1 | 2,33:1 | non | jamais : sur la surface relevée sombre, d'où le focus sombre en `texte-sombre` |
| `couleur.orange.texte-sombre` | `couleur.neutre.900` | 3:1 | 7,19:1 | oui | le focus sombre sur le fond sombre |
| `couleur.orange.texte-sombre` | `couleur.neutre.800` | 3:1 | 5,64:1 | oui | le focus sombre sur la surface sombre |
| `couleur.orange.texte-sombre` | `couleur.neutre.700` | 3:1 | 3,77:1 | oui | le focus sombre sur la surface relevée sombre |
<!-- jetons:fin -->

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **ACC-1** Le focus orange ne tient pas 3:1 sur la surface relevée sombre. | un rôle `focus` de Produit : `couleur.orange.aplat` en clair, `couleur.orange.texte-sombre` en sombre (3,77:1 sur `neutre.700`), paires à 3:1 sur `fond`, `surface` et `surface-relevee` |
| **ACC-2** Les jetons de focus | 2 px d'épaisseur, décalés de 2 px (l'AA ; 2.4.13 est AAA) |

## Accessibilité

Cette Fiche est la rubrique « Accessibilité » du Socle. Les critères WCAG 2.2 AA visés en premier, parce que les Supports y échouent aujourd'hui (spec #23, « Problème ») : 1.4.3 et 1.4.11 (contraste : texte blanc sur l'orange), 3.3.1 et 1.3.1 (erreurs de champ non reliées), 2.4.3 et 2.1.2 (focus perdu à la fermeture d'une Fenêtre), 1.4.1 (orange employé comme couleur de statut), 2.5.8 (cibles), 2.4.7 et 2.4.11 (focus visible et non masqué).

## À faire / À éviter

- **À faire** · Floor · test `contraste-des-paires` : déclarer les paires d'un nouveau rôle dans la source avant de l'employer.
- **À éviter** · Floor · relecture `anneau-de-focus` : écrire `outline: none` sans anneau de remplacement.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : doubler une erreur d'une icône et d'un texte.
- **À éviter** · Floor · test `cible-trop-petite` : un bouton de fermeture de 16 px sans zone élargie.

## Jetons

`dimension.cible-minimale`, `dimension.focus-epaisseur` et `dimension.focus-decalage` vivent dans `tokens/socle.tokens.json` et ne sortent pas en variable : Produit les choisit par ses rôles `focus` (la couleur, `--k-focus`, classe `outline-focus`), `focus-epaisseur` et `focus-decalage` (`--k-focus-epaisseur`, `--k-focus-decalage`). Les paires de contraste des rôles sont dans la source (`fr.katalyx.design.contraste`), calculées par `pnpm design:tokens`.
