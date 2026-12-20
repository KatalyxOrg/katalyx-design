---
nom: Choix unique
identifiant: [RadioGroup]
statut: Prête
resume: Une question à une seule réponse dans un formulaire, des boutons radio natifs sous une légende, avec l'aide et l'erreur reliées.
plateformes: [react]
orange: sélection
lies: [Checkbox, CheckboxGroup, SegmentedControl, Select]
---

# Choix unique

## Usage

Le Choix unique pose une question à une seule réponse dans un formulaire : un niveau (« Découverte », « Pratique », « Maîtrise »), un format de session, une réponse d'un questionnaire public. Il remplace les boutons radio bruts. Toutes les options restent visibles, et chacune peut porter une aide.

- Une grille d'évaluation (une ligne par compétence, une échelle de niveaux) assemble un Choix unique par ligne, dans le `<fieldset>` de la question posé par le Support : la grille n'est pas un Composant. Chaque ligne reçoit l'aide et l'erreur de la question par `aria-describedby`, et `invalid` la marque invalide sans répéter le message.
- Un choix qui prend effet tout de suite, entre deux et cinq mots courts : le [Choix segmenté](choix-segmente.md).
- Plus de sept options, ou une liste qui dépend des données : la [Liste de choix](liste-de-choix.md).
- Plusieurs réponses possibles : le [Choix multiple](choix-multiple.md).

<!-- exemple choix-unique:question -->

## Anatomie

1. **Groupe** : un `<fieldset>` sans cadre.
2. **Légende** : une `<legend>`, `taille-corps`, `graisse-demi-grasse`, au-dessus ; toujours écrite et affichée.
3. **Aide** et **erreur** du groupe : sous la légende, au-dessus des options.
4. **Option** : une ligne entière, un `<label>` d'au moins `cible-minimale` de haut, qui couvre le radio et son libellé.
5. **Radio** : un `<input type="radio">` natif, transparent, qui couvre 24 × 24 px (`cible-minimale`) ; le rond de 16 px est dessiné à côté, contour `trait-controle`, sur `surface`. Coché, il se remplit d'`accent`, avec un point de 8 px à l'encre (`sur-accent`). C'est une forme réellement ronde : `rounded-full` (Fiche Rayon).
6. **Libellé** de l'option : `taille-corps`, `texte`.
7. **Aide** de l'option : facultative, `taille-legende`, `texte-secondaire`, alignée sur le libellé.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `orientation` | `vertical` (défaut) | les options en colonne |
| `orientation` | `horizontal` | les options en ligne, qui passent à la ligne ; sous 24 rem de conteneur (`@container`), elles reviennent en colonne |

La bascule de `horizontal` dépend de la largeur du conteneur, jamais de celle de l'écran : un Choix unique dans une colonne étroite d'un écran large revient aussi en colonne.

<!-- exemple choix-unique:horizontal -->

## États

| État | Rendu |
|---|---|
| Non coché | rond `surface`, contour `trait-controle` |
| Coché | rond `accent`, point `sur-accent` |
| Focus | anneau `focus` autour du rond, instantané |
| Erreur | contour `erreur` des ronds non cochés, message sous la légende, `aria-invalid` sur chaque radio ; par `invalid`, les mêmes sans message |
| Désactivé | opacité 50 % de l'option (tout le groupe par `disabled`, ou une option) |

<!-- exemple choix-unique:erreur -->

## Comportement

- Le navigateur tient le groupe : un seul arrêt de Tab (l'option cochée, ou la première si rien n'est coché), et les flèches déplacent le focus **et** la sélection, en boucle, en sautant une option désactivée.
- Un clic ou un toucher n'importe où sur la ligne de l'option la coche ; Espace coche l'option qui a le focus.
- Contrôlé (`value`, `onValueChange`) ou non (`defaultValue`) ; `onValueChange` reçoit la valeur cochée dans les deux cas.
- Dans un formulaire, `name` envoie la valeur cochée ; sans `name`, un nom tiré de `useId` tient le groupe.
- `required` rend le groupe obligatoire pour la validation native.

## Rédaction

- **Règle** · Reflex · relecture : la légende pose la question ou nomme ce qu'on choisit (« Votre niveau en Python »), jamais « Choisissez une option ».
- **Règle** · Reflex · relecture : les libellés des options sont de même nature, courts, sans ponctuation finale ; l'aide d'une option la précise sans la répéter.
- **Règle** · Reflex · relecture : l'erreur dit ce qui manque, puis quoi faire (« Aucun niveau choisi : choisissez celui qui vous décrit le mieux. »).

## Accessibilité

- Rôle `group` natif du `<fieldset>`, nommé par sa `<legend>` ; l'aide et l'erreur du groupe sont reliées au `<fieldset>` par `aria-describedby`.
- Chaque option est un `radio` natif, nommé par son libellé ; son aide lui est reliée par `aria-describedby`, après l'aide et l'erreur de la question passées par `aria-describedby`. En erreur ou `invalid`, chaque radio porte `aria-invalid`.
- Les ids viennent de `useId` : deux groupes homonymes restent distincts.
- La cible fait 24 px de haut sur toute la ligne de l'option, et 24 × 24 px au radio (WCAG 2.5.8) ; le rond tient 3:1 par son contour (WCAG 1.4.11) ; le point à l'encre tient 5,1:1 sur l'orange.
- L'option cochée se lit par le point, pas par l'orange seul (WCAG 1.4.1).

| Touche | Effet |
|---|---|
| Tab | entre sur l'option cochée (ou la première), puis sort du groupe |
| Bas, Droite | coche l'option suivante |
| Haut, Gauche | coche l'option précédente |
| Espace | coche l'option qui a le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Floor · test `cible-trop-petite` : toute la ligne de l'option est la cible, d'au moins 24 px de haut.
- **À éviter** · Floor · test `cible-trop-petite` : un rond de 16 px seul, sans la cible de 24 px autour.
- **À faire** · Floor · test `texte-sur-orange` : le point à l'encre sur le rond orange, jamais en blanc.
- **À éviter** · Floor · relecture `sens-par-la-couleur-seule` : une option cochée marquée par la couleur seule, sans le point.
- **À faire** · Reflex · relecture : un Choix unique par ligne d'une grille d'évaluation, chacun avec sa légende.
- **À éviter** · Reflex · relecture : un Choix unique sans légende, ou nommé seulement par un titre voisin.

## Jetons consommés

<!-- jetons:debut choix-unique -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le rond non coché |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour du rond |
| `accent` | `#e85431` | `#e85431` | le rond coché |
| `sur-accent` | `#161110` | `#161110` | le point |
| `texte` | `#161110` | `#f8f5f4` | la légende, les libellés |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les aides |
| `erreur` | `#b1243b` | `#e7809b` | le contour en erreur, le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `cible-minimale` | 24 px | 24 px | la cible et la hauteur de la ligne |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<RadioGroup
  label="Votre niveau en Python"
  name="python"
  hint="Une seule réponse."
  options={[
    { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
    { value: 'pratique', label: 'Pratique' },
    { value: 'maitrise', label: 'Maîtrise' },
  ]}
/>
<RadioGroup label="Format" orientation="horizontal" value={format} onValueChange={setFormat} options={formats} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | la légende |
| `options` | `{ value, label, hint?, disabled? }[]` | exigé | les options |
| `hint` | `string` | — | l'aide du groupe, reliée |
| `error` | `string` | — | l'erreur du groupe, reliée, qui pose `aria-invalid` |
| `invalid` | `boolean` | `false` | invalide sans message : l'erreur est dite par la question qui porte le groupe |
| `aria-describedby` | `string` | — | les ids de l'aide et de l'erreur de la question, reliés à chaque radio |
| `value`, `onValueChange` | `string`, `(value) => void` | — | le choix, tenu par l'appelant |
| `defaultValue` | `string` | aucun | le choix au départ, tenu par le navigateur |
| `name` | `string` | tiré de `useId` | le nom envoyé avec le formulaire |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | la disposition des options |
| `required` | `boolean` | `false` | le groupe est obligatoire |
| `disabled` | `boolean` | `false` | désactive tout le groupe |
| `id` | `string` | `useId()` | l'id du `<fieldset>` |
| `className` | `string` | — | la mise en page seulement |
| `ref` | `Ref<HTMLFieldSetElement>` | — | le `<fieldset>` |
