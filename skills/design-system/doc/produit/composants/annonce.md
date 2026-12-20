---
nom: Annonce
identifiant: [Toaster]
statut: Prête
resume: Un message bref, annoncé dans un coin de l'écran après une action, par le Toaster de sonner déjà stylé.
plateformes: [react]
orange: —
lies: [Notice, Status]
---

# Annonce

## Usage

L'Annonce confirme le résultat d'une action qui ne change pas l'écran, ou le dit d'une action en arrière-plan : « Le lead est créé. », « L'appel n'a pas abouti. ». Le paquet livre le `<Toaster>` de sonner (peer dependency) déjà stylé, et réexporte `toast` : il remplace le `<Toaster>` recopié dans chaque layout (ADR 0013).

- Le `<Toaster>` se pose une fois, dans le layout racine.
- Un message qui doit rester (une erreur de formulaire, un import refusé) est un [Avis](avis.md), dans la page.
- Une action qui doit être confirmée avant d'agir passe par la [Confirmation](confirmation.md).

<!-- exemple annonce:annoncer -->

## Anatomie

1. **Zone** : en bas à droite, une zone vivante nommée « Annonces ».
2. **Annonce** : sur `surface-flottante`, avec le trait `trait-flottant`, le rayon et l'ombre du flottant.
3. **Carré** : le carré du [Statut](statut.md), du ton de l'annonce (`success`, `error`, `warning`, `info`), décoratif ; une annonce neutre n'en a pas.
4. **Titre** : `graisse-demi-grasse` ; **description** facultative en `texte-secondaire`.
5. **Action** facultative : « Annuler » après une suppression, par exemple.

## Variantes

`toast(message)` (neutre), `toast.success`, `toast.error`, `toast.warning`, `toast.info` : seul le carré change. Aucune n'est orange.

## États

| État | Rendu |
|---|---|
| Affichée | l'annonce, quelques secondes |
| Survolée ou focalisée | le décompte s'arrête |
| Empilée | sonner empile les annonces, la plus récente devant |

En sombre, l'annonce passe sur la surface relevée et perd son ombre.

## Comportement

- sonner tient l'apparition, l'empilement et la disparition ; un geste de balayage la ferme.
- L'annonce disparaît seule après quelques secondes ; le survol et le focus suspendent ce délai. Une annonce qui porte une action utile reste plus longtemps (`duration`).
- Le raccourci de sonner (Alt+T) amène le focus sur les annonces.

## Rédaction

- **Règle** · Reflex · relecture : une annonce dit ce qui s'est passé, au passé composé (« Le lead est créé. »).
- **Règle** · Reflex · relecture : une erreur dit ce qui s'est passé, puis quoi faire, dans la description.
- **Règle** · Reflex · lint `exclamation` : aucune annonce ne finit par un point d'exclamation.

## Accessibilité

- sonner pose une zone `aria-live="polite"` : l'annonce est lue sans prendre le focus.
- Le carré est décoratif ; le texte dit le résultat (WCAG 1.4.1).
- Une annonce ne porte jamais seule une information qu'on ne retrouve pas ailleurs : elle disparaît.

| Touche | Effet |
|---|---|
| Alt+T | amène le focus sur les annonces |
| Tab | passe à l'action de l'annonce |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : un seul `<Toaster>`, celui du paquet, dans le layout racine.
- **À éviter** · Floor · relecture `envoi-simule` : une annonce de succès avant la réponse du serveur.
- **À faire** · Reflex · relecture : un Avis plutôt qu'une Annonce pour une erreur qui doit rester lisible.
- **À éviter** · Floor · lint `orange-en-statut` : une annonce orange pour un avertissement.

## Jetons consommés

<!-- jetons:debut annonce -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface-flottante` | `#fdfcfc` | `#524b49` | le fond |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `texte` | `#161110` | `#f8f5f4` | le titre |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la description |
| `succes` | `#2f6b3a` | `#79c685` | le carré d'un succès |
| `erreur` | `#b1243b` | `#e7809b` | le carré d'une erreur |
| `attention` | `#92600b` | `#f0b464` | le carré d'un avertissement |
| `info` | `#1e4ea0` | `#85aff4` | le carré d'une information |
| `rayon` | 4 px | 4 px | l'annonce |
<!-- jetons:fin -->

## Contrat d'API

Dans le layout racine :

```tsx
import { Toaster } from '@katalyx/design/react'

<Toaster />
```

Après une action :

```tsx
import { toast } from '@katalyx/design/react'

toast.success('Le lead est créé.')
toast.error('L’appel n’a pas abouti.', { description: 'Vérifiez le numéro puis rappelez.' })
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `position` | la position de sonner | `'bottom-right'` | le coin de l'écran |
| `label` | `string` | `'Annonces'` | le nom de la zone |
| `expand` | `boolean` | `false` | les annonces empilées restent dépliées |

`toast` est celui de sonner, réexporté tel quel ; le style est posé par le `<Toaster>` du paquet.
