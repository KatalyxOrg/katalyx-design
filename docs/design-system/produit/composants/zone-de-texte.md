---
nom: Zone de texte
identifiant: [TextArea]
statut: Prête
resume: Une saisie sur plusieurs lignes, avec l'API du Champ.
plateformes: [react]
orange: focus
lies: [TextField]
---

# Zone de texte

## Usage

La Zone de texte recueille un texte libre de plusieurs lignes : une note d'appel, un motif, un message. Elle remplace `Textarea`, avec la même API que le [Champ](champ.md), aide comprise.

- Une saisie d'une ligne prend le Champ.
- Elle grandit en hauteur à la main (poignée), jamais en largeur : sa largeur est celle de la mise en page.

## Anatomie

1. **Libellé** : relié, au-dessus, comme celui du Champ.
2. **Zone** : un `<textarea>` natif, trois lignes par défaut (`rows`), sur `surface`, contour `trait-controle`, rayon `rayon`, marges `espace-3` et `espace-2`.
3. **Aide** et **erreur** : sous la zone, comme celles du Champ.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `rows` | un nombre (défaut 3) | la hauteur au départ |
| `hideLabel` | `true` | le libellé reste pour le lecteur d'écran, masqué à l'écran |

## États

| État | Rendu |
|---|---|
| Repos | contour `trait-controle` |
| Focus | anneau `focus`, instantané |
| Erreur | contour `erreur`, message dessous, `aria-invalid` |
| Désactivé | `disabled` natif, opacité 50 % |

<!-- exemple zone-de-texte:etats -->

## Comportement

- Entrée passe à la ligne ; elle n'envoie jamais le formulaire.
- La poignée agrandit la zone en hauteur seulement (`resize: vertical`).
- L'erreur vient de l'appelant, comme pour le Champ.

## Rédaction

- **Règle** · Reflex · relecture : le libellé nomme le contenu attendu (« Note », « Motif »).
- **Règle** · Reflex · relecture : une limite de longueur se dit dans l'aide avant d'être une erreur (« 500 caractères au plus. »).
- **Règle** · Reflex · relecture : l'erreur dit ce qui s'est passé, puis quoi faire (« Le motif est vide : dites pourquoi le lead est perdu. »).

## Accessibilité

- Libellé par `htmlFor`, aide et erreur par `aria-describedby`, `aria-invalid` sur erreur, `id` par `useId` (WCAG 1.3.1, 3.3.1).
- Le contour tient 3:1 sur `surface` et `fond` (WCAG 1.4.11).

| Touche | Effet |
|---|---|
| Tab | entre dans la zone (Tab n'insère pas de tabulation) |
| Entrée | passe à la ligne |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : annoncer une limite de longueur dans l'aide.
- **À éviter** · Reflex · relecture : une Zone de texte pour une donnée d'une ligne (un nom, un numéro).
- **À faire** · Reflex · relecture : laisser la largeur à la mise en page de l'appelant.
- **À éviter** · Reflex · lint `classname-visuel` : changer le contour, la police ou la taille par `className`.

## Jetons consommés

<!-- jetons:debut zone-de-texte -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour |
| `texte` | `#161110` | `#f8f5f4` | la saisie, le libellé |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | l'invite, l'aide |
| `erreur` | `#b1243b` | `#e7809b` | le contour et le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `rayon` | 4 px | 4 px | l'arrondi |
| `taille-corps` | 13 px | 13 px | la saisie, le libellé |
| `taille-legende` | 12 px | 12 px | l'aide, l'erreur |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<TextArea label="Note" hint="Visible par toute l'équipe." rows={4} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le libellé |
| `hint` | `string` | — | l'aide, reliée |
| `error` | `string` | — | l'erreur, reliée, qui pose `aria-invalid` |
| `hideLabel` | `boolean` | `false` | masque le libellé à l'écran |
| `rows` | `number` | `3` | la hauteur au départ |
| `id` | `string` | `useId()` | l'id de la zone |
| `className` | `string` | — | la mise en page du bloc |
| `ref` | `Ref<HTMLTextAreaElement>` | — | le `<textarea>` |

Les autres attributs de `<textarea>` passent à la zone.
