---
nom: Barre de progression
identifiant: [ProgressBar]
statut: Prête
resume: L'avancement d'une tâche ou d'un objectif, nommé, dit en texte, rempli à l'encre.
plateformes: [react]
orange: —
lies: [Status, Notice]
---

# Barre de progression

## Usage

La Barre de progression montre où en est une tâche longue (un import) ou un objectif (les appels du jour). Elle remplace les `div` à largeur en `style` des Supports (ADR 0013).

- Une valeur connue seulement ; une attente sans fin connue prend l'état `loading` du [Bouton](bouton.md).
- Un état (abouti, en échec) se dit par un [Statut](statut.md) ou un [Avis](avis.md), pas par la couleur de la barre.

## Anatomie

1. **Libellé** : ce qui progresse, en `taille-legende`, `graisse-demi-grasse`.
2. **Valeur** : à droite, en chiffres tabulaires (« 42 % », ou le texte de l'appelant : « 12 appels sur 40 »).
3. **Piste** : 8 px de haut, `surface-relevee`, au rayon de Produit.
4. **Remplissage** : `texte`, de la part atteinte.

## Variantes

Aucune : le remplissage est toujours à l'encre. Ni orange (l'orange marque l'action), ni couleur d'état.

<!-- exemple barre-de-progression:valeurs -->

## États

| État | Rendu |
|---|---|
| En cours | le remplissage avance par `transform`, en `duree-moyenne` |
| Complet | la piste remplie ; la valeur au-delà du maximum est ramenée au maximum |

En sombre, `texte` et `surface-relevee` prennent leurs valeurs sombres ; le remplissage tient 3:1 sur la piste.

## Comportement

- L'appelant met à jour `value` ; la barre la borne entre 0 et `max`.
- Le remplissage avance par `transform` (règle `transition-hors-liste`), coupé en mouvement réduit.

## Rédaction

- **Règle** · Reflex · relecture : le libellé nomme la tâche ou l'objectif (« Import des leads »), sans pourcentage.
- **Règle** · Reflex · relecture : `valueText` dit la valeur en unités utiles quand le pourcentage ne dit rien (« 12 appels sur 40 »).

## Accessibilité

- `role="progressbar"`, nommé par son libellé visible, avec `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, et `aria-valuetext` quand l'appelant le donne.
- La valeur écrite double le remplissage (WCAG 1.4.1).

Aucune touche : la barre n'est pas interactive.

## À faire / À éviter

- **À faire** · Reflex · relecture : une valeur écrite à côté de la barre.
- **À éviter** · Reflex · relecture `orange-plafond` : une barre orange.
- **À faire** · Reflex · relecture `transition-hors-liste` : une avance par `transform`, jamais par la largeur.
- **À éviter** · Floor · relecture `sens-par-la-couleur-seule` : une barre rouge pour dire l'échec, sans texte.

## Jetons consommés

<!-- jetons:debut barre-de-progression -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | le remplissage, le libellé |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la valeur |
| `surface-relevee` | `#f0edec` | `#524b49` | la piste |
| `taille-legende` | 12 px | 12 px | le libellé, la valeur |
| `duree-moyenne` | 180 ms | 180 ms | l'avance du remplissage |
| `courbe-sortie` | `cubic-bezier(0.4, 0, 1, 1)` | `cubic-bezier(0.4, 0, 1, 1)` | l'avance du remplissage |
| `rayon` | 4 px | 4 px | la piste |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<ProgressBar label="Appels du jour" value={12} max={40} valueText="12 appels sur 40" />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | ce qui progresse |
| `value` | `number` | exigé | la valeur atteinte |
| `max` | `number` | `100` | la valeur pleine |
| `valueText` | `string` | le pourcentage | la valeur dite en texte |
| `className` | `string` | — | la mise en page seulement |
