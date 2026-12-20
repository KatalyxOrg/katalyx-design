---
nom: Case à cocher
identifiant: [Checkbox]
statut: Prête
resume: Un oui ou non, ou une sélection dans une liste, avec son libellé, son aide et son erreur reliés.
plateformes: [react]
orange: sélection
lies: [TextField, Menu, CheckboxGroup]
---

# Case à cocher

## Usage

La Case à cocher dit oui ou non à une option (« Recevoir le compte rendu »), ou sélectionne une ligne dans une liste. Elle remplace `Checkbox`, dont l'`id` venait du libellé.

- Un réglage qui prend effet tout de suite attend l'Interrupteur (P2).
- Un choix exclusif entre deux à quatre options prend le Choix segmenté (rang 5) ou le [Choix unique](choix-unique.md).
- Une sélection partielle (« Tout sélectionner » quand une partie l'est) prend l'état indéterminé.
- Une question à plusieurs réponses prend le [Choix multiple](choix-multiple.md), qui pose les cases sous une légende.

## Anatomie

1. **Cible** : un `<input type="checkbox">` natif, transparent, qui couvre 24 × 24 px (`cible-minimale`).
2. **Case** : un carré de 16 px dessiné à côté, contour `trait-controle`, rayon `rayon`, sur `surface`.
3. **Coche** ou **trait** : une icône Lucide de 16 px (`icone-petite`, trait d'origine) à l'encre (`sur-accent`), sur la case pleine d'orange ; le dessin de Lucide garde sa marge dans la case.
4. **Libellé** : un `<label>` à droite, `taille-corps`, relié.
5. **Aide** et **erreur** : sous le libellé, alignées sur lui.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `checked`, `defaultChecked` | `boolean` | cochée ou non |
| `indeterminate` | `true` | le trait de la sélection partielle, la case pleine d'orange |
| `hideLabel` | `true` | le libellé masqué à l'écran (une case de ligne de Table, nommée par la ligne) |

## États

| État | Rendu |
|---|---|
| Non cochée | case `surface`, contour `trait-controle` |
| Cochée | case `accent`, coche `sur-accent` |
| Indéterminée | case `accent`, trait `sur-accent` |
| Focus | anneau `focus` autour de la case, instantané |
| Erreur | contour `erreur`, message dessous, `aria-invalid` |
| Désactivée | opacité 50 % de la case et du libellé |

<!-- exemple case-a-cocher:etats -->

<!-- exemple case-a-cocher:aide-et-erreur -->

## Comportement

- Espace coche et décoche (natif) ; un clic sur le libellé aussi.
- L'état indéterminé se pose par la propriété DOM `indeterminate` ; il ne se décoche pas tout seul : l'appelant le retire quand il coche tout.
- Contrôlée (`checked`, `onChange`) ou non (`defaultChecked`).

## Rédaction

- **Règle** · Reflex · relecture : le libellé dit ce qui est vrai quand la case est cochée (« Recevoir le compte rendu »), jamais une négation (« Ne pas recevoir »).
- **Règle** · Reflex · relecture : l'erreur dit ce qui manque, puis quoi faire (« Les conditions ne sont pas acceptées : cochez la case pour continuer. »).

## Accessibilité

- Rôle `checkbox` natif, nommé par son libellé ; `aria-checked="mixed"` vient de `indeterminate` ; aide et erreur par `aria-describedby`.
- Posée dans une question à plusieurs contrôles, la case garde le `aria-describedby` et le `aria-invalid` de l'appelant : les ids de l'aide et de l'erreur de la question passent avant les siens, et `aria-invalid` la marque invalide sans message à elle.
- L'`id` vient de `useId` : deux cases homonymes restent distinctes.
- La cible fait 24 × 24 px, la case visible 16 px (WCAG 2.5.8) ; le contour tient 3:1 (WCAG 1.4.11) ; la coche à l'encre tient 5,1:1 sur l'orange.

| Touche | Effet |
|---|---|
| Tab | atteint la case |
| Espace | coche ou décoche |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Floor · test `texte-sur-orange` : poser la coche à l'encre sur l'orange, jamais en blanc.
- **À éviter** · Floor · test `cible-trop-petite` : une case de 16 px sans la cible de 24 px autour.
- **À faire** · Reflex · relecture : l'état indéterminé pour une sélection partielle.
- **À éviter** · Reflex · relecture : une Case à cocher pour un réglage qui prend effet tout de suite (Interrupteur).

## Jetons consommés

<!-- jetons:debut case-a-cocher -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | la case non cochée |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour |
| `accent` | `#e85431` | `#e85431` | la case cochée ou indéterminée |
| `sur-accent` | `#161110` | `#161110` | la coche, le trait |
| `texte` | `#161110` | `#f8f5f4` | le libellé |
| `erreur` | `#b1243b` | `#e7809b` | le contour et le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `rayon` | 4 px | 4 px | l'arrondi de la case |
| `cible-minimale` | 24 px | 24 px | la cible |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Checkbox label="Recevoir le compte rendu" hint="Envoyé chaque lundi." defaultChecked />
<Checkbox label="Tout sélectionner" hideLabel checked={tout} indeterminate={partiel} onChange={basculer} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le libellé |
| `hint` | `string` | — | l'aide, reliée |
| `error` | `string` | — | l'erreur, reliée, qui pose `aria-invalid` |
| `indeterminate` | `boolean` | `false` | la sélection partielle |
| `hideLabel` | `boolean` | `false` | masque le libellé à l'écran |
| `id` | `string` | `useId()` | l'id de la case |
| `className` | `string` | — | la mise en page du bloc |
| `ref` | `Ref<HTMLInputElement>` | — | l'`<input>` |

Les autres attributs d'`<input>` passent à la case, sauf `type` ; `aria-describedby` s'ajoute à son aide et à son erreur au lieu de les remplacer.
