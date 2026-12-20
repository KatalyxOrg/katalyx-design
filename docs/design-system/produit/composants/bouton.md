---
nom: Bouton
identifiant: [Button]
statut: Prête
resume: Déclenche une action ; le principal porte l'orange avec un texte à l'encre.
plateformes: [react]
orange: action
lies: [ConfirmDialog, Menu, Tooltip]
---

# Bouton

## Usage

Le Bouton déclenche une action : enregistrer, créer, supprimer, ouvrir une Fenêtre. Il remplace le `Button` des `ui/` recopiés, qui posait un texte blanc sur l'orange (3,7:1).

- Une vue a **une seule action principale** (`primary`), qui porte l'orange ; les autres sont `secondary` ou `ghost`.
- Un lien qui mène ailleurs est un lien, pas un Bouton (Lien, P2). Quand un lien doit avoir l'allure d'un Bouton (« Voir les leads » en tête de page), il passe par la prop `render`, qui reçoit l'élément du framework (le `Link` de Next) sans que le paquet dépende de Next.
- Une action destructrice prend `danger`, et passe par une [Confirmation](confirmation.md) si elle ne se défait pas.
- Un Bouton fait d'une seule icône porte toujours un nom (`aria-label`), et souvent une [Infobulle](infobulle.md) qui le montre.

<!-- exemple bouton:lien -->

## Anatomie

1. **Conteneur** : un `<button>` natif (ou l'élément de `render`), au rayon `rayon`, bordé de `trait` de 1 px.
2. **Icône** (facultative) : une icône Lucide de 16 px, avant le libellé, décorative.
3. **Libellé** : `police-texte`, `taille-corps`, `graisse-demi-grasse`, sur une ligne.
4. **Indicateur de chargement** : un cercle Lucide qui tourne à la place de l'icône, coupé en mouvement réduit.
5. **Zone d'annonce** : un `role="status"` masqué, présent dès le premier rendu, qui dit le chargement au lecteur d'écran.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `variant` | `primary` | fond `accent`, texte `sur-accent` (l'encre) : l'action principale |
| | `secondary` (défaut) | fond `surface`, contour `trait-controle`, texte `texte` |
| | `ghost` | sans fond ni contour au repos ; pour une barre d'outils ou un bouton Fermer |
| | `danger` | fond `surface`, contour et texte `erreur` ; jamais d'orange |
| `size` | `md` (défaut) | hauteur `hauteur-controle` (32 px), marge `espace-3` |
| | `sm` | hauteur `cible-minimale` (24 px), marge `espace-2` |

`outline`, `link` et `lg` des anciennes copies disparaissent (ADR 0013) : la direction « Registre » est dense, et un lien n'est pas un Bouton.

<!-- exemple bouton:variantes -->

<!-- exemple bouton:tailles -->

## États

| État | Rendu |
|---|---|
| Repos | celui de la variante |
| Survol | `primary` s'assombrit (`brightness` 94 %) ; `secondary` et `ghost` prennent `surface-relevee` ; `danger` prend `fond` |
| Pressé | comme le survol, `primary` un cran plus sombre |
| Focus | anneau `focus` de `focus-epaisseur`, décalé de `focus-decalage`, au clavier seulement, instantané |
| Désactivé | `disabled` natif, opacité 50 %, hors de l'ordre de tabulation |
| Chargement | indicateur à la place de l'icône, `aria-busy` et `aria-disabled`, clics ignorés ; le Bouton reste atteignable et garde son libellé |

En sombre, seules les variables changent : `sur-accent` reste l'encre sur l'orange (5,1:1), `erreur` prend sa valeur sombre.

<!-- exemple bouton:etats -->

## Comportement

- **Entrée** et **Espace** déclenchent l'action (natif).
- Un Bouton `type="button"` par défaut : il n'envoie un formulaire que si on lui donne `type="submit"`.
- En chargement, `onClick` n'est pas appelé : un double clic n'envoie pas deux fois.
- Avec `render`, l'élément reçoit les classes, le contenu, `onClick`, `aria-busy` et `ref` ; il ne reçoit ni `type` ni `disabled`.

## Rédaction

- **Règle** · Reflex · relecture : le libellé est un verbe à l'infinitif, suivi de son objet s'il le faut (« Enregistrer », « Créer le lead »), jamais « OK » ni « Valider » seul.
- **Règle** · Reflex · relecture : le libellé d'une Confirmation reprend le verbe de sa question (« Supprimer ce lead ? » → « Supprimer »).
- **Règle** · Reflex · lint `exclamation` : pas de point d'exclamation dans un libellé.
- **Règle** · Reflex · relecture : `loadingLabel` dit ce qui se passe (« Enregistrement de la fiche »), au présent.

## Accessibilité

- Rôle `button` natif, ou `link` avec `render={<a href>}`. Nom accessible : le libellé, ou `aria-label` pour une icône seule ; le typage refuse un Bouton sans libellé ni `aria-label`.
- L'icône est `aria-hidden` : le nom vient du Bouton, jamais de l'icône.
- La cible fait au moins 24 × 24 px (`sm`), 32 px en `md` (WCAG 2.5.8).
- Le texte sur l'orange est l'encre, 5,1:1 (WCAG 1.4.3) ; le contour `trait-controle` tient 3:1 sur `surface` et `fond` (WCAG 1.4.11).
- Le chargement s'annonce par la zone `status`, déjà présente au premier rendu pour que le lecteur d'écran la suive (WCAG 4.1.3).

| Touche | Effet |
|---|---|
| Tab | atteint le Bouton (même en chargement) |
| Entrée, Espace | déclenche l'action |

Le passage au lecteur d'écran (VoiceOver, NVDA ou Orca) est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Floor · test `texte-sur-orange` : poser le libellé du Bouton principal à l'encre, `sur-accent`.
- **À éviter** · Floor · lint `bouton-icone-sans-nom` : un Bouton fait d'une seule icône, sans `aria-label`.
- **À faire** · Reflex · relecture : une seule action principale par vue, les autres en `secondary` ou `ghost`.
- **À éviter** · Floor · lint `classname-orange` : donner l'orange à un Bouton par `className` (`bg-accent`) au lieu de `variant="primary"`.
- **À faire** · Reflex · relecture : passer le lien du framework par `render`, plutôt qu'un `<a>` stylé à la main.
- **À éviter** · Reflex · lint `classname-visuel` : changer la couleur, le rayon ou la taille d'un Bouton par `className`.
- **À éviter** · Finish · relecture `deux-boutons-pleins` : deux Boutons principaux côte à côte.

## Jetons consommés

<!-- jetons:debut bouton -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `accent` | `#e85431` | `#e85431` | le fond du principal |
| `sur-accent` | `#161110` | `#161110` | le texte et l'icône du principal |
| `surface` | `#fdfcfc` | `#38312f` | le fond du secondaire et du danger |
| `surface-relevee` | `#f0edec` | `#524b49` | le survol du secondaire et du discret |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour du secondaire |
| `texte` | `#161110` | `#f8f5f4` | le texte du secondaire et du discret |
| `erreur` | `#b1243b` | `#e7809b` | le contour et le texte du danger |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `rayon` | 4 px | 4 px | l'arrondi |
| `hauteur-controle` | 32 px | 32 px | la hauteur en `md` |
| `cible-minimale` | 24 px | 24 px | la hauteur en `sm` |
| `taille-corps` | 13 px | 13 px | le libellé |
| `graisse-demi-grasse` | 600 | 600 | le libellé |
<!-- jetons:fin -->

## Contrat d'API

```tsx
import { Button } from '@katalyx/design/react'
import Link from 'next/link'

<Button variant="primary" type="submit" loading={envoi} loadingLabel="Enregistrement de la fiche">
  Enregistrer
</Button>
<Button icon={<Trash2 />} aria-label="Supprimer le lead" variant="ghost" />
<Button render={<Link href="/leads" />}>Voir les leads</Button>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'secondary'` | la variante |
| `size` | `'sm' \| 'md'` | `'md'` | la hauteur |
| `icon` | `ReactElement` | — | une icône Lucide, décorative |
| `loading` | `boolean` | `false` | l'action est en cours |
| `loadingLabel` | `string` | « Chargement en cours » | ce que la zone d'annonce dit |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | le type natif |
| `render` | `ReactElement` | — | l'élément à rendre à la place du `<button>` |
| `aria-label` | `string` | — | exigé quand il n'y a pas de libellé |
| `className` | `string` | — | la mise en page seulement (marges, largeur), fusionnée par tailwind-merge |
| `ref` | `Ref<HTMLButtonElement>` | — | le `<button>` |

Les autres attributs de `<button>` passent tels quels.
