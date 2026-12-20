---
nom: Fenêtre
identifiant: [Dialog]
statut: Prête
resume: Une tâche courte au-dessus de l'écran, dans un dialog modal natif qui rend le focus en se fermant.
plateformes: [react]
orange: —
lies: [ConfirmDialog, Panel, Button]
---

# Fenêtre

## Usage

La Fenêtre isole une tâche courte sans quitter l'écran : créer un lead, renommer une campagne. Elle remplace le `Dialog` des `ui/`, et corrige ce qu'il faisait mal : `close()` jamais appelé (après Échap, React la croyait encore ouverte), focus jamais rendu au déclencheur, `aria-describedby` vers une description absente (ADR 0013).

- Une question avant une action irréversible prend la [Confirmation](confirmation.md).
- Une fiche qu'on consulte à côté d'une liste prend le [Panneau](panneau.md).
- Une tâche longue (plusieurs étapes, plusieurs sections) mérite un écran.

<!-- exemple fenetre:nouveau-lead -->

## Anatomie

1. **Voile** : `voile` derrière la Fenêtre (le `::backdrop` du `<dialog>`), dans les deux thèmes.
2. **Conteneur** : un `<dialog>` ouvert par `showModal()`, sur `surface`, bord `trait-flottant` de 1 px, rayon `rayon`, `ombre-flottant` en clair (aucune en sombre).
3. **En-tête** : le titre (`h2`, `police-titre`, `taille-titre-3`, `graisse-demi-grasse`), la description dessous, le bouton Fermer à droite.
4. **Corps** : le contenu, en colonne, écart `espace-4`, qui défile s'il dépasse.
5. **Pied** (facultatif) : les actions alignées à droite, Annuler puis l'action principale, séparées du corps par un filet `trait`.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `size` | `sm` (400 px), `md` (560 px, défaut), `lg` (720 px), `xl` (960 px) | la largeur maximale ; la Fenêtre garde `espace-4` de chaque côté sur mobile. `xl` est réservé au détail riche (onglets, lecteur, transcription) ; une fiche qu'on consulte en parcourant une liste va dans un Panneau |
| `dismissible` | `true` (défaut), `false` | `false` : ni bouton Fermer, ni Échap, ni voile ; seule une action du pied ferme la Fenêtre |
| `description` | une phrase | la décrit, reliée par `aria-describedby` |
| `footer` | des Boutons | le pied |

## États

| État | Rendu |
|---|---|
| Fermée | rien n'est rendu |
| Ouverte | le voile, la Fenêtre au centre, le reste de l'écran inerte ; fondu d'entrée de `duree-lente` sur `courbe-entree`, coupé en mouvement réduit |

En sombre, la Fenêtre reste sur `surface` : un formulaire et ses erreurs y gardent l'AA, ce qu'ils perdraient sur `surface-relevee`. Son bord `trait-flottant` et le voile la détachent du fond.

## Comportement

- L'appelant tient l'état : `open` et `onOpenChange`. Échap, le bouton Fermer et un clic sur le voile appellent `onOpenChange(false)` ; le `cancel` natif est annulé puis confié à l'appelant.
- **À l'ouverture**, le focus va à `initialFocus` s'il est donné, sinon au premier élément focalisable du corps, puis du pied, sinon à la Fenêtre elle-même.
- **À la fermeture**, le `<dialog>` est fermé par `close()` et le focus revient au déclencheur.
- Tab reste dans la Fenêtre (modal natif).
- **Sans échappatoire** (`dismissible={false}`) : Échap et le voile sont sans effet, et le bouton Fermer disparaît. Le pied porte toujours au moins une action qui ferme la Fenêtre, y compris une issue de repli (« Rappeler plus tard »).

## Rédaction

- **Règle** · Reflex · relecture : le titre nomme la tâche, à l'infinitif ou par son objet (« Nouveau lead », « Renommer la campagne »).
- **Règle** · Reflex · relecture : la description dit l'effet en une phrase, jamais la consigne de chaque champ.
- **Règle** · Reflex · relecture : l'action principale du pied reprend la tâche (« Créer le lead »), Annuler la précède.

## Accessibilité

- Rôle `dialog` natif, modal ; nommé par son titre (`aria-labelledby`), décrit par sa description si elle existe (`aria-describedby`), jamais vers un élément absent.
- Le focus entre à l'ouverture et revient au déclencheur à la fermeture (WCAG 2.4.3) ; le reste de l'écran est inerte.
- Le bouton Fermer est un Bouton à icône seule nommé « Fermer » (`closeLabel`).

| Touche | Effet |
|---|---|
| Tab, Maj + Tab | parcourent la Fenêtre, sans en sortir |
| Échap | ferme et rend le focus |
| Entrée | active le Bouton qui a le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Floor · relecture : rendre le focus au déclencheur à la fermeture (WCAG 2.4.3), ce que fait la Fenêtre si l’appelant ne le déplace pas.
- **À éviter** · Reflex · relecture : fermer la Fenêtre en retirant `open` sans passer par `onOpenChange`, ou garder un `DialogTrigger` recopié.
- **À faire** · Floor · relecture `ombre-hors-flottant` : l'ombre du flottant et son trait pour la Fenêtre, aucune ombre en sombre.
- **À éviter** · Reflex · relecture : une Fenêtre dans une Fenêtre.
- **À faire** · Reflex · relecture : `dismissible={false}` seulement pour une tâche qu'on ne peut pas laisser en plan (la qualification d'un appel connecté), avec une issue de repli dans le pied.
- **À éviter** · Floor · relecture : une Fenêtre sans échappatoire dont le pied n'a aucune action qui la ferme (WCAG 2.1.2, piège au clavier).
- **À faire** · Reflex · relecture : une description seulement quand elle apporte quelque chose.
- **À éviter** · Floor · relecture `mouvement-reduit-ignore` : une entrée en glissement ou en zoom qui ignore le mouvement réduit.

## Jetons consommés

<!-- jetons:debut fenetre -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `voile` | `rgba(22, 17, 16, 0.35)` | `rgba(22, 17, 16, 0.35)` | le voile |
| `surface` | `#fdfcfc` | `#38312f` | le fond de la Fenêtre |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre, en clair seulement |
| `trait` | `#e3dedd` | `#524b49` | le filet du pied |
| `texte` | `#161110` | `#f8f5f4` | le titre, le corps |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la description |
| `rayon` | 4 px | 4 px | l'arrondi |
| `taille-titre-3` | 15 px | 15 px | le titre |
| `duree-lente` | 280 ms | 280 ms | le fondu d'entrée |
| `courbe-entree` | `cubic-bezier(0.2, 0, 0, 1)` | `cubic-bezier(0.2, 0, 0, 1)` | le fondu d'entrée |
<!-- jetons:fin -->

## Contrat d'API

```tsx
const [ouverte, setOuverte] = useState(false)

<Button onClick={() => setOuverte(true)}>Nouveau lead</Button>
<Dialog
  open={ouverte}
  onOpenChange={setOuverte}
  title="Nouveau lead"
  description="Il rejoint la liste de la campagne en cours."
  footer={
    <>
      <Button onClick={() => setOuverte(false)}>Annuler</Button>
      <Button variant="primary" type="submit" form="nouveau-lead">Créer le lead</Button>
    </>
  }
>
  <form id="nouveau-lead">…</form>
</Dialog>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `open` | `boolean` | exigé | ouverte ou fermée |
| `onOpenChange` | `(open: boolean) => void` | exigé | appelé avec `false` par Échap, Fermer et le voile |
| `title` | `string` | exigé | le titre, qui nomme la Fenêtre |
| `description` | `ReactNode` | — | la description, reliée |
| `children` | `ReactNode` | — | le corps |
| `footer` | `ReactNode` | — | le pied |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | la largeur maximale |
| `initialFocus` | `RefObject<HTMLElement \| null>` | — | ce qui reçoit le focus à l'ouverture |
| `closeLabel` | `string` | « Fermer » | le nom du bouton Fermer |
| `dismissible` | `boolean` | `true` | `false` : sans Fermer, Échap et le voile sans effet |

La Fenêtre n'a pas de `className` : sa place et sa taille sont celles du design system. Ni `DialogTrigger` ni `DialogClose` : l'appelant ouvre et ferme par son état.
