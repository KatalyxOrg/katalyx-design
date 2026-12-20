---
nom: Infobulle
identifiant: [Tooltip]
statut: Prête
resume: Un texte court qui précise un contrôle, au survol comme au focus du clavier, sur Base UI.
plateformes: [react]
orange: —
lies: [Button, Menu]
---

# Infobulle

## Usage

L'Infobulle précise un contrôle en quelques mots : le nom d'un Bouton à icône seule, le sens d'un score. Elle remplace les attributs `title` des Supports, que le clavier n'atteint pas. Elle part de la primitive Tooltip de **Base UI** (ADR 0008).

- Elle ne porte jamais une information nécessaire : ce qui compte est écrit à l'écran.
- Elle ne contient ni lien ni bouton : un contenu interactif attend la Carte flottante (P3).
- Elle ne nomme pas son déclencheur : un Bouton à icône seule garde son `aria-label`.
- **Sur ce qui n'est pas un contrôle** (un chiffre d'une tuile, un en-tête de groupe, un terme d'une Liste de définitions, un texte tronqué dans une Table) : elle se pose sur l'élément natif lui-même (`<span>`), qu'elle rend focalisable (`tabIndex={0}`) et qu'elle décrit (`aria-describedby`). Le texte tronqué garde sa valeur entière dans l'Infobulle.
- **Jamais sur un Bouton désactivé** : il ne reçoit pas le focus, l'Infobulle n'y serait vue qu'à la souris. La raison d'un Bouton désactivé (« Un enregistrement est requis pour partager ») s'écrit en texte visible à côté, en `texte-secondaire`.

<!-- exemple infobulle:icone-seule -->

<!-- exemple infobulle:precision -->

## Anatomie

1. **Déclencheur** : le contrôle qu'elle précise (un Bouton, un lien), qu'elle reçoit en enfant.
2. **Bulle** : flottante à `espace-2` du déclencheur, sur `surface-flottante`, bord `trait-flottant`, rayon `rayon`, `ombre-flottant` en clair, marges `espace-2` et `espace-1`, 240 px au plus.
3. **Texte** : `taille-legende`, `texte`.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `side` | `top` (défaut), `bottom`, `left`, `right` | le côté du déclencheur ; elle se retourne si la place manque |

## États

| État | Rendu |
|---|---|
| Fermée | rien n'est rendu |
| Ouverte | la bulle, après 300 ms de survol, ou dès le focus du clavier ; fondu de `duree-rapide` |

En sombre, la bulle prend la surface relevée et son trait, sans ombre.

## Comportement

- Elle s'ouvre au survol (après 300 ms) et au focus du clavier, et se ferme quand le pointeur ou le focus s'en va.
- Échap la ferme sans déplacer le focus.
- Le pointeur peut passer sur la bulle sans qu'elle se ferme (WCAG 1.4.13).

## Rédaction

- **Règle** · Reflex · relecture : quelques mots, sans point final pour un nom (« Appeler le décideur »), une phrase pour une précision.
- **Règle** · Reflex · relecture : elle ne répète pas le libellé visible du contrôle.

## Accessibilité

- Elle double ce qui est visible ou le nom accessible ; elle n'en tient jamais lieu.
- Elle s'ouvre au focus du clavier, se ferme à Échap, reste ouverte au survol de la bulle (WCAG 1.4.13).
- Les gardes de focus de Base UI sont invisibles et renvoient le focus.

| Touche | Effet |
|---|---|
| Tab | le focus du déclencheur l'ouvre |
| Échap | la ferme |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Floor · lint `bouton-icone-sans-nom` : nommer un Bouton à icône seule par `aria-label`, l'Infobulle en plus.
- **À éviter** · Reflex · relecture : un attribut `title` à la place de l'Infobulle.
- **À faire** · Reflex · relecture : un texte court, qui précise sans répéter.
- **À faire** · Reflex · relecture : l'aide d'un chiffre ou d'un texte tronqué sur l'élément natif lui-même, que l'Infobulle rend focalisable.
- **À éviter** · Floor · relecture : une Infobulle sur un Bouton désactivé pour dire pourquoi il l'est ; la raison s'écrit à côté.
- **À éviter** · Reflex · relecture : un lien ou un bouton dans une Infobulle.

## Jetons consommés

<!-- jetons:debut infobulle -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface-flottante` | `#fdfcfc` | `#524b49` | le fond de la bulle |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `texte` | `#161110` | `#f8f5f4` | le texte |
| `taille-legende` | 12 px | 12 px | le texte |
| `duree-rapide` | 100 ms | 100 ms | le fondu |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Tooltip content="Appeler le décideur">
  <Button icon={<Phone />} aria-label="Appeler" />
</Tooltip>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `content` | `string` | exigé | le texte |
| `children` | `ReactElement` | exigé | le déclencheur : un contrôle, ou un élément natif qu'elle rend focalisable et décrit |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | le côté |
| `open`, `defaultOpen`, `onOpenChange` | | — | l'état ouvert, s'il est tenu par l'appelant |
