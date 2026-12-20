---
nom: Menu de l'utilisateur
identifiant: [UserMenu]
statut: Prête
resume: Au pied de la Barre latérale, qui est connecté, le Choix du thème et la déconnexion.
plateformes: [react]
orange: —
lies: [Sidebar, ThemeChoice, Button]
---

# Menu de l'utilisateur

## Usage

Le Menu de l'utilisateur dit qui est connecté et rassemble ce qui le concerne : le [Choix du thème](choix-du-theme.md) (ADR 0011), ses liens (profil, préférences) et la déconnexion. Il remplace le bouton de déconnexion isolé et l'avatar inerte des Supports (ADR 0013).

- Il se pose au pied de la [Barre latérale](barre-laterale.md) (apparence `aplat`), ou dans une page claire (apparence `surface`).
- Ce n'est pas un [Menu](menu.md) d'actions : il contient un groupe radio, que les flèches d'un Menu rendraient inutilisable.

<!-- exemple menu-de-l-utilisateur:au-pied-de-la-barre -->

## Anatomie

1. **Bouton** : le nom en `graisse-demi-grasse`, une ligne de détail (l'adresse e-mail, l'organisation) en `taille-legende`, et une double flèche décorative. Le texte trop long est coupé.
2. **Panneau** : il flotte au-dessus du bouton, sur `surface-flottante`, avec le trait `trait-flottant` et l'ombre du flottant. Il porte, dans l'ordre :
   - le Choix du thème, sur toute la largeur ;
   - les liens de l'appelant ;
   - un filet, puis le Bouton « Se déconnecter ».

## Variantes

- **`aplat`** (défaut) : le bouton en `sur-aplat`, au pied de la Barre latérale.
- **`surface`** : le bouton en `texte`, dans une page claire ; le panneau s'aligne à droite.

<!-- exemple menu-de-l-utilisateur:sur-la-surface -->

## États

| État | Rendu |
|---|---|
| Fermé | le bouton, `aria-expanded="false"` |
| Survol | fond `sur-aplat` à 10 % (aplat) ou `surface-relevee` (surface) |
| Ouvert | le panneau flottant, `aria-expanded="true"` |
| Focus | anneau `focus`, instantané |

En sombre, le panneau passe sur la surface relevée et perd son ombre ; le Choix du thème y garde ses paires (`selection`, `texte`).

## Comportement

- Un clic, Entrée ou Espace sur le bouton ouvre ou ferme le panneau ; le focus reste sur le bouton, Tab entre dans le panneau.
- Échap ferme le panneau et rend le focus au bouton ; un clic hors du menu le ferme.
- Le Choix du thème s'applique tout de suite, sans fermer le panneau.

## Rédaction

- **Règle** · Reflex · relecture : la déconnexion s'écrit « Se déconnecter », à l'infinitif.
- **Règle** · Reflex · relecture : la ligne de détail dit ce qui distingue le compte (l'adresse e-mail, ou l'organisation s'il y en a plusieurs).

## Accessibilité

- Un dévoilement : le bouton porte `aria-expanded` et `aria-controls` ; il est nommé par le nom et le détail qu'il affiche.
- Le panneau suit le bouton dans l'ordre du focus.
- La double flèche est décorative.

| Touche | Effet |
|---|---|
| Entrée, Espace | ouvre ou ferme le panneau |
| Tab | entre dans le panneau, passe d'un élément à l'autre |
| Échap | ferme et rend le focus au bouton |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : le Choix du thème dans le Menu de l'utilisateur (ADR 0011).
- **À éviter** · Reflex · relecture : une icône soleil ou lune dans l'en-tête pour changer de thème.
- **À faire** · Floor · relecture `ombre-hors-flottant` : l'ombre du flottant pour le panneau, aucune ombre en sombre.
- **À éviter** · Reflex · relecture : un avatar inerte à la place du nom.

## Jetons consommés

<!-- jetons:debut menu-de-l-utilisateur -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `sur-aplat` | `#f8f5f4` | `#f8f5f4` | le bouton, apparence `aplat` |
| `texte` | `#161110` | `#f8f5f4` | le bouton, apparence `surface` ; le panneau |
| `surface-flottante` | `#fdfcfc` | `#524b49` | le panneau |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord, le filet |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `hauteur-controle` | 32 px | 32 px | la hauteur minimale du bouton |
| `taille-corps` | 13 px | 13 px | le nom |
| `taille-legende` | 12 px | 12 px | le détail |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<UserMenu
  name="Compte de démonstration"
  detail="demonstration@exemple.fr"
  theme={themeFromCookies(cookies)}
  onSignOut={seDeconnecter}
>
  <Link href="/profil">Mon profil</Link>
</UserMenu>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `name` | `string` | exigé | la personne connectée |
| `detail` | `string` | — | l'adresse e-mail ou l'organisation |
| `theme` | `'systeme' \| 'clair' \| 'sombre'` | `'systeme'` | le choix lu par le serveur |
| `onSignOut` | `() => void` | exigé | la déconnexion |
| `signOutLabel` | `string` | `'Se déconnecter'` | le libellé du Bouton |
| `children` | `ReactNode` | — | les liens de l'appelant |
| `appearance` | `'aplat' \| 'surface'` | `'aplat'` | la surface où il se pose |
| `defaultOpen` | `boolean` | `false` | ouvert au premier rendu |
| `className` | `string` | — | la mise en page seulement |
