---
nom: Panneau
identifiant: [Panel]
statut: Prête
resume: Un panneau latéral, modal sur le voile ou posé dans la page à côté d'une liste.
plateformes: [react]
orange: —
lies: [Dialog, Button]
---

# Panneau

## Usage

Le Panneau montre une fiche ou une tâche le long du bord droit. Il remplace `Sheet` et le panneau de prise de rendez-vous fait main (un `div` fixe), en un seul Composant, modal ou non (ADR 0013).

- **Modal** (`modal`) : un `<dialog>` collé au bord droit, sur le voile, pour une tâche qui interrompt la liste (prendre rendez-vous, modifier une fiche).
- **Non modal** (défaut) : un `<aside>` étiqueté, posé dans la mise en page de l'appelant, sans voile ni ombre : la fiche toujours ouverte à côté d'une liste compacte, pour traiter les fiches à la chaîne (variante du Modèle Liste et sa fiche).
- Une tâche courte au centre de l'écran prend la [Fenêtre](fenetre.md).

<!-- exemple panneau:prendre-rendez-vous -->

## Anatomie

1. **Voile** (modal seulement) : `voile`, comme la Fenêtre.
2. **Conteneur** : modal, un `<dialog>` pleine hauteur, de `min(620px, 92vw)` de large, bord gauche `trait-flottant`, `ombre-flottant` en clair, sans arrondi (il touche le bord) ; non modal, un `<aside>` sur `surface`, bord gauche `trait`, sans ombre.
3. **En-tête** : le titre (`h2`, `police-titre`, `taille-titre-2`, `graisse-grasse`, `crenage-titre`), la description, le bouton Fermer, séparés du corps par un filet `trait`.
4. **Corps** : en colonne, écart `espace-4`, qui défile.
5. **Pied** (facultatif) : les actions à droite, sous un filet `trait`.
6. **Tâche en cours** (modal seulement, facultative) : sous le pied, sous un filet `trait`, ce qu'il faut pouvoir finir sans fermer le Panneau.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `modal` | `false` (défaut) | `<aside>` dans la page, l'écran reste utilisable |
| | `true` | `<dialog>` modal sur le voile, l'écran est inerte |
| `size` | `md` (620 px, défaut en modal), `lg` (1 024 px) | la largeur ; `lg` pour une fiche à deux colonnes (une mini-liste à côté de la fiche, des onglets). Non modal, sans `size`, la largeur vient de la grille |
| `framed` | non modal seulement | le trait sur les quatre côtés et le rayon des conteneurs : le Panneau posé en bloc dans une grille, à côté d'une Table (fiche toujours ouverte). Sans `framed`, un seul trait à gauche, pour un bord de page |
| `ongoingTask` | modal seulement | une tâche en cours (la barre d'un appel : couper le micro, raccrocher), gardée utilisable dans le Panneau, puisque le reste de l'écran est inerte. Non modal, elle n'est pas rendue : la barre de l'écran reste utilisable |
| `className` | non modal seulement | sa place et sa largeur dans la grille de l'appelant |

<!-- exemple panneau:a-cote-de-la-liste -->

## États

| État | Rendu |
|---|---|
| Fermé | rien n'est rendu |
| Ouvert, modal | le voile, le Panneau au bord droit, l'ombre en clair |
| Ouvert, non modal | le Panneau dans la page, un bord, aucune ombre |

En sombre, le Panneau reste sur `surface`, comme la Fenêtre, pour que ses Statuts et ses erreurs gardent l'AA ; aucune ombre.

## Comportement

- L'appelant tient l'état (`open`, `onOpenChange`) ; Échap et Fermer appellent `onOpenChange(false)`, le voile aussi en modal.
- **À l'ouverture**, le focus va à `initialFocus`, sinon au premier élément focalisable du corps (et du pied, en modal), sinon au Panneau lui-même. Non modal, il ne va jamais à l'action du pied.
- **Une tâche en cours** ne prend jamais le focus à l'ouverture ; elle peut apparaître ou partir pendant que le Panneau est ouvert, sans déplacer le focus. Si le focus était dedans quand elle part (« Raccrocher »), le Panneau le reprend. L'appelant retire alors sa barre de l'écran : la même tâche n'est pas affichée deux fois.
- **À la fermeture**, le focus revient au déclencheur, s'il était dans le Panneau ou perdu. Non modal, c'est le dernier élément quitté hors du Panneau : la ligne de la fiche montrée, et non celle de la première ouverture.
- Non modal, Tab sort du Panneau vers le reste de l'écran ; Échap ne ferme que si le focus est dedans.

## Rédaction

- **Règle** · Reflex · relecture : le titre nomme la fiche (le nom de la société) ou la tâche (« Prendre rendez-vous »).
- **Règle** · Reflex · relecture : la description situe la fiche en une ligne (ville, origine), sans séparateur de gabarit.

## Accessibilité

- Modal : rôle `dialog`, nommé par son titre, décrit par sa description si elle existe ; le reste de l'écran est inerte.
- Non modal : un `<aside>` (rôle `complementary`) nommé par son titre ; il ne retient pas le focus.
- La tâche en cours est une région nommée par l'appelant (`<section aria-label="Appel en cours">`) ; son début et sa fin s'annoncent par l'appelant (`role="status"`).
- Le focus entre à l'ouverture et revient au déclencheur à la fermeture (WCAG 2.4.3).

| Touche | Effet |
|---|---|
| Tab | parcourt le Panneau ; en non modal, en sort |
| Échap | ferme et rend le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : un Panneau non modal pour la fiche toujours ouverte du travail à la chaîne.
- **À éviter** · Floor · lint `element-deprecie` : un `Sheet` recopié.
- **À faire** · Floor · relecture `ombre-hors-flottant` : l'ombre pour le Panneau modal seulement ; le non modal n'a qu'un bord.
- **À éviter** · Reflex · relecture : un Panneau modal pour une fiche qu'on consulte en parcourant une liste.
- **À faire** · Reflex · relecture : la largeur d'un Panneau non modal fixée par la grille de l'appelant (`className`).
- **À faire** · Reflex · relecture : `ongoingTask` pour une barre fixée au bas de l'écran qui doit rester utilisable pendant qu'un Panneau modal est ouvert.
- **À faire** · Reflex · relecture : laisser la rangée de la tâche en cours se replier (`flex-wrap`), pour que chaque bouton reste atteignable à 320 px de large (WCAG 1.4.10).
- **À éviter** · Reflex · relecture : y mettre les actions de la fiche, qui vont au pied.
- **À faire** · Reflex · relecture : `size="lg"` pour une fiche à deux colonnes, plutôt que de la tasser dans 620 px.
- **À faire** · Reflex · relecture : `framed` pour un Panneau non modal posé à côté d'une Table.
- **À éviter** · Reflex · lint `classname-visuel` : donner son cadre au Panneau par `className` (`rounded-k border`).

## Jetons consommés

<!-- jetons:debut panneau -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `voile` | `rgba(22, 17, 16, 0.35)` | `rgba(22, 17, 16, 0.35)` | le voile (modal) |
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait-flottant` | `#e3dedd` | `#6b6463` | le bord (modal) |
| `trait` | `#e3dedd` | `#524b49` | le bord (non modal), les filets |
| `ombre-flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` | `none` | l'ombre (modal, en clair) |
| `texte` | `#161110` | `#f8f5f4` | le titre, le corps |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la description |
| `taille-titre-2` | 24 px | 24 px | le titre |
| `graisse-grasse` | 700 | 700 | le titre |
| `crenage-titre` | -0.02 | -0.02 | le titre |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<div className="grid grid-cols-[1fr_420px]">
  <ListeDesLeads />
  <Panel open={!!lead} onOpenChange={() => setLead(null)} title={lead.societe} description={lead.ville}>
    <FicheDuLead lead={lead} />
  </Panel>
</div>

<Panel modal open={rdv} onOpenChange={setRdv} title="Prendre rendez-vous" footer={…}>…</Panel>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `open` | `boolean` | exigé | ouvert ou fermé |
| `onOpenChange` | `(open: boolean) => void` | exigé | appelé avec `false` par Échap et Fermer |
| `title` | `string` | exigé | le titre, qui nomme le Panneau |
| `description` | `ReactNode` | — | la description, reliée |
| `children` | `ReactNode` | — | le corps |
| `footer` | `ReactNode` | — | le pied |
| `modal` | `boolean` | `false` | modal sur le voile, ou dans la page |
| `initialFocus` | `RefObject<HTMLElement \| null>` | — | ce qui reçoit le focus à l'ouverture |
| `closeLabel` | `string` | « Fermer » | le nom du bouton Fermer |
| `size` | `'md' \| 'lg'` | `'md'` en modal | la largeur |
| `framed` | `boolean` | `false` | non modal : le cadre complet et le rayon |
| `ongoingTask` | `ReactNode` | — | modal : une tâche en cours, utilisable sans fermer le Panneau |
| `className` | `string` | — | non modal : la mise en page seulement |
