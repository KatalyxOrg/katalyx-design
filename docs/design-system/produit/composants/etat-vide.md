---
nom: État vide
identifiant: [EmptyState]
statut: Prête
resume: À la place d'une liste sans ligne, pourquoi elle est vide et ce qu'on peut faire.
plateformes: [react]
orange: —
lies: [Table, Button]
---

# État vide

## Usage

L'État vide remplace une liste ou une Table qui n'a rien à montrer : aucun lead encore, aucun résultat pour ce filtre. Il dit pourquoi et propose la suite. Il remplace les `EmptyState` recopiés (ADR 0013).

- Il prend la place de la [Table](table.md), dans son cadre ou dans la page.
- Un chargement n'est pas un vide : des [Squelettes](squelette.md), puis la liste ou l'État vide.
- Une erreur de chargement est un [Avis](avis.md) d'erreur.

## Anatomie

1. **Icône** facultative : une icône Lucide de 24 px en `texte-secondaire`, décorative, posée telle quelle, jamais sur une pastille. Au premier usage, une [Illustration](../../socle/fondations/illustrations.md) pourra prendre sa place, quand Produit aura le Composant pour la poser ; jamais pour un filtre sans résultat.
2. **Titre** : pourquoi c'est vide, en `taille-titre-3`, au niveau que l'appelant choisit (`h2` par défaut).
3. **Description** facultative : ce qu'on peut faire, en `texte-secondaire`.
4. **Action** facultative : un ou deux Boutons, dont un principal au plus.

## Variantes

Deux cas, par le texte seulement :

- **Premier usage** : rien n'existe encore ; l'action crée ou importe.
- **Aucun résultat** : un filtre ou une recherche ne trouve rien ; l'action retire le filtre.

<!-- exemple etat-vide:premier-usage -->

<!-- exemple etat-vide:aucun-resultat -->

<!-- exemple etat-vide:titre-seul -->

## États

Aucun état propre. En sombre, les rôles prennent leur valeur sombre.

## Comportement

Aucun : l'appelant le rend à la place de la liste vide, et le retire dès qu'une ligne existe.

## Rédaction

- **Règle** · Reflex · relecture : le titre dit pourquoi c'est vide (« Aucun lead pour l'instant »), sans « Oups ».
- **Règle** · Reflex · relecture : la description dit la suite, à l'impératif de politesse (« Importez un fichier ou créez votre premier lead. »).
- **Règle** · Reflex · lint `exclamation` : aucun point d'exclamation.

## Accessibilité

- Un vrai titre, au niveau qui suit l'En-tête de page.
- L'icône est décorative.

Aucune touche propre : l'action est un Bouton.

## À faire / À éviter

- **À faire** · Reflex · relecture : une action qui fait sortir du vide.
- **À éviter** · Reflex · lint `icone-sur-pastille` : une icône sur une pastille orange clair.
- **À faire** · Reflex · relecture : un texte différent pour le premier usage et pour un filtre sans résultat.
- **À éviter** · Floor · relecture `imagerie-ia` : une illustration de robot ou d'étincelle.

## Jetons consommés

<!-- jetons:debut etat-vide -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | le titre |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | l'icône, la description |
| `police-titre` | `"Bricolage Grotesque"` | `"Bricolage Grotesque"` | le titre |
| `taille-titre-3` | 15 px | 15 px | le titre |
| `taille-corps` | 13 px | 13 px | la description |
| `espace-8` | 48 px | 48 px | le retrait vertical |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<EmptyState
  icon={<Users />}
  title="Aucun lead pour l’instant"
  description="Importez un fichier ou créez votre premier lead."
  action={<Button variant="primary">Importer des leads</Button>}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `title` | `string` | exigé | pourquoi c'est vide |
| `description` | `ReactNode` | — | ce qu'on peut faire |
| `action` | `ReactNode` | — | un ou deux Boutons |
| `icon` | `ReactElement` | — | une icône Lucide, décorative |
| `headingLevel` | `2 \| 3 \| 4` | `2` | le niveau du titre |
| `className` | `string` | — | la mise en page seulement |
