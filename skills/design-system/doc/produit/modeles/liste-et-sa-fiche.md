---
nom: Liste et sa fiche
orange: —
statut: Prête
resume: Une liste dense filtrée par ses statuts, et la fiche de la ligne choisie dans un Panneau, modal ou toujours ouvert.
---

# Liste et sa fiche

## Problème et usage

Le cœur d'un Support Produit est une liste de fiches qu'on traite une à une : les leads d'une campagne, les inscrits d'une session. Chaque Support la recodait avec sa barre de filtres, sa table et sa feuille latérale (`lead-detail-sheet`). Ce Modèle fixe la forme commune (ADR 0005, 0013).

Il a deux variantes :

- **Fiche en Panneau modal** (par défaut) : un clic sur une ligne ouvre la fiche par-dessus la liste ; on la ferme pour revenir.
- **Fiche toujours ouverte** : pour le travail à la chaîne (le rappel des leads d'une file), la fiche reste ouverte à côté d'une liste compacte, et passer d'une ligne à l'autre la remplace. Cette variante vient de la direction « Pupitre » ; elle est codée dans parkour, et décrite ici pour que d'autres Supports la reprennent.

Le paquet ne livre aucun code de Modèle : la liste, ses données et ses actions restent dans le Support.

## Composition

- Dans l'[Enveloppe](enveloppe.md).
- [En-tête de page](../composants/en-tete-de-page.md) : le nom de la liste et son action principale (« Créer un lead »).
- [Compteurs de statut](../composants/compteurs-de-statut.md) : les nombres par statut, qui filtrent.
- [Table](../composants/table.md) : triable, à lignes cliquables, la ligne de la fiche ouverte active ; [Statut](../composants/statut.md) en colonne.
- [Pagination](../composants/pagination.md) sous la Table, avec le nombre de lignes à gauche.
- [Panneau](../composants/panneau.md) : la fiche, modal ou non, avec ses [Onglets](../composants/onglets.md), sa [Liste de définitions](../composants/liste-de-definitions.md) et ses actions au pied.
- [État vide](../composants/etat-vide.md) et [Squelettes](../composants/squelette.md) à la place des lignes, quand il le faut.

## Disposition

- De haut en bas : l'En-tête de page, les Compteurs, puis la Table et sa Pagination.
- **Fiche en Panneau modal** : le Panneau (620 px au plus) sur le voile, collé au bord droit.
- **Fiche toujours ouverte** : une grille de deux colonnes, la Table (qui perd ses colonnes secondaires) et le Panneau non modal (360 px), collé en haut au défilement.
- **Mobile** : la fiche toujours ouverte n'existe pas ; la fiche s'ouvre en Panneau modal pleine largeur. Une barre de tâche en cours (un appel) passe alors dans le Panneau (`ongoingTask`).

## Comportement

- Un clic sur une ligne, ou Entrée sur le bouton de sa première cellule, ouvre sa fiche et rend la ligne active.
- Un Compteur filtre la Table ; la Pagination revient à la première page.
- Le tri, le filtre et la page vivent dans l'URL, pour qu'un retour arrière ou un lien partagé les garde.
- Fermer le Panneau modal (Échap, Fermer, le voile) rend le focus à la ligne ; la fiche toujours ouverte n'a pas besoin d'être fermée pour passer à la ligne suivante.
- Chargement : des Squelettes de la hauteur d'une ligne ; vide : l'État vide dans le cadre de la Table ; erreur : un [Avis](../composants/avis.md) d'erreur au-dessus.

## Accessibilité

- La Table est nommée (légende masquée quand l'En-tête de page la dit déjà) ; la ligne de la fiche ouverte porte `aria-current`.
- La fiche est un `<dialog>` modal nommé par son titre, ou un `<aside>` nommé (fiche toujours ouverte) : un repère qu'on rejoint au lecteur d'écran.
- Ordre du focus : l'En-tête de page, les Compteurs, les boutons de tri, les lignes, la Pagination, puis la fiche toujours ouverte.

## Exemple

L'exemple assemblé est `planches/demonstration/liste-et-sa-fiche.exemple.tsx`, dans l'Enveloppe : la page de démonstration le monte dans ses deux variantes (`?variante=modale`, `?variante=toujours-ouverte`), capturées en clair et en sombre.

<!-- exemple liste-et-sa-fiche:toujours-ouverte -->

<!-- exemple liste-et-sa-fiche:modale -->

```tsx
<PageHeader title="Leads" actions={<Button variant="primary">Créer un lead</Button>} />
<StatusCounters label="Filtrer par statut" items={compteurs} value={statut} onValueChange={setStatut} />
<div className="grid grid-cols-[1fr_360px] items-start gap-4">
  <Table caption="Leads" hideCaption columns={colonnes} rows={leads} rowKey={(l) => l.id}
    sort={tri} onSortChange={setTri} activeRowKey={ouvert} onRowClick={(l) => setOuvert(l.id)} />
  <Panel open title={lead.societe} onOpenChange={fermer} footer={actions}>…</Panel>
</div>
```

## À faire / À éviter

- **À faire** · Reflex · relecture : la ligne de la fiche ouverte en ligne active.
- **À éviter** · Reflex · relecture `kit-de-cartes` : une grille de cartes à la place de la Table.
- **À faire** · Reflex · relecture : le filtre par statut par les Compteurs, avec leurs nombres.
- **À éviter** · Floor · lint `element-deprecie` : une `FilterBar` ou une `Sheet` recopiée.
- **À éviter** · Floor · lint `orange-en-statut` : un statut orange dans la liste ou dans la fiche.
