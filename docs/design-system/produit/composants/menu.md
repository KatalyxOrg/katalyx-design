---
nom: Menu
identifiant: [Menu]
statut: Prête
resume: Une courte liste d'actions ou de filtres ouverte par un Bouton, au clavier, sur Base UI.
plateformes: [react]
orange: focus
lies: [Button, Tooltip, Select]
---

# Menu

## Usage

Le Menu regroupe des actions secondaires derrière un Bouton (« Actions » d'une fiche) et porte les filtres déroulants d'une liste. Il remplace `DropdownMenu`, qui n'avait pas de flèches, et les menus recodés (ADR 0013). Il part de la primitive Menu de **Base UI**, seule bibliothèque permise avec l'Infobulle (ADR 0008) : le natif ne couvre pas un menu au clavier.

- L'action principale reste un Bouton visible, jamais cachée dans un Menu.
- Un choix de valeur dans un formulaire prend la [Liste de choix](liste-de-choix.md).
- Un Menu de plus d'une dizaine de lignes se découpe en groupes, ou devient un écran.

<!-- exemple menu:actions -->

## Anatomie

1. **Déclencheur** : un [Bouton](bouton.md), qui reçoit `aria-haspopup` et `aria-expanded`.
2. **Conteneur** : flottant sous le déclencheur (écart `espace-1`), sur `surface-flottante`, bord `trait-flottant`, rayon `rayon`, `ombre-flottant` en clair, marge `espace-1`.
3. **Ligne d'action** : hauteur `hauteur-controle`, une icône Lucide de 16 px (place gardée vide s'il n'y en a pas), le libellé en `taille-corps`.
4. **Ligne à cocher** : une coche à la place de l'icône quand elle est cochée.
5. **Groupe à choix unique** : un libellé de groupe (`taille-legende`, `texte-secondaire`), puis ses lignes, la choisie cochée.
6. **Séparateur** : un filet `trait-flottant` de 1 px.

## Variantes

| Ligne (`items[]`) | Rôle | Pour |
|---|---|---|
| action (défaut) | `menuitem` | une action, qui ferme le Menu |
| `danger: true` | `menuitem` | une action destructrice : son icône prend `erreur`, son libellé reste `texte` |
| `detail` | `menuitem` | un texte secondaire, aligné à droite en `texte-secondaire` : un compte (« 12 ») ou une condition courte (« après enrichissement IA »), lu avec le libellé |
| `type: 'checkbox'` | `menuitemcheckbox` | une option qu'on bascule, le Menu reste ouvert |
| `type: 'radio-group'` | `menuitemradio` | un filtre à choix unique, le Menu se ferme au choix |
| `type: 'separator'` | `separator` | sépare deux groupes |

`align` place le Menu au bord de début (défaut) ou de fin du déclencheur.

## États

| État | Rendu |
|---|---|
| Fermé | seul le déclencheur, `aria-expanded="false"` |
| Ouvert | le Menu sous le déclencheur ; fondu de `duree-moyenne`, coupé en mouvement réduit |
| Ligne en surbrillance | fond `selection` (au clavier comme au survol) |
| Ligne désactivée | opacité 50 %, toujours atteignable aux flèches pour être lue |
| Ligne cochée | coche à gauche |

En sombre, le Menu prend `surface-flottante` (la surface relevée) et son trait, sans ombre. Le libellé d'une ligne destructrice reste `texte` : l'erreur sombre ne tient pas 4,5:1 sur la surface relevée, son icône (3:1) porte la couleur.

## Comportement

- Entrée, Espace ou Bas sur le déclencheur ouvrent le Menu sur sa première ligne ; Haut l'ouvre sur la dernière.
- Les flèches parcourent les lignes, Début et Fin vont aux extrêmes, une lettre va à la ligne qui commence par elle.
- Entrée choisit la ligne ; une action et un choix unique ferment le Menu, une ligne à cocher le laisse ouvert.
- Échap ferme sans rien choisir ; Tab ferme et suit l'ordre de la page. Le focus revient au déclencheur.
- Un clic hors du Menu le ferme.

## Rédaction

- **Règle** · Reflex · relecture : une ligne d'action est un verbe à l'infinitif (« Renommer », « Supprimer le lead »).
- **Règle** · Reflex · relecture : une ligne à cocher dit ce qui est vrai quand elle est cochée (« Montrer les archivés »).
- **Règle** · Reflex · relecture : le libellé du groupe d'un filtre nomme ce qu'on filtre (« Source ») ; le déclencheur peut montrer le choix (« Source : salon »).

## Accessibilité

- Rôles `menu`, `menuitem`, `menuitemcheckbox`, `menuitemradio` et `separator`, posés par Base UI ; le Menu est nommé par son déclencheur.
- Les icônes sont décoratives ; une ligne désactivée porte `aria-disabled`.
- Les gardes de focus de Base UI sont des `span` invisibles focalisables à dessein : elles renvoient le focus au Menu ou au déclencheur.

| Touche | Effet |
|---|---|
| Entrée, Espace, Bas | ouvrent sur la première ligne |
| Haut | ouvre sur la dernière ligne |
| Haut, Bas | parcourent les lignes |
| Début, Fin | première, dernière ligne |
| Une lettre | la ligne qui commence par elle |
| Entrée, Espace | choisissent la ligne |
| Échap | ferme et rend le focus |
| Tab | ferme |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : garder l'action principale hors du Menu, en Bouton visible.
- **À faire** · Reflex · relecture : un compte ou une condition dans `detail`, plutôt que plié dans le libellé (« Enrichir les téléphones (12) »).
- **À éviter** · Floor · lint `element-deprecie` : un `DropdownMenu` recopié, sans flèches.
- **À faire** · Floor · relecture `ombre-hors-flottant` : l'ombre et le trait du flottant pour le Menu, aucune ombre en sombre.
- **À éviter** · Floor · lint `orange-en-statut` : un filtre de statut dont les lignes sont colorées d'orange.
- **À faire** · Reflex · relecture : une icône `erreur` pour une ligne destructrice, suivie d'une Confirmation si l'action ne se défait pas.

## Jetons consommés

<!-- jetons:debut menu -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface-flottante` | `#fdfcfc` | `#524b49` | le fond |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord, le séparateur |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `selection` | `#fcebe6` | `#3a221b` | la ligne en surbrillance |
| `texte` | `#161110` | `#f8f5f4` | les libellés |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les icônes, le libellé de groupe |
| `erreur` | `#b1243b` | `#e7809b` | l'icône d'une ligne destructrice |
| `hauteur-controle` | 32 px | 32 px | la hauteur d'une ligne |
| `duree-moyenne` | 180 ms | 180 ms | le fondu |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Menu
  trigger={<Button icon={<MoreHorizontal />} aria-label="Actions du lead" variant="ghost" />}
  align="end"
  items={[
    { label: 'Renommer', icon: <Pencil />, onSelect: renommer },
    { type: 'checkbox', label: 'Montrer les archivés', checked: archives, onCheckedChange: setArchives },
    { type: 'separator' },
    { label: 'Supprimer le lead', icon: <Trash2 />, danger: true, onSelect: demanderConfirmation },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `trigger` | `ReactElement` | exigé | le Bouton qui ouvre le Menu |
| `items` | `MenuItem[]` | exigé | les lignes (action, case, groupe à choix unique, séparateur) ; une action prend `label`, `onSelect`, `icon?`, `danger?`, `disabled?`, `detail?` |
| `align` | `'start' \| 'end'` | `'start'` | le bord du déclencheur auquel il s'aligne |
| `open`, `defaultOpen`, `onOpenChange` | | — | l'état ouvert, s'il est tenu par l'appelant |

Une ligne d'action : `{ label, onSelect, icon?, danger?, disabled? }` ; une case : `{ type: 'checkbox', label, checked, onCheckedChange, disabled? }` ; un groupe : `{ type: 'radio-group', label, value, onValueChange, options }` ; un séparateur : `{ type: 'separator' }`.
