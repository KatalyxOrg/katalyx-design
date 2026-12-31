---
nom: Liste de définitions
identifiant: [DefinitionList]
statut: Prête
resume: Le corps d'une fiche, en paires terme et valeur sur un vrai dl.
plateformes: [react]
orange: —
lies: [Panel, Card, Status]
---

# Liste de définitions

## Usage

La Liste de définitions montre les données d'une fiche : société, téléphone, source, statut. Elle remplace `InfoBlock` (ADR 0013) et fait le corps d'une fiche, dans un [Panneau](panneau.md) ou une [Carte](carte.md).

- Une paire par donnée ; la valeur peut être un lien, un [Statut](statut.md) ou une [Étiquette](etiquette.md).
- Des données à comparer d'une fiche à l'autre vont dans une [Table](table.md).
- Une donnée à modifier sur place est un [Champ](champ.md), dans un formulaire.

## Anatomie

1. **Liste** : un `<dl>`.
2. **Terme** (`<dt>`) : `taille-corps`, `texte-secondaire`.
3. **Valeur** (`<dd>`) : `taille-corps`, `texte`, coupée aux mots longs (une adresse e-mail).

## Variantes

- **`inline`** (défaut) : le terme à gauche, dans une colonne de la largeur du plus long terme ; chaque paire a la hauteur minimale `hauteur-controle`.
- **`stacked`** : le terme au-dessus de sa valeur, pour un Panneau étroit ou un écran mobile.

<!-- exemple liste-de-definitions:en-ligne -->

<!-- exemple liste-de-definitions:empilee -->

## États

La Liste de définitions n'a pas d'état interactif ; ses valeurs gardent les leurs (un lien, un Bouton). En sombre, les rôles prennent leur valeur sombre.

## Comportement

Aucun : l'appelant change les valeurs. Une valeur absente s'écrit « — ».

## Rédaction

- **Règle** · Reflex · relecture : un terme est un nom court, sans deux-points (« Téléphone »).
- **Règle** · Reflex · relecture : une valeur absente s'écrit « — », jamais « N/A » ni une case vide.

## Accessibilité

- Un vrai `<dl>`, chaque paire dans un `<div>` (HTML permis) : le lecteur d'écran annonce la liste et le nombre de paires.
- Le terme se distingue de la valeur par sa couleur et sa place, jamais par la couleur seule : il précède la valeur.

Aucune touche : la liste n'est pas interactive.

## À faire / À éviter

- **À faire** · Reflex · relecture : un `<dl>` pour les données d'une fiche.
- **À éviter** · Floor · lint `element-deprecie` : un `InfoBlock` recopié.
- **À faire** · Reflex · relecture : la variante `stacked` dans un Panneau étroit.
- **À éviter** · Reflex · relecture `kit-de-cartes` : une Carte par donnée.

## Jetons consommés

<!-- jetons:debut liste-de-definitions -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | la valeur |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | le terme |
| `taille-corps` | 13 px | 13 px | le terme et la valeur |
| `hauteur-controle` | 32 px | 32 px | la hauteur minimale d'une paire en ligne |
| `espace-4` | 16 px | 16 px | l'écart entre terme et valeur |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<DefinitionList
  items={[
    { term: 'Société', description: 'Cabinet comptable' },
    { term: 'Statut', description: <Status tone="info">Rendez-vous pris</Status> },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `items` | `{ term: string; description: ReactNode }[]` | exigé | les paires |
| `layout` | `'inline' \| 'stacked'` | `'inline'` | le terme à gauche ou au-dessus |
| `className` | `string` | — | la mise en page seulement |
