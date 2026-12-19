---
nom: Onglets
identifiant: [Tabs, TabLinks]
statut: Prête
resume: Plusieurs vues d'une même fiche, une à la fois, parcourues aux flèches et soulignées à l'encre.
plateformes: [react]
orange: —
lies: [SegmentedControl, Panel]
---

# Onglets

## Usage

Les Onglets partagent une même fiche en vues de même niveau : les informations, les appels, les notes d'un lead. Ils reprennent la copie la plus avancée des Supports (flèches, Début et Fin) et corrigent les autres (ADR 0013).

- Une vue par onglet, et l'onglet ne change que ce qui est dessous : le titre de la page et ses actions restent.
- Pour filtrer une liste ou changer sa présentation, prendre le [Choix segmenté](choix-segmente.md) : un onglet n'est pas un filtre.
- Quand chaque vue a sa propre adresse (rendue par le serveur, ouverte depuis un lien envoyé par e-mail ou mis en favori), prendre les **Onglets à adresses** (`TabLinks`) : le même dessin, mais chaque onglet est un lien vers la page de sa vue.
- Pour la navigation principale entre les pages du Support, prendre la [Barre latérale](barre-laterale.md) : les Onglets ne partagent qu'une fiche, sous son titre et ses actions.
- De deux à six onglets ; au-delà, la fiche est à découper.

<!-- exemple onglets:fiche-du-lead -->

## Anatomie

1. **Liste d'onglets** : une rangée de libellés, posée sur un filet `trait` qui la sépare du panneau. Elle défile à l'horizontale si l'écran est étroit.
2. **Onglet** : un bouton de la hauteur `hauteur-controle`, libellé en `taille-corps`. L'onglet choisi est souligné à l'encre (`texte`, 2 px) et passe en `graisse-demi-grasse` ; les autres sont en `texte-secondaire`.
3. **Panneau** : le contenu de l'onglet choisi, seul rendu. Les Onglets à adresses n'en ont pas : la page rend sa vue sous la rangée.

## Variantes

Un seul dessin, dense. L'onglet choisi n'est jamais orange (l'orange marque la sélection dans une liste, pas une vue).

| Composant | Onglet | Vue | Quand |
|---|---|---|---|
| `Tabs` | un bouton, `role="tab"` | le panneau rendu par le Composant | les vues sont chargées avec la page, et l'adresse ne change pas |
| `TabLinks` (Onglets à adresses) | un lien, `aria-current="page"` sur la vue courante | la page, rendue pour l'adresse de sa vue (`?tab=seances`) | chaque vue a son adresse, et charge ses seules données |

<!-- exemple onglets:onglets-a-adresses -->

## États

| État | Rendu |
|---|---|
| Repos | libellé `texte-secondaire`, sans soulignement |
| Survol | libellé `texte` |
| Choisi | libellé `texte`, `graisse-demi-grasse`, soulignement `texte` |
| Focus | anneau `focus` autour de l'onglet, instantané |
| Désactivé | opacité réduite, sauté par les flèches |

En sombre, les mêmes rôles prennent leur valeur sombre ; l'onglet se pose sur `fond` ou `surface`.

## Comportement

- Un seul onglet est dans l'ordre du Tab : celui qui est choisi. Tab passe ensuite au panneau, focalisable.
- Les flèches gauche et droite (haut et bas aussi) passent à l'onglet voisin et le **choisissent** (activation automatique), en boucle, en sautant un onglet désactivé ; Début et Fin vont au premier et au dernier.
- L'état choisi vit chez l'appelant (`value` et `onValueChange`) ou dans le Composant (`defaultValue`).
- Onglets à adresses : chaque onglet est un lien et un arrêt de Tab, sans flèches ; Entrée ouvre sa vue, et un clic du milieu l'ouvre dans un nouvel onglet du navigateur. La vue courante est désignée par l'appelant (`current`), d'après l'adresse.

## Rédaction

- **Règle** · Reflex · relecture : un libellé d'onglet est un nom court, sans verbe (« Appels », « Notes »).
- **Règle** · Reflex · relecture : un onglet ne porte ni compteur coloré ni Statut ; un nombre s'écrit dans le libellé s'il est utile (« Appels (3) »).

## Accessibilité

- Patron ARIA `tablist` : `role="tablist"` nommé par `label`, `role="tab"` avec `aria-selected` et `aria-controls`, `role="tabpanel"` nommé par son onglet.
- Le panneau prend le focus (`tabindex="0"`), pour qu'un panneau sans contrôle reste atteignable.
- Le soulignement double la graisse : le choix ne repose pas sur la couleur (WCAG 1.4.1).
- Onglets à adresses : une `<nav>` nommée par `label`, une liste de liens ; la vue courante porte `aria-current="page"`. Ni `tablist` ni `tab` : un lecteur d'écran annonce des liens, qui mènent à une autre page.

| Touche | Effet |
|---|---|
| Tab | entre sur l'onglet choisi, puis passe au panneau |
| Gauche, Haut | onglet précédent, choisi |
| Droite, Bas | onglet suivant, choisi |
| Début, Fin | premier, dernier onglet |
| Tab (Onglets à adresses) | lien suivant, puis sort de la navigation |
| Entrée (Onglets à adresses) | ouvre la vue du lien |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : souligner l'onglet choisi à l'encre.
- **À éviter** · Floor · lint `orange-en-statut` : un onglet coloré d'orange pour dire qu'il contient du nouveau.
- **À faire** · Floor · relecture `contenu-cache-sans-js` : tout le contenu d'une fiche qui s'imprime reste lisible, hors des onglets.
- **À éviter** · Reflex · relecture : des onglets pour filtrer une liste (le Choix segmenté).
- **À faire** · Reflex · relecture : les Onglets à adresses quand chaque vue a son adresse, plutôt que des Boutons alignés.
- **À éviter** · Reflex · relecture : des `Tabs` qui recopient l'onglet choisi dans l'adresse : un onglet à adresse est un lien.
- **À éviter** · Floor · relecture `anneau-de-focus` : un onglet dont le focus disparaît au profit du seul soulignement.

## Jetons consommés

<!-- jetons:debut onglets -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `texte` | `#161110` | `#f8f5f4` | l'onglet choisi, son soulignement |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | les autres onglets |
| `trait` | `#e3dedd` | `#524b49` | le filet sous la liste |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `hauteur-controle` | 32 px | 32 px | la hauteur d'un onglet |
| `taille-corps` | 13 px | 13 px | les libellés |
| `graisse-demi-grasse` | 600 | 600 | l'onglet choisi |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Tabs
  label="Fiche du lead"
  value={onglet}
  onValueChange={setOnglet}
  items={[
    { value: 'infos', label: 'Informations', content: <DefinitionList items={infos} /> },
    { value: 'appels', label: 'Appels', content: <Table {...appels} /> },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le nom de la liste d'onglets |
| `items` | `{ value, label, content, disabled? }[]` | exigé | les onglets et leurs panneaux |
| `value`, `onValueChange` | `string`, `(value) => void` | — | l'onglet choisi, tenu par l'appelant |
| `defaultValue` | `string` | le premier actif | l'onglet choisi au départ, tenu par le Composant |
| `className` | `string` | — | la mise en page seulement |

```tsx
<TabLinks
  label="Vues de la session"
  renderLink={(props) => <Link {...props} />}
  links={[
    { label: 'Informations', href: '/sessions/12?tab=infos' },
    { label: 'Séances', href: '/sessions/12?tab=seances', current: onglet === 'seances' },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le nom de la navigation |
| `links` | `{ label, href, current? }[]` | exigé | les vues et leurs adresses ; `current` marque la vue affichée |
| `renderLink` | `(props) => ReactElement` | un `<a>` | le lien du framework |
| `className` | `string` | — | la mise en page seulement |
