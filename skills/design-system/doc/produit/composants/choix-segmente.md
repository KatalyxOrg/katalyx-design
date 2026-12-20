---
nom: Choix segmenté
identifiant: [SegmentedControl]
statut: Prête
resume: Deux à cinq choix exclusifs côte à côte, un groupe radio parcouru aux flèches.
plateformes: [react]
orange: sélection
lies: [ThemeChoice, StatusCounters, Tabs]
---

# Choix segmenté

## Usage

Le Choix segmenté fait choisir une option parmi deux à cinq, toutes visibles : la présentation d'une liste (« Liste », « Tableau »), une période (« Jour », « Semaine »). Il remplace la part bascule de `FilterBar` (ADR 0013) et porte le [Choix du thème](choix-du-theme.md).

- Le choix prend effet tout de suite, sans bouton Valider.
- Plus de cinq options, ou des libellés longs : la [Liste de choix](liste-de-choix.md).
- Une question d'un formulaire, qui se valide avec lui, ou des options qui portent une aide : le [Choix unique](choix-unique.md).
- Un filtre par statut, avec ses nombres : les [Compteurs de statut](compteurs-de-statut.md).
- Changer de vue dans une fiche : les [Onglets](onglets.md).

<!-- exemple choix-segmente:vues -->

## Anatomie

1. **Nom du groupe** : `taille-legende`, `graisse-demi-grasse`, `texte-secondaire`, au-dessus ; il peut être masqué (`hideLabel`), il reste lu.
2. **Piste** : un cadre `trait-controle` de la hauteur `hauteur-controle`, sur `surface`.
3. **Segment** : un libellé texte, jamais une icône seule. Le segment coché prend la `selection` et la `graisse-demi-grasse`.

## Variantes

- **Par défaut** : la piste prend la largeur de ses segments.
- **`fullWidth`** : la piste prend toute la largeur, en segments égaux (le Choix du thème, dans un panneau étroit).

<!-- exemple choix-segmente:variantes -->

## États

| État | Rendu |
|---|---|
| Repos | libellé `texte-secondaire`, sans fond |
| Survol | fond `surface-relevee`, libellé `texte` |
| Coché | fond `selection`, libellé `texte`, `graisse-demi-grasse` |
| Focus | anneau `focus`, instantané |
| Désactivé | opacité réduite, sauté par les flèches |

En sombre, `selection` passe au brun sombre ; ses paires de texte tiennent 4,5:1.

## Comportement

- Un seul arrêt de Tab : le segment coché (le premier actif si rien n'est coché).
- Les flèches déplacent le choix **et** le focus, en boucle, en sautant un segment désactivé ; Début et Fin vont aux extrêmes.
- Un clic coche le segment ; Espace et Entrée aussi.

## Rédaction

- **Règle** · Reflex · relecture : un segment est un mot ou deux, de même nature que ses voisins (« Jour », « Semaine », « Mois »).
- **Règle** · Reflex · relecture : le nom du groupe dit ce qu'on choisit (« Vue », « Période »), même s'il est masqué.

## Accessibilité

- Patron ARIA `radiogroup` : le groupe est nommé par son nom (`aria-labelledby`) ; chaque segment est un `role="radio"` avec `aria-checked`.
- La graisse double le fond de la `selection` : le choix ne repose pas sur la couleur seule (WCAG 1.4.1).
- Chaque segment fait au moins `hauteur-controle` de haut, au-dessus de la cible minimale.

| Touche | Effet |
|---|---|
| Tab | entre sur le segment coché, puis sort du groupe |
| Gauche, Haut | coche le segment précédent |
| Droite, Bas | coche le segment suivant |
| Début, Fin | coche le premier, le dernier |
| Espace, Entrée | coche le segment qui a le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : des libellés texte, courts, sur chaque segment.
- **À éviter** · Floor · lint `bouton-icone-sans-nom` : un segment fait d'une seule icône, sans nom.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : la graisse en plus de la `selection` pour le segment coché.
- **À éviter** · Floor · lint `element-deprecie` : une `FilterBar` recopiée pour une bascule.
- **À éviter** · Reflex · relecture : un Choix segmenté qui demande un bouton Valider.

## Jetons consommés

<!-- jetons:debut choix-segmente -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | la piste |
| `trait-controle` | `#888280` | `#a9a3a2` | le cadre de la piste |
| `selection` | `#fcebe6` | `#3a221b` | le segment coché |
| `surface-relevee` | `#f0edec` | `#524b49` | le survol |
| `texte` | `#161110` | `#f8f5f4` | le segment coché |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les autres segments, le nom du groupe |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `hauteur-controle` | 32 px | 32 px | la hauteur de la piste |
| `rayon` | 4 px | 4 px | la piste et les segments |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<SegmentedControl
  label="Vue"
  value={vue}
  onValueChange={setVue}
  options={[
    { value: 'liste', label: 'Liste' },
    { value: 'tableau', label: 'Tableau' },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le nom du groupe |
| `hideLabel` | `boolean` | `false` | masque le nom, qui reste lu |
| `options` | `{ value, label, disabled? }[]` | exigé | les segments |
| `value`, `onValueChange` | `string`, `(value) => void` | — | le choix, tenu par l'appelant |
| `defaultValue` | `string` | le premier actif | le choix au départ, tenu par le Composant |
| `fullWidth` | `boolean` | `false` | des segments égaux sur toute la largeur |
| `className` | `string` | — | la mise en page seulement |
