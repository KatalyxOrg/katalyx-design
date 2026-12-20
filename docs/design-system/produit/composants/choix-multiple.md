---
nom: Choix multiple
identifiant: [CheckboxGroup]
statut: Prête
resume: Une question à plusieurs réponses dans un formulaire, des Cases à cocher sous une légende, avec l'aide et l'erreur reliées.
plateformes: [react]
orange: sélection
lies: [Checkbox, RadioGroup]
---

# Choix multiple

## Usage

Le Choix multiple pose une question à plusieurs réponses dans un formulaire : les outils qu'on emploie, les modules qui intéressent, les réponses d'un questionnaire public. Il assemble les [Cases à cocher](case-a-cocher.md) d'une même question sous une légende, avec l'aide et l'erreur de la question, comme le [Choix unique](choix-unique.md) le fait pour une réponse.

- Une seule réponse possible : le [Choix unique](choix-unique.md).
- Un oui ou non isolé (« Recevoir le compte rendu ») : une [Case à cocher](case-a-cocher.md) seule.
- Plus de sept options, ou une liste qui dépend des données : une Table à sélection, ou un Menu à cases dans une barre de filtres.
- Une question faite d'autres contrôles (une grille de Choix uniques, une note dessinée par le Support) se pose dans un `<fieldset>` du Support ; chaque contrôle y reçoit l'aide et l'erreur de la question par `aria-describedby`, et l'état invalide par `aria-invalid` ou `invalid`.

<!-- exemple choix-multiple:question -->

## Anatomie

1. **Groupe** : un `<fieldset>` sans cadre.
2. **Légende** : une `<legend>`, `taille-corps`, `graisse-demi-grasse`, au-dessus ; toujours écrite et affichée.
3. **Aide** et **erreur** de la question : sous la légende, au-dessus des options.
4. **Option** : une [Case à cocher](case-a-cocher.md), cible de 24 × 24 px, case de 16 px, libellé à droite ; cochée, la case prend l'`accent` avec la coche à l'encre (`sur-accent`).
5. **Aide** de l'option : facultative, `taille-legende`, `texte-secondaire`, alignée sur le libellé.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `orientation` | `vertical` (défaut) | les options en colonne |
| `orientation` | `horizontal` | les options en ligne, qui passent à la ligne ; sous 24 rem de conteneur (`@container`), elles reviennent en colonne |

La bascule de `horizontal` dépend de la largeur du conteneur, jamais de celle de l'écran, comme pour le Choix unique.

<!-- exemple choix-multiple:horizontal -->

## États

| État | Rendu |
|---|---|
| Non cochée | case `surface`, contour `trait-controle` |
| Cochée | case `accent`, coche `sur-accent` |
| Focus | anneau `focus` autour de la case, instantané |
| Erreur | contour `erreur` des cases, message sous la légende, `aria-invalid` sur chaque case |
| Désactivé | opacité 50 % de l'option (tout le groupe par `disabled`, ou une option) |

<!-- exemple choix-multiple:erreur -->

## Comportement

- Chaque case est un arrêt de Tab, dans l'ordre des options ; une case désactivée est sautée. Espace coche et décoche, un clic sur le libellé aussi.
- Contrôlé (`value`, `onValueChange`) ou non (`defaultValue`, tenu par le navigateur : la réinitialisation du formulaire y revient) ; `onValueChange` reçoit les valeurs cochées dans l'ordre des options, jamais dans l'ordre des clics.
- Dans un formulaire, chaque case cochée envoie sa valeur sous `name` ; sans `name`, un nom tiré de `useId` tient le groupe.
- Le message d'erreur est dit une fois, sous la légende : une case n'en porte pas à elle.

## Rédaction

- **Règle** · Reflex · relecture : la légende pose la question ou nomme ce qu'on choisit (« Les outils que vous employez »), jamais « Cochez les options ».
- **Règle** · Reflex · relecture : l'aide dit si le nombre de réponses est borné (« Trois au plus. »).
- **Règle** · Reflex · relecture : l'erreur dit ce qui manque, puis quoi faire (« Aucun outil choisi : cochez ceux que vous employez. »).

## Accessibilité

- Rôle `group` natif du `<fieldset>`, nommé par sa `<legend>` ; l'aide et l'erreur de la question sont reliées au `<fieldset>` par `aria-describedby`.
- Chaque option est une `checkbox` native, nommée par son libellé ; son aide lui est reliée par `aria-describedby`. En erreur, chaque case porte `aria-invalid`.
- Les ids viennent de `useId` : deux groupes homonymes restent distincts.
- La cible fait 24 × 24 px (WCAG 2.5.8) ; la case tient 3:1 par son contour (WCAG 1.4.11) ; la coche à l'encre tient 5,1:1 sur l'orange.
- La case cochée se lit par la coche, pas par l'orange seul (WCAG 1.4.1).

| Touche | Effet |
|---|---|
| Tab | case suivante, en sautant une case désactivée, puis sort du groupe |
| Maj+Tab | case précédente |
| Espace | coche ou décoche la case qui a le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : une légende écrite et affichée pour chaque Choix multiple.
- **À éviter** · Reflex · relecture : des Cases à cocher posées à la suite sous un titre voisin, sans groupe ni légende.
- **À faire** · Floor · test `texte-sur-orange` : la coche à l'encre sur la case orange, jamais en blanc.
- **À éviter** · Floor · relecture `sens-par-la-couleur-seule` : une case cochée marquée par la couleur seule, sans la coche.
- **À faire** · Reflex · relecture : l'erreur de la question dite une fois, sous la légende.
- **À éviter** · Reflex · relecture : un Choix multiple pour une question à une seule réponse (le Choix unique).

## Jetons consommés

<!-- jetons:debut choix-multiple -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | la case non cochée |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour de la case |
| `accent` | `#e85431` | `#e85431` | la case cochée |
| `sur-accent` | `#161110` | `#161110` | la coche |
| `texte` | `#161110` | `#f8f5f4` | la légende, les libellés |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les aides |
| `erreur` | `#b1243b` | `#e7809b` | le contour en erreur, le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `cible-minimale` | 24 px | 24 px | la cible |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<CheckboxGroup
  label="Les outils que vous employez"
  name="outils"
  hint="Plusieurs réponses possibles."
  options={[
    { value: 'excel', label: 'Excel', hint: 'Les tableaux croisés compris.' },
    { value: 'word', label: 'Word' },
    { value: 'powerbi', label: 'Power BI' },
  ]}
/>
<CheckboxGroup label="Modules" orientation="horizontal" value={modules} onValueChange={setModules} options={liste} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | la légende |
| `options` | `{ value, label, hint?, disabled? }[]` | exigé | les options |
| `hint` | `string` | — | l'aide de la question, reliée |
| `error` | `string` | — | l'erreur de la question, reliée, qui pose `aria-invalid` sur chaque case |
| `value`, `onValueChange` | `string[]`, `(value) => void` | — | les valeurs cochées, tenues par l'appelant |
| `defaultValue` | `string[]` | `[]` | les valeurs cochées au départ, tenues par le navigateur |
| `name` | `string` | tiré de `useId` | le nom envoyé avec le formulaire |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | la disposition des options |
| `disabled` | `boolean` | `false` | désactive tout le groupe |
| `id` | `string` | `useId()` | l'id du `<fieldset>` |
| `className` | `string` | — | la mise en page seulement |
| `ref` | `Ref<HTMLFieldSetElement>` | — | le `<fieldset>` |
