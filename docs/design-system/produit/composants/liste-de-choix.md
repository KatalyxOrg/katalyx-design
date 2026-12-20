---
nom: Liste de choix
identifiant: [Select]
statut: Prête
resume: Un choix dans une liste fermée, par le <select> natif, avec l'API du Champ.
plateformes: [react]
orange: focus
lies: [TextField, Menu]
---

# Liste de choix

## Usage

La Liste de choix fait choisir une valeur dans une liste fermée : un statut, une source, une organisation. Elle part du `<select>` natif (ADR 0008), qui tient seul le clavier, la recherche par lettre et le lecteur d'écran, et remplace les `<select>` bruts des filtres.

- Une liste de plus d'une quinzaine d'options, ou qu'on filtre en tapant, attend la Combobox (P3).
- Une action (« Archiver ») n'est pas un choix : elle va dans un [Menu](menu.md).
- Deux à quatre options toujours visibles prennent le Choix segmenté (rang 5).
- Le sélecteur d'organisation reste une Liste de choix (hors inventaire).

<!-- exemple liste-de-choix:etats -->

## Anatomie

1. **Libellé** : relié, au-dessus, comme celui du Champ ; masquable pour un filtre (`hideLabel`).
2. **Liste** : un `<select>` natif, haut de `hauteur-controle`, sur `surface`, contour `trait-controle`, rayon `rayon`.
3. **Chevron** : une icône Lucide de 16 px à droite, décorative.
4. **Invite** (facultative) : une première option vide qu'on ne peut pas choisir (« Choisir un statut »).
5. **Aide** et **erreur** : sous la liste, comme celles du Champ.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `placeholder` | une phrase | l'invite, choisie tant que rien ne l'est |
| `hideLabel` | `true` | le libellé masqué à l'écran : un filtre dans une barre |
| `options[].disabled` | `true` | une option visible qu'on ne peut pas choisir |

<!-- exemple liste-de-choix:filtre -->

## États

| État | Rendu |
|---|---|
| Repos | contour `trait-controle` |
| Focus | anneau `focus`, instantané |
| Ouverte | la liste du navigateur, dans le thème du `color-scheme` |
| Erreur | contour `erreur`, message dessous, `aria-invalid` |
| Désactivée | `disabled` natif, opacité 50 % |

## Comportement

- Le choix se fait au clavier (flèches, lettre, Entrée) ou à la souris, par le navigateur.
- Contrôlée (`value`, `onChange`) ou non (`defaultValue`). Avec une invite et sans valeur, l'invite est choisie au départ.
- Une seule valeur : pas de `multiple` (un choix multiple passe par des Cases à cocher ou un Menu à cases).

## Rédaction

- **Règle** · Reflex · relecture : le libellé nomme ce qu'on choisit (« Statut »), l'invite commence par un verbe (« Choisir un statut »).
- **Règle** · Reflex · relecture : les options sont courtes, sans article, dans un ordre qui a un sens (le cycle d'un lead, puis l'alphabet).
- **Règle** · Reflex · relecture : l'erreur dit ce qui manque, puis quoi faire (« Aucun statut choisi : choisissez-en un. »).

## Accessibilité

- Rôle `combobox` natif, nommé par son libellé ; aide et erreur par `aria-describedby`, `aria-invalid` sur erreur, `id` par `useId`.
- Le chevron est décoratif ; le libellé masqué reste lu.
- Le contour tient 3:1 sur `surface` et `fond` (WCAG 1.4.11).

| Touche | Effet |
|---|---|
| Tab | atteint la liste |
| Flèches, lettre | changent le choix (natif) |
| Espace, Alt + Bas | ouvrent la liste (natif) |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : garder le `<select>` natif pour un choix fermé, plutôt qu'une liste recodée.
- **À éviter** · Reflex · relecture : une Liste de choix pour lancer une action : c'est un Menu.
- **À faire** · Reflex · relecture : un libellé masqué plutôt qu'aucun libellé pour un filtre.
- **À éviter** · Reflex · lint `classname-visuel` : changer la hauteur ou le contour d'une Liste de choix par `className`.

## Jetons consommés

<!-- jetons:debut liste-de-choix -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour |
| `texte` | `#161110` | `#f8f5f4` | la valeur, le libellé |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | le chevron, l'aide |
| `erreur` | `#b1243b` | `#e7809b` | le contour et le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `rayon` | 4 px | 4 px | l'arrondi |
| `hauteur-controle` | 32 px | 32 px | la hauteur |
| `taille-corps` | 13 px | 13 px | la valeur, le libellé |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Select
  label="Statut"
  placeholder="Choisir un statut"
  options={[
    { value: 'nouveau', label: 'Nouveau' },
    { value: 'qualifie', label: 'Qualifié' },
  ]}
  value={statut}
  onChange={(e) => setStatut(e.target.value)}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le libellé |
| `options` | `{ value: string; label: string; disabled?: boolean }[]` | exigé | les options |
| `placeholder` | `string` | — | l'invite, première option vide |
| `hint` | `string` | — | l'aide, reliée |
| `error` | `string` | — | l'erreur, reliée, qui pose `aria-invalid` |
| `hideLabel` | `boolean` | `false` | masque le libellé à l'écran |
| `id` | `string` | `useId()` | l'id de la liste |
| `className` | `string` | — | la mise en page du bloc |
| `ref` | `Ref<HTMLSelectElement>` | — | le `<select>` |

Les autres attributs de `<select>` passent à la liste, sauf `multiple` et `children`.
