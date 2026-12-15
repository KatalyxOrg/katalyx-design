---
nom: Table
identifiant: [Table]
statut: Spécifiée
resume: Une liste dense en vraie table, triable au clavier, à en-tête collant, dont la ligne active porte le trait orange.
plateformes: [react]
orange: sélection
lies: [Pagination, StatusCounters, Status, Panel]
---

# Table

## Usage

La Table montre une liste de fiches à comparer en colonnes : les leads d'une campagne, les appels d'une journée. C'est le cœur de la direction « Registre » (ADR 0005). Elle corrige les copies des Supports : tri inaccessible au clavier, chiffres proportionnels, ligne cliquable sans clavier (ADR 0013).

- Une ligne par fiche ; une cellule par donnée, sans mise en forme qui la remplace (un Statut reste un [Statut](statut.md)).
- Avec une fiche ouverte à côté, la ligne de cette fiche est **active** (Modèle [Liste et sa fiche](../modeles/liste-et-sa-fiche.md)).
- Une suite de cartes égales à la place d'une table est un tic (`kit-de-cartes`).
- Plus d'une page de lignes : la [Pagination](pagination.md) sous la Table.

## Anatomie

1. **Cadre** : un trait `trait` et le rayon, sur `surface` ; il défile si la Table dépasse (sa hauteur est fixée par l'appelant).
2. **Légende** : le nom de la Table (`<caption>`), visible ou seulement lu (`hideCaption`) quand l'En-tête de page la dit déjà.
3. **En-tête** : collé en haut au défilement, en `taille-legende`, `graisse-demi-grasse`, `texte-secondaire`. Un en-tête triable porte un bouton avec son icône de tri.
4. **Ligne** : de hauteur minimale `hauteur-ligne` (36 px), qui grandit avec le texte (WCAG 1.4.12) ; un filet `trait` sous chaque ligne.
5. **Cellule** : `taille-corps` ; une colonne `numeric` s'aligne à droite en chiffres tabulaires.
6. **Trait indicateur** : à gauche de la ligne active, de l'épaisseur `epaisseur-indicateur`, en `accent`.

## Variantes

- **Triable** (`sortable` par colonne) : l'en-tête porte un bouton ; le tri est fait par l'appelant (souvent côté serveur).
- **Cliquable** (`onRowClick`) : toute la ligne s'ouvre à la souris ; sa première cellule devient un bouton pour le clavier.
- **Avec ligne active** (`activeRowKey`) : la ligne de la fiche ouverte.
- **Avec sélection** (`selection`) : une première colonne de [Cases à cocher](case-a-cocher.md), avant les données, pour les actions groupées. Chaque case est nommée par la ligne (« Sélectionner Cabinet comptable ») ; la case d'en-tête choisit tout ou rien, et passe à l'indéterminé quand une partie est choisie. La case reste hors du bouton de la ligne : une ligne cliquable s'ouvre toujours par sa première cellule de données, et un clic dans la cellule de la case ne l'ouvre pas. Le trait indicateur de la ligne active passe sur la cellule de la case.
- **Sélection contrainte** (`isRowSelectable`, `max`) : une ligne qui ne peut pas être choisie garde une case désactivée, jamais une case qui ne fait rien ; une fois le plafond atteint, les cases encore décochées se désactivent. La case d'en-tête juge « tout » parmi les lignes choisissables, dans la limite du plafond : elle complète ce qui est déjà coché par les premières lignes choisissables dans l'ordre affiché, et « rien » laisse cochées les lignes qu'on ne peut plus décocher. Les clés choisies sur une autre page restent choisies et comptent pour le plafond. Pourquoi une ligne n'est pas choisissable se lit dans une colonne (un Statut, une raison), pas dans la seule case grisée.
- **En chargement** (`loading`) : l'en-tête reste, des lignes de [Squelette](squelette.md) occupent le corps (`loadingRows`, 5 par défaut), la table se dit occupée (`aria-busy`).
- **Vide** (`empty`) : sans ligne, ce qu'on passe (un [État vide](etat-vide.md)) s'affiche dans le cadre, sur toute la largeur, sous l'en-tête.

## États

| État | Rendu |
|---|---|
| Ligne au repos | `surface` |
| Ligne survolée (cliquable) | `fond` |
| Ligne active | `selection`, trait indicateur `accent`, première cellule en `graisse-demi-grasse` |
| Ligne choisie (sélection) | sa case cochée ; la ligne garde son fond : choisir n'est pas ouvrir |
| Ligne non choisissable, plafond atteint | sa case désactivée ; la ligne garde son fond |
| Chargement | lignes de Squelette en `surface-relevee`, case d'en-tête désactivée |
| En-tête trié | libellé `texte`, flèche haut ou bas |
| En-tête triable non trié | libellé `texte-secondaire`, double flèche |
| Focus | anneau `focus` sur le bouton de tri ou de ligne |

En sombre, le Statut d'une cellule reste lisible : il se pose sur `surface` ou `selection`, qui tiennent ses paires.

## Comportement

- Le bouton d'un en-tête triable trie par ordre croissant ; pressé de nouveau, il inverse l'ordre. Une autre colonne repart en ordre croissant.
- L'en-tête reste visible quand la Table défile dans son cadre.
- Une ligne cliquable s'ouvre au clic n'importe où, sauf sur un autre élément interactif de la ligne (un lien, un bouton d'action) ; au clavier, Tab atteint le bouton de sa première cellule, Entrée l'ouvre.
- Une Table vide laisse place à l'[État vide](etat-vide.md) ; une Table qui charge, à des [Squelettes](squelette.md) de la hauteur d'une ligne.

## Rédaction

- **Règle** · Reflex · relecture : un en-tête de colonne est un nom court, sans unité répétée dans les cellules (« Appels », pas « Nombre d'appels »).
- **Règle** · Reflex · relecture : une valeur absente s'écrit « — », jamais une cellule vide.
- **Règle** · Finish · relecture `chiffres-tabulaires` : les nombres d'une colonne sont tabulaires et alignés à droite.

## Accessibilité

- Une vraie `<table>`, nommée par sa légende, à en-têtes `<th scope="col">`.
- Le tri est un `<button>` dans l'en-tête ; la colonne triée porte `aria-sort` (`ascending` ou `descending`), les autres n'en ont pas.
- La ligne active porte `aria-current="true"` ; le trait et la graisse la doublent à l'écran (WCAG 1.4.1).
- Les icônes de tri sont décoratives.

| Touche | Effet |
|---|---|
| Tab | passe d'un bouton de tri à l'autre, puis aux boutons des lignes |
| Entrée, Espace | trie la colonne, ou ouvre la ligne |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Finish · relecture `chiffres-tabulaires` : une colonne de nombres en `numeric`.
- **À éviter** · Reflex · relecture : un tri posé sur l'en-tête entier par un `onClick`, sans bouton.
- **À faire** · Reflex · relecture : une hauteur de ligne minimale, jamais fixe, pour que le texte agrandi tienne.
- **À éviter** · Floor · relecture `kit-de-cartes` : une rangée de cartes égales à la place d'une Table.
- **À faire** · Reflex · relecture : la ligne de la fiche ouverte en `activeRowKey`.
- **À éviter** · Floor · lint `orange-en-statut` : une ligne ou une cellule orange pour dire un statut.
- **À faire** · Reflex · relecture : la sélection multiple par `selection`, en première colonne, et la case « tout » dans l'en-tête.
- **À faire** · Reflex · relecture : `isRowSelectable` et `max` pour une sélection contrainte, plutôt qu'une case recodée ou un `onChange` qui filtre en silence.
- **À éviter** · Floor · relecture : une case à cocher dans le bouton d'une ligne cliquable (élément interactif imbriqué).
- **À faire** · Reflex · relecture : `loading` et `empty` plutôt que de remplacer toute la Table : l'en-tête et le cadre restent en place.

## Jetons consommés

<!-- jetons:debut table -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond, l'en-tête collant |
| `fond` | `#f8f5f4` | `#251f1d` | le survol d'une ligne cliquable |
| `selection` | `#fcebe6` | `#3a221b` | la ligne active |
| `accent` | `#e85431` | `#e85431` | le trait indicateur de la ligne active |
| `epaisseur-indicateur` | 3 px | 3 px | l'épaisseur du trait indicateur |
| `trait` | `#e3dedd` | `#524b49` | le cadre, les filets |
| `texte` | `#161110` | `#f8f5f4` | les cellules, l'en-tête trié |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | l'en-tête |
| `hauteur-ligne` | 36 px | 36 px | la hauteur minimale d'une ligne |
| `taille-corps` | 13 px | 13 px | les cellules |
| `taille-legende` | 12 px | 12 px | l'en-tête |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Table
  caption="Leads de la campagne"
  hideCaption
  columns={[
    { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
    { key: 'appels', header: 'Appels', cell: (l) => l.appels, numeric: true, sortable: true },
    { key: 'statut', header: 'Statut', cell: (l) => <Status tone={l.ton}>{l.statut}</Status> },
  ]}
  rows={leads}
  rowKey={(l) => l.id}
  sort={tri}
  onSortChange={setTri}
  activeRowKey={ouvert}
  onRowClick={(l) => setOuvert(l.id)}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `caption` | `string` | exigé | la légende, qui nomme la Table |
| `hideCaption` | `boolean` | `false` | la légende est lue, pas affichée |
| `columns` | `{ key, header, cell, numeric?, sortable?, className? }[]` | exigé | les colonnes ; `className` règle la largeur |
| `rows`, `rowKey` | `T[]`, `(row) => string` | exigé | les lignes et leur clé |
| `sort`, `onSortChange` | `{ key, direction }`, `(sort) => void` | — | le tri, tenu par l'appelant |
| `activeRowKey` | `string \| null` | — | la ligne de la fiche ouverte |
| `onRowClick` | `(row) => void` | — | rend les lignes cliquables |
| `selection` | `{ selected, onChange, rowLabel, allLabel?, isRowSelectable?, max? }` | — | la colonne de cases : les clés choisies, l'appel avec les nouvelles, le nom de la case d'une ligne, celui de la case d'en-tête (« Sélectionner toutes les lignes »), la ligne peut-elle être choisie (défaut : toutes), le nombre de lignes choisies au plus |
| `loading`, `loadingRows` | `boolean`, `number` | `false`, `5` | des lignes de squelette sous l'en-tête |
| `empty` | `ReactNode` | — | ce qui s'affiche sur toute la largeur quand il n'y a aucune ligne |
| `className` | `string` | — | la mise en page seulement (la hauteur qui défile) |
