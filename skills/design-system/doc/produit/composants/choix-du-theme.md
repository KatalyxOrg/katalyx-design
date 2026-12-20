---
nom: Choix du thème
identifiant: [ThemeChoice]
statut: Prête
resume: Système, Clair ou Sombre, mémorisé sur l'appareil, avec sa mécanique sans flash et sans Next.
plateformes: [react]
orange: sélection
lies: [SegmentedControl, UserMenu]
---

# Choix du thème

## Usage

Le Choix du thème laisse chacun choisir le thème d'un Support pour son appareil : Système (par défaut), Clair ou Sombre (ADR 0011). C'est un [Choix segmenté](choix-segmente.md) à trois libellés, posé dans le [Menu de l'utilisateur](menu-de-l-utilisateur.md) ; un Support qui a une page Préférences peut l'y montrer aussi.

`@katalyx/design/react` livre le Composant **et** sa mécanique : aucun Support ne réécrit la sienne, et rien ne dépend de Next.

<!-- exemple choix-du-theme:dans-les-preferences -->

## Anatomie

1. **Nom** : « Thème », affiché au-dessus.
2. **Trois segments** : Système, Clair, Sombre, en libellés texte, sur toute la largeur.

La mécanique :

1. **Cookie** `katalyx-theme` (`systeme`, `clair` ou `sombre`), mémorisé un an sur l'appareil, jamais sur le compte.
2. **Lecture côté serveur** : `themeFromCookies(entêteCookie)` rend le choix ; `themeAttributes(theme)` donne l'attribut à poser sur `<html>` (`data-theme="clair"` ou `"sombre"`, rien pour Système). Le premier rendu a donc le bon thème, sans flash.
3. **Sans serveur** (une page statique) : le script `THEME_SCRIPT`, posé en tête de `<head>`, pose l'attribut avant le premier rendu.
4. **Repli** : sans attribut, `produit.css` suit `prefers-color-scheme`. Avec l'attribut, il l'emporte.
5. **Impression** : `produit.css` repasse en clair sous `@media print`, quel que soit le choix.
6. **Bloc à thème fixe** : le même attribut posé sur un bloc (`<div data-theme="clair">`) y force son thème, quel que soit celui de la page. Il sert à l'aperçu d'un contenu écrit pour un autre support, qui garde ses propres couleurs : un e-mail, un document, une signature. Le bloc repose la couleur du texte ; il prend son fond par une classe de rôle (`bg-surface`).

## Variantes

Aucune : trois segments, toujours dans le même ordre.

## États

Ceux du Choix segmenté : le segment coché prend la `selection` et la `graisse-demi-grasse`, en clair comme en sombre.

## Comportement

- Le choix s'applique tout de suite : le cookie est écrit, l'attribut de `<html>` est posé ou retiré. Toute la page bascule par les variables `--k-*`, sans recharger la feuille.
- Revenir à Système retire l'attribut : la page suit de nouveau le réglage de l'appareil, et le suit s'il change.
- Le clavier est celui du Choix segmenté : les flèches changent le thème.

## Rédaction

- **Règle** · Reflex · relecture : les trois libellés sont « Système », « Clair », « Sombre », dans cet ordre.
- **Règle** · Reflex · relecture : le nom du groupe est « Thème ».

## Accessibilité

- Un `radiogroup` nommé « Thème », trois `radio` à `aria-checked`.
- Le thème Système respecte le réglage de contraste de l'appareil ; les deux thèmes tiennent l'AA (paires de la chaîne).

| Touche | Effet |
|---|---|
| Tab | entre sur le thème choisi |
| Gauche, Droite | choisit le thème voisin |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : lire le cookie côté serveur et poser `themeAttributes` sur `<html>`.
- **À éviter** · Reflex · relecture : une bascule à deux états, qui ne sait plus revenir au réglage du système.
- **À faire** · Reflex · relecture : livrer les deux thèmes dans tout Support Produit.
- **À éviter** · Reflex · relecture : `next-themes` ou une mécanique recodée dans le Support.
- **À éviter** · Reflex · relecture : un `@variant dark` ou une classe `dark:` : le thème passe par les variables.
- **À faire** · Reflex · relecture : un aperçu d'e-mail ou de document en `data-theme="clair"`, avec `bg-surface`, pour qu'il reste lisible dans une page sombre.
- **À éviter** · Floor · lint `couleur-en-dur` : un fond blanc écrit en dur pour garder un aperçu en clair.
- **À éviter** · Reflex · relecture : `data-theme` sur un bloc de l'interface elle-même : seul un aperçu d'un autre support garde son thème.

## Jetons consommés

<!-- jetons:debut choix-du-theme -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `selection` | `#fcebe6` | `#3a221b` | le thème coché |
| `texte` | `#161110` | `#f8f5f4` | le thème coché |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les autres thèmes, le nom |
| `trait-controle` | `#888280` | `#a9a3a2` | le cadre |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
<!-- jetons:fin -->

## Contrat d'API

Sur le serveur (un layout React rendu côté serveur, quel que soit le framework) :

```tsx
import { themeAttributes, themeFromCookies } from '@katalyx/design/react'

const theme = themeFromCookies(requete.headers.get('cookie'))
return (
  <html lang="fr" {...themeAttributes(theme)}>
    …
    <UserMenu name={nom} theme={theme} onSignOut={sortir} />
  </html>
)
```

Dans le Menu de l'utilisateur, ou une page Préférences :

```tsx
<ThemeChoice defaultValue={theme} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `defaultValue` | `'systeme' \| 'clair' \| 'sombre'` | `'systeme'` | le choix lu par le serveur |
| `label` | `string` | `'Thème'` | le nom du groupe |
| `onValueChange` | `(theme) => void` | — | appelé après que le choix est appliqué |
| `className` | `string` | — | la mise en page seulement |

Exports de la mécanique : `THEME_COOKIE`, `THEMES`, `themeFromCookies`, `themeAttributes`, `applyTheme`, `THEME_SCRIPT`.
