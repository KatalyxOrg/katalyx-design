---
nom: Mouvement
statut: Brouillon
resume: Trois durées et deux courbes pour les transitions d'interface, ce qui peut bouger, et le mouvement réduit.
---

# Mouvement

## Rôle

Le Mouvement fixe comment une interface change d'état : trois durées, deux courbes, et ce qu'une transition a le droit d'animer. Le mouvement sert à **suivre un changement** (un Menu qui s'ouvre, une Fenêtre qui arrive), jamais à décorer une arrivée sur la page.

- **Produit** anime ses changements d'état, brièvement.
- **Éditorial** ne bouge pas : un document se lit et s'imprime. Seules les variantes interactives permises à l'écran (frise en direct, détails dépliés, ADR 0016) changent d'état, sans animation d'entrée.
- Elle ne fixe pas : le Temps fort du footer de katalyx.fr, qui relève de son Support.

**Aucune durée, aucune courbe ni aucune transition ne figure dans les deux prototypes.** Les valeurs ci-dessous sont des propositions sans relevé, prises dans deux références : le design system de Kather (référence de méthode de ce dépôt) et le rapport hallmark. À arbitrer.

## Règles

- **Règle** · Reflex · relecture `transition-hors-liste` : une transition n'anime que `transform` et `opacity`, avec un jeton de durée et de courbe ; jamais `transition: all`.
- **Règle** · Floor · relecture `mouvement-reduit-ignore` : en mouvement réduit, une transition devient instantanée, ou un fondu d'opacité de `duree.rapide` au plus.
- **Règle** · Floor · relecture `fondu-d-apparition` : aucun bloc n'apparaît en fondu ou en glissant à son entrée dans la page.
- **Règle** · Reflex · relecture `rebond` : pas de rebond ni de dépassement sur un état d'interface.
- **Règle** · Floor · relecture `anneau-de-focus` : le focus apparaît instantanément, jamais en fondu.
- **Règle** · Floor · relecture `defilement-automatique` : rien ne bouge seul sans pause possible.

## Échelle ou valeurs

<!-- jetons:debut mouvement -->
| Jeton | Valeur | Autre option (hallmark) | Emploi | Provenance |
|---|---|---|---|---|
| `duree.rapide` | 100 ms | 120 ms | survol, focus d'un contrôle, Infobulle | Kather, `duree-rapide` |
| `duree.moyenne` | 180 ms | 220 ms | Menu, liste déroulante, Onglets | Kather, `duree-moyenne` |
| `duree.lente` | 280 ms | 420 ms | Fenêtre, Panneau | Kather, `duree-lente` |
| `courbe.entree` | `cubic-bezier(0.2, 0, 0, 1)` | — | ce qui arrive : décélère | Kather, `courbe-entree` |
| `courbe.sortie` | `cubic-bezier(0.4, 0, 1, 1)` | — | ce qui part : accélère | Kather, `courbe-sortie` |
<!-- jetons:fin -->

Les références : le design system de Kather, `packages/design/tokens/roles.tokens.json` (dépôt KatalyxOrg/kather) ; le rapport hallmark de la branche `research/hallmark` (trois durées, `transform` et `opacity` seulement, un repli `prefers-reduced-motion`, jamais `transition: all`).

### À trancher

| Question | Proposée | Autre option | Provenance |
|---|---|---|---|
| **MOU-1** Les trois durées | 100 / 180 / 280 ms (Kather, une interface dense) | 120 / 220 / 420 ms (hallmark) | aucun relevé |
| **MOU-2** Les courbes | les deux de Kather, entrée et sortie | une seule courbe, `ease-out` | aucun relevé |
| **MOU-3** Le mouvement réduit : l'ADR 0009 ne prévoit que les modificateurs `declinaison` et `theme`. | une `@media (prefers-reduced-motion: reduce)` écrite par la chaîne dans `produit.css`, qui ramène `moyenne` et `lente` à 0 | un troisième modificateur `mouvement` dans le resolver (amendement de l'ADR 0009) | Kather (modificateur `mouvement`) |

## Accessibilité

- Le réglage du mouvement réduit du système est suivi (WCAG 2.3.3, `mouvement-reduit-ignore`).
- Rien ne clignote plus de trois fois par seconde (WCAG 2.3.1), et rien ne bouge seul sans pause (WCAG 2.2.2).
- Le contenu ne dépend pas d'une animation pour être lisible : il est là sans JavaScript (`contenu-cache-sans-js`).

## À faire / À éviter

- **À faire** · Reflex · relecture `transition-hors-liste` : ouvrir un Menu par `opacity` et `transform`, en `duree.moyenne`.
- **À éviter** · Reflex · relecture `transition-hors-liste` : écrire `transition: all 0.3s`, ou animer une hauteur.
- **À faire** · Floor · relecture `mouvement-reduit-ignore` : couper la transition d'une Fenêtre en mouvement réduit.
- **À éviter** · Floor · relecture `fondu-d-apparition` : faire glisser les sections d'une page à l'arrivée.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json` (`duree.*`, `courbe.*`). Elles ne sortent jamais en variable : à l'arbitrage, Produit les choisit par des rôles (`--k-duree-*`, `--k-courbe-*`), et le pont Tailwind, qui vide aujourd'hui `ease` et `animate`, n'exposera que ces jetons. Éditorial n'a aucun rôle de mouvement.
