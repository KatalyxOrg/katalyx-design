---
nom: Carte
identifiant: [Card]
statut: Prête
resume: Un conteneur seul, un trait, le rayon et un retrait, sans ombre ni en-tête imposé.
plateformes: [react]
orange: —
lies: [DefinitionList, Table]
---

# Carte

## Usage

La Carte regroupe un contenu qui va ensemble, à côté d'autres : le prochain rendez-vous d'une fiche, un réglage. Elle remplace `Card` et ses sous-composants (ADR 0013) et n'est plus qu'un conteneur : le titre est un vrai titre, choisi par l'appelant.

- Une liste de fiches à comparer est une [Table](table.md), pas une rangée de Cartes.
- Le corps d'une fiche est une [Liste de définitions](liste-de-definitions.md), dans la page ou dans une Carte.
- Une carte KPI devient le Chiffre clé (P2), sans icône sur pastille.

## Anatomie

Un seul élément : le trait `trait`, le rayon de Produit, un retrait `espace-4`, sur `surface`. Son contenu s'empile avec un écart `espace-3`.

## Variantes

L'élément rendu change (`as`) : `div` (défaut), `section` (avec un titre), `article`, `li` (dans une liste). Le dessin ne change pas.

<!-- exemple carte:avec-titre -->

<!-- exemple carte:sans-titre -->

## États

Aucun : une Carte ne se clique pas. Une Carte entière cliquable est une ligne de [Table](table.md) ou un lien. En sombre, `surface` et `trait` prennent leurs valeurs sombres ; aucune ombre.

## Comportement

Aucun.

## Rédaction

- **Règle** · Reflex · relecture : une Carte qui a un titre l'écrit en vrai titre (`h2`, `h3`), au niveau qui suit la page.

## Accessibilité

- `as="section"` avec un titre crée une région nommable ; `as="li"` dans un `<ul>` garde la liste.
- Aucun rôle ajouté : la Carte n'est qu'un conteneur.

Aucune touche : la Carte n'est pas interactive.

## À faire / À éviter

- **À faire** · Reflex · relecture : un vrai titre, choisi par l'appelant.
- **À éviter** · Floor · relecture `carte-dans-une-carte` : une Carte dans une Carte.
- **À éviter** · Reflex · relecture `kit-de-cartes` : une rangée de Cartes égales faites d'une icône au-dessus d'un titre.
- **À faire** · Floor · relecture `ombre-hors-flottant` : un trait, jamais d'ombre.
- **À éviter** · Reflex · lint `icone-sur-pastille` : une icône sur pastille en tête de Carte.

## Jetons consommés

<!-- jetons:debut carte -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond |
| `trait` | `#e3dedd` | `#524b49` | le bord |
| `rayon` | 4 px | 4 px | le bord |
| `espace-4` | 16 px | 16 px | le retrait |
| `espace-3` | 12 px | 12 px | l'écart entre les enfants |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Card as="section" aria-labelledby="rdv">
  <h2 id="rdv">Prochain rendez-vous</h2>
  <DefinitionList items={rendezVous} />
</Card>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `as` | `'div' \| 'section' \| 'article' \| 'li'` | `'div'` | l'élément rendu |
| `children` | `ReactNode` | — | le contenu |
| `className` | `string` | — | la mise en page seulement |

Les autres attributs passent à l'élément rendu.
