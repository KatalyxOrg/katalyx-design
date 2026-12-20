---
nom: Pagination
identifiant: [Pagination]
statut: Prête
resume: La navigation entre les pages d'une Table, la courante et ses voisines, le reste élidé.
plateformes: [react]
orange: —
lies: [Table, Button]
---

# Pagination

## Usage

La Pagination fait passer d'une page de lignes à l'autre, sous une [Table](table.md). Elle remplace les paginations recodées dans plusieurs Supports (ADR 0013).

- Elle se pose sous la Table, alignée à droite ; le nombre de lignes (« 1 284 leads ») s'écrit à gauche par l'appelant.
- Une seule page : elle ne se rend pas.
- Une liste qui se lit d'un trait, dans l'ordre et sans y revenir (un fil d'activité, une bibliothèque d'appels parcourue du plus récent au plus ancien), charge la suite par un Bouton « Afficher plus », pas par une Pagination.
- Une liste paginée dont le serveur ne connaît pas le total (curseur, `hasMore`) prend la Pagination sans total : Précédente, la page courante, Suivante.

<!-- exemple pagination:pages -->

## Anatomie

1. **Navigation** : un `<nav>` nommé « Pagination ».
2. **Précédente**, **Suivante** : des Boutons `ghost` à icône seule, nommés.
3. **Pages** : la première, la dernière, la courante et ses deux voisines, en chiffres tabulaires ; la courante est un Bouton `secondary` en `graisse-grasse`, les autres `ghost`.
4. **Élision** : « … », à la place des pages omises, masquée au lecteur d'écran.

## Variantes

- **Avec total** (`pageCount`) : la première et la dernière page, la courante et ses voisines, le reste élidé. Le nombre de pages montrées est fixe, pour que la largeur ne saute pas d'une page à l'autre.
- **Sans total** (`hasMore`) : Précédente, la page courante seule, Suivante, désactivée quand `hasMore` vaut `false`. Elle ne se rend pas sur la première page s'il n'y en a pas d'autre.

## États

| État | Rendu |
|---|---|
| Page courante | Bouton `secondary`, `graisse-grasse`, `aria-current="page"` |
| Autre page | Bouton `ghost` |
| Précédente sur la première page, Suivante sur la dernière | désactivé |
| Focus | anneau `focus` du Bouton |

En sombre, les Boutons prennent leurs valeurs sombres.

## Comportement

- Un clic sur une page, Précédente ou Suivante appelle `onPageChange` avec la nouvelle page ; la page vit chez l'appelant (souvent dans l'URL).
- Le focus reste sur le bouton pressé ; l'appelant ramène la Table en haut s'il le faut.

## Rédaction

- **Règle** · Reflex · relecture : les noms des boutons disent la page (« Page 4 », « Page suivante ») ; le texte visible n'est que le numéro.
- **Règle** · Reflex · relecture : le total de lignes s'écrit à côté, en toutes lettres (« 1 284 leads »), pas dans la Pagination.

## Accessibilité

- `<nav aria-label="Pagination">`, une liste de boutons ; la page courante porte `aria-current="page"`, doublé par le cadre et la graisse (WCAG 1.4.1).
- Précédente et Suivante sont des boutons à icône seule, nommés (Floor `bouton-icone-sans-nom`).
- Chaque bouton fait `hauteur-controle` de côté au moins.

| Touche | Effet |
|---|---|
| Tab | passe d'un bouton à l'autre |
| Entrée, Espace | va à la page |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : la page dans l'URL, pour qu'un retour arrière y ramène.
- **À éviter** · Floor · lint `bouton-icone-sans-nom` : une flèche sans nom pour la page suivante.
- **À faire** · Finish · relecture `chiffres-tabulaires` : des numéros de page tabulaires, pour une largeur stable.
- **À éviter** · Reflex · relecture : une Pagination recodée dans le Support.

## Jetons consommés

<!-- jetons:debut pagination -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | les numéros |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | l'élision |
| `trait-controle` | `#888280` | `#a9a3a2` | le cadre de la page courante |
| `hauteur-controle` | 32 px | 32 px | la taille d'un bouton |
| `graisse-grasse` | 700 | 700 | la page courante |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Pagination page={page} pageCount={26} onPageChange={setPage} />
<Pagination page={page} hasMore={reponse.hasMore} onPageChange={setPage} />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `page` | `number` | exigé | la page courante, à partir de 1 |
| `pageCount` | `number` | exigé, sauf avec `hasMore` | le nombre de pages |
| `hasMore` | `boolean` | à la place de `pageCount` | sans total : une page suit-elle la courante ? |
| `onPageChange` | `(page: number) => void` | exigé | appelé avec la page demandée |
| `label` | `string` | `'Pagination'` | le nom de la navigation, s'il y en a plusieurs |
| `className` | `string` | — | la mise en page seulement |
