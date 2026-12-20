---
nom: Avis
identifiant: [Notice]
statut: Prête
resume: Un message qui reste dans la page, en carré et titre du ton sur la surface, alerte pour une erreur.
plateformes: [react]
orange: —
lies: [Toaster, Status, Button]
---

# Avis

## Usage

L'Avis dit, dans la page, quelque chose qui doit rester lisible : un import refusé, un rendez-vous en retard, une information sur la page. Il remplace `StatusMessage` (ADR 0013).

- Il se pose au-dessus de ce qu'il concerne, sous l'[En-tête de page](en-tete-de-page.md) ou en tête d'un formulaire.
- Un message bref après une action, qui peut disparaître, est une [Annonce](annonce.md).
- L'erreur d'un seul champ s'écrit sous le [Champ](champ.md) ; un Avis la résume s'il y en a plusieurs.

## Anatomie

1. **Cadre** : le trait `trait` et le rayon, sur `surface` ; aucun fond d'état (#26).
2. **Carré** : celui du [Statut](statut.md), du ton, décoratif.
3. **Titre** : ce qui s'est passé, en `graisse-demi-grasse`, de la couleur du ton.
4. **Texte** facultatif : ce qu'on peut faire, à l'encre.
5. **Action** facultative : un Bouton, à droite.

## Variantes

| `tone` | Couleur | Rôle ARIA | Pour |
|---|---|---|---|
| `info` | `info` | `status` | une information sur la page |
| `success` | `succes` | `status` | un résultat qui reste à lire (un import fini, avec ses chiffres) |
| `warning` | `attention` | `status` | à surveiller : une relance en retard |
| `error` | `erreur` | `alert` | un échec : un import refusé |

Aucun ton n'est orange.

<!-- exemple avis:tons -->

<!-- exemple avis:titre-seul -->

## États

L'Avis n'a pas d'état interactif ; son action garde ceux du Bouton. En sombre, le ton prend sa valeur sombre, posé sur `surface` (jamais sur la surface relevée).

## Comportement

- Il est là tant que l'appelant le rend ; s'il se ferme, l'appelant lui donne un Bouton « Fermer ».
- Un Avis d'erreur est une alerte : il est lu dès qu'il apparaît.

## Rédaction

- **Règle** · Reflex · relecture : le titre dit ce qui s'est passé, le texte dit quoi faire (« La colonne Téléphone manque : ajoutez-la puis réessayez. »).
- **Règle** · Reflex · lint `exclamation` : aucun Avis ne finit par un point d'exclamation.

## Accessibilité

- `role="alert"` pour une erreur, `role="status"` pour les autres tons ; l'Avis doit être rendu quand le message change, pas présent vide.
- Le carré est décoratif ; le titre écrit porte le sens (WCAG 1.4.1).
- Chaque ton tient 4,5:1 sur `surface`, dans les deux thèmes.

Aucune touche propre : l'action de l'Avis est un Bouton.

## À faire / À éviter

- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : un titre écrit, pas un cadre coloré seul.
- **À éviter** · Reflex · relecture : un fond coloré d'état derrière l'Avis.
- **À faire** · Reflex · relecture : l'erreur en `role="alert"`, rendue quand elle arrive.
- **À éviter** · Floor · lint `element-deprecie` : un `StatusMessage` recopié.
- **À éviter** · Floor · lint `orange-en-statut` : un Avis orange.

## Jetons consommés

<!-- jetons:debut avis -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait` | `#e3dedd` | `#524b49` | le cadre |
| `texte` | `#161110` | `#f8f5f4` | le texte |
| `info` | `#1e4ea0` | `#85aff4` | le ton `info` |
| `succes` | `#2f6b3a` | `#79c685` | le ton `success` |
| `attention` | `#92600b` | `#f0b464` | le ton `warning` |
| `erreur` | `#b1243b` | `#e7809b` | le ton `error` |
| `graisse-demi-grasse` | 600 | 600 | le titre |
| `rayon` | 4 px | 4 px | le cadre |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Notice tone="error" title="Le fichier n’est pas importé." action={<Button>Choisir un autre fichier</Button>}>
  La colonne Téléphone manque : ajoutez-la puis réessayez.
</Notice>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `tone` | `'info' \| 'success' \| 'warning' \| 'error'` | exigé | le ton, et le rôle ARIA |
| `title` | `string` | exigé | ce qui s'est passé |
| `children` | `ReactNode` | — | ce qu'on peut faire |
| `action` | `ReactNode` | — | un Bouton |
| `className` | `string` | — | la mise en page seulement |
