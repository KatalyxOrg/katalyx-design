---
nom: Confirmation
identifiant: [ConfirmDialog]
statut: Prête
resume: Une question avant une action qu'on ne défait pas, avec Annuler et le verbe du titre.
plateformes: [react]
orange: action
lies: [Dialog, Button]
---

# Confirmation

## Usage

La Confirmation demande un accord avant une action qu'on ne défait pas : supprimer un lead, envoyer des invitations. Elle remplace `window.confirm` et les confirmations recodées dans chaque Support.

- Une action qu'on peut défaire (archiver, avec Annuler dans une Annonce) n'a pas besoin de Confirmation.
- Une tâche avec des champs prend la [Fenêtre](fenetre.md).

<!-- exemple confirmation:supprimer -->

## Anatomie

1. **Voile** et **conteneur** : ceux de la Fenêtre, en `sm` (400 px), sans bouton Fermer.
2. **Question** : le titre, qui porte le verbe (« Supprimer ce lead ? »).
3. **Conséquence** : une phrase qui dit ce qui sera perdu, et si c'est irréversible.
4. **Actions** : Annuler (`secondary`), puis le verbe du titre (`primary` ou `danger`).

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `variant` | `primary` (défaut) | l'action prend l'orange : une action importante, non destructrice (envoyer) |
| | `danger` | l'action prend l'erreur : une action destructrice (supprimer) |

## États

| État | Rendu |
|---|---|
| Ouverte | le voile, la question, le focus sur Annuler |
| En cours | l'action est un Bouton en chargement ; Annuler est désactivé et Échap ne ferme pas : la Confirmation reste ouverte jusqu'à la fin de l'action |
| Échec | le Bouton et Annuler redeviennent actifs, la Confirmation reste ouverte : l'appelant dit pourquoi |

## Comportement

- `onConfirm` est appelé au clic sur l'action. S'il rend une promesse, la Confirmation attend sa fin avant de se fermer ; si elle échoue, elle reste ouverte.
- Annuler et Échap appellent `onOpenChange(false)` ; un clic sur le voile ne ferme pas une Confirmation.
- Pendant une action en cours, ni Annuler ni Échap ne ferment : fermée, la Confirmation laisserait courir une action qu'on pourrait relancer en la rouvrant.
- Le focus va à Annuler à l'ouverture (le choix sans perte) et revient au déclencheur à la fermeture.

## Rédaction

- **Règle** · Reflex · relecture : le titre est une question qui porte le verbe et son objet (« Supprimer ce lead ? »), jamais « Êtes-vous sûr ? ».
- **Règle** · Reflex · relecture : la conséquence dit ce qui sera perdu, puis « C'est irréversible. » quand ça l'est.
- **Règle** · Reflex · relecture : l'action reprend le verbe du titre (« Supprimer »), jamais « Oui » ni « Confirmer ».
- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : une espace insécable avant le point d'interrogation de la question.

## Accessibilité

- Rôle `alertdialog`, modal, nommé par sa question, décrit par sa conséquence.
- Le focus initial est sur Annuler : Entrée par mégarde ne détruit rien.
- Le chargement de l'action s'annonce par la zone `status` du Bouton.

| Touche | Effet |
|---|---|
| Tab | passe d'Annuler à l'action |
| Entrée, Espace | active le Bouton qui a le focus |
| Échap | annule et rend le focus ; sans effet pendant une action en cours |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : `danger` pour une action destructrice, `primary` pour une action importante qui ne détruit rien.
- **À éviter** · Reflex · relecture : `window.confirm`, ou une Confirmation pour une action qu'on peut défaire.
- **À faire** · Reflex · relecture : garder la Confirmation ouverte pendant l'action, et dire l'échec dedans.
- **À éviter** · Reflex · lint `exclamation` : un point d'exclamation dans la question ou la conséquence.

## Jetons consommés

<!-- jetons:debut confirmation -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `voile` | `rgba(22, 17, 16, 0.35)` | `rgba(22, 17, 16, 0.35)` | le voile |
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `texte` | `#161110` | `#f8f5f4` | la question |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la conséquence |
| `accent` | `#e85431` | `#e85431` | l'action `primary` |
| `erreur` | `#b1243b` | `#e7809b` | l'action `danger` |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<ConfirmDialog
  open={aSupprimer !== null}
  onOpenChange={() => setASupprimer(null)}
  variant="danger"
  title="Supprimer ce lead ?"
  description="Ses appels et ses notes seront supprimés. C'est irréversible."
  confirmLabel="Supprimer"
  onConfirm={() => supprimer(aSupprimer)}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `open` | `boolean` | exigé | ouverte ou fermée |
| `onOpenChange` | `(open: boolean) => void` | exigé | appelé avec `false` par Annuler, Échap et après l'action |
| `title` | `string` | exigé | la question |
| `description` | `string` | exigé | la conséquence |
| `confirmLabel` | `string` | exigé | le verbe du titre |
| `cancelLabel` | `string` | « Annuler » | le libellé d'Annuler |
| `onConfirm` | `() => void \| Promise<void>` | exigé | l'action ; une promesse garde la Confirmation ouverte |
| `variant` | `'primary' \| 'danger'` | `'primary'` | la couleur de l'action |
