---
nom: En-tête de page
identifiant: [PageHeader]
statut: Prête
resume: En haut du contenu, le fil d'Ariane, le seul titre de niveau 1, sa description et les actions de la page.
plateformes: [react]
orange: —
lies: [Sidebar, Button]
---

# En-tête de page

## Usage

L'En-tête de page ouvre le contenu de chaque page de l'[Enveloppe](../modeles/enveloppe.md) : il dit où l'on est et ce qu'on peut y faire. Il remplace les en-têtes recodés dans chaque Support (ADR 0013).

- Un par page, en haut de `<main>` ; il porte le seul `h1`.
- Le fil d'Ariane passe en prop, quand la page est sous une autre (une fiche sous sa liste).
- Les actions sont des [Boutons](bouton.md) : une seule action principale, les autres en `secondary` ou dans un [Menu](menu.md).

<!-- exemple en-tete-de-page:page-de-liste -->

## Anatomie

1. **Fil d'Ariane** (facultatif) : les pages parentes en liens, séparées par une flèche décorative, la page courante en dernier, sans lien ; `taille-legende`.
2. **Titre** : `h1`, `police-titre`, `taille-titre-1`, `graisse-grasse`, `crenage-titre`.
3. **Description** (facultative) : une phrase en `taille-corps`, `texte-secondaire`.
4. **Actions** : à droite du titre ; elles passent dessous sur un écran étroit.

## Variantes

Aucune : le titre a toujours la même taille, pour que les pages se ressemblent.

<!-- exemple en-tete-de-page:fiche-sous-sa-liste -->

## États

L'En-tête n'a pas d'état propre ; ses liens et ses Boutons gardent les leurs (survol souligné et `texte` pour un lien du fil, focus `focus`). En sombre, les rôles prennent leur valeur sombre.

## Comportement

Aucun : l'appelant change le titre et le fil d'après la route.

## Rédaction

- **Règle** · Reflex · relecture : le titre est le nom de la page, celui de son lien dans la Barre latérale (« Leads »), ou le nom de la fiche (« Cabinet comptable »).
- **Règle** · Reflex · relecture : la description dit l'état de la page en une phrase, sans répéter le titre.
- **Règle** · Reflex · relecture `titre-colore` : aucun mot du titre mis en valeur.

## Accessibilité

- Le seul `h1` de la page.
- Le fil d'Ariane est un `<nav aria-label="Fil d’Ariane">` avec une liste ordonnée ; la page courante porte `aria-current="page"`.
- Les flèches du fil sont décoratives.

| Touche | Effet |
|---|---|
| Tab | passe par les liens du fil, puis par les actions |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Finish · relecture `niveaux-de-titre` : un `h1` par page, puis des `h2` dans le contenu.
- **À éviter** · Finish · relecture `deux-boutons-pleins` : deux actions principales côte à côte dans l'En-tête.
- **À faire** · Reflex · relecture : le fil d'Ariane dès qu'une page est sous une autre.
- **À éviter** · Reflex · relecture `fleche-de-gabarit` : un fil d'Ariane écrit à la main avec des barres obliques.

## Jetons consommés

<!-- jetons:debut en-tete-de-page -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | le titre, la page courante |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | la description, le fil |
| `police-titre` | `"Bricolage Grotesque"` | `"Bricolage Grotesque"` | le titre |
| `taille-titre-1` | 28 px | 28 px | le titre |
| `graisse-grasse` | 700 | 700 | le titre |
| `crenage-titre` | -0.02 | -0.02 | le titre |
| `taille-corps` | 13 px | 13 px | la description |
| `taille-legende` | 12 px | 12 px | le fil d'Ariane |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<PageHeader
  title="Cabinet comptable"
  description="Rendez-vous pris le 12 janvier."
  breadcrumb={[{ label: 'Leads', href: '/leads' }, { label: 'Cabinet comptable' }]}
  actions={<Button variant="primary">Appeler</Button>}
  renderLink={(props) => <Link {...props} />}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `title` | `string` | exigé | le `h1` |
| `description` | `ReactNode` | — | une phrase sous le titre |
| `breadcrumb` | `{ label, href? }[]` | — | le fil d'Ariane, page courante comprise |
| `actions` | `ReactNode` | — | les Boutons de la page |
| `renderLink` | `(props) => ReactElement` | un `<a>` | le lien du framework |
| `className` | `string` | — | la mise en page seulement |
