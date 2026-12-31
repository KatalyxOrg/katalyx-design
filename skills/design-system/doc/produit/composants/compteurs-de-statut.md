---
nom: Compteurs de statut
identifiant: [StatusCounters]
statut: Prête
resume: Le nombre de fiches par statut au-dessus d'une liste, chaque compteur filtrant la liste sur son statut.
plateformes: [react]
orange: sélection
lies: [Status, Table, SegmentedControl]
---

# Compteurs de statut

## Usage

Les Compteurs de statut disent combien de fiches sont dans chaque statut, et filtrent la liste en un clic : à la fois compteur et filtre (ADR 0013). Ils remplacent la part statut de `FilterBar` et les barres de compteurs recodées.

- Ils se posent au-dessus de la [Table](table.md) qu'ils filtrent, sous l'[En-tête de page](en-tete-de-page.md).
- Un seul statut filtre à la fois ; le compteur pressé de nouveau retire le filtre.
- Un chiffre isolé qu'on ne filtre pas (un chiffre d'accueil) n'est pas un compteur : c'est le Chiffre clé (P2).
- Une bascule sans nombre prend le [Choix segmenté](choix-segmente.md).
- Un filtre qui n'est pas un statut (« File d'appel » : les leads à appeler maintenant, quel que soit leur statut) n'est pas un compteur : c'est une vue, en [Choix segmenté](choix-segmente.md) posé à côté des compteurs (« File d'appel », « Tous les leads »). Les compteurs filtrent ensuite dans la vue choisie.
- Ce que veut dire un statut (« Ne plus appeler ») tient en une phrase d'aide par compteur (`hint`), en Infobulle et en description du compteur.

<!-- exemple compteurs-de-statut:filtrer -->

## Anatomie

1. **Groupe** : une rangée de compteurs, nommée (« Filtrer par statut »), qui passe à la ligne sur un écran étroit.
2. **Compteur** : un bouton cadré `trait` sur `surface`, qui porte :
   - le **nombre**, en `taille-titre-3`, `graisse-grasse`, chiffres tabulaires, écrit à la française (espace fine insécable des milliers) ;
   - le **Statut** : le carré de son ton, suivi du libellé en `taille-legende`.
3. **Trait indicateur** : en bas du compteur, de l'épaisseur `epaisseur-indicateur`, transparent au repos, orange (`accent`) sur le compteur pressé.

## Variantes

Les tons sont ceux du [Statut](statut.md) : `strong`, `neutral`, `info`, `success`, `warning`, `error`. Aucun n'est orange ; l'orange ne marque que le filtre choisi.

## États

| État | Rendu |
|---|---|
| Repos | `surface`, trait indicateur transparent |
| Survol | contour `trait-controle`, fond `surface` inchangé |
| Pressé (le filtre) | `selection`, trait indicateur `accent` |
| Focus | anneau `focus`, instantané |

Le carré prend la couleur d'état du thème, posé sur `surface` ou `selection`, jamais sur `surface-relevee` : les couleurs d'état sombres n'y tiennent pas leur contraste. C'est pourquoi le survol renforce le contour au lieu d'éclaircir le fond.

## Comportement

- Chaque compteur est un bouton à bascule : un clic, Entrée ou Espace filtre la liste sur son statut ; le même geste sur le compteur pressé retire le filtre (`onValueChange(null)`).
- Les compteurs sont dans l'ordre du Tab, un par un.
- Les nombres et le filtre vivent chez l'appelant : le Composant ne compte rien.

## Rédaction

- **Règle** · Reflex · relecture : le libellé d'un compteur est celui du Statut dans la liste, mot pour mot.
- **Règle** · Finish · relecture `chiffres-tabulaires` : les nombres des compteurs sont tabulaires.

## Accessibilité

- Le groupe porte `role="group"` et son nom ; chaque compteur est un `<button>` à `aria-pressed`, nommé par son nombre et son libellé (« 37 Rendez-vous pris »).
- Le carré est `aria-hidden` ; le libellé porte le statut (WCAG 1.4.1). Le fond et le trait doublent `aria-pressed` à l'écran.
- Le trait indicateur orange tient 3:1 sur `surface` et sur `selection`.

| Touche | Effet |
|---|---|
| Tab | passe d'un compteur à l'autre |
| Entrée, Espace | filtre sur ce statut, ou retire le filtre |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : le même ton et le même libellé que le Statut des lignes filtrées.
- **À faire** · Reflex · relecture : une vue qui n'est pas un statut en Choix segmenté à côté des compteurs.
- **À éviter** · Reflex · relecture : un compteur au ton d'un statut pour une vue qui n'en est pas un.
- **À éviter** · Floor · lint `orange-en-statut` : un compteur orange pour « Nouveau » ou « À traiter ».
- **À faire** · Reflex · relecture : un nombre exact, mis à jour avec la liste.
- **À éviter** · Floor · lint `element-deprecie` : une `FilterBar` recopiée pour filtrer par statut.
- **À éviter** · Reflex · lint `icone-sur-pastille` : une icône sur pastille à côté du nombre.

## Jetons consommés

<!-- jetons:debut compteurs-de-statut -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond d'un compteur |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour au survol |
| `selection` | `#fcebe6` | `#3a221b` | le compteur pressé |
| `trait` | `#e3dedd` | `#524b49` | le cadre |
| `accent` | `#e85431` | `#e85431` | le trait indicateur du compteur pressé |
| `epaisseur-indicateur` | 3 px | 3 px | l'épaisseur du trait indicateur |
| `texte` | `#161110` | `#f8f5f4` | le nombre |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | le libellé |
| `taille-titre-3` | 15 px | 15 px | le nombre |
| `taille-legende` | 12 px | 12 px | le libellé |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<StatusCounters
  label="Filtrer par statut"
  value={statut}
  onValueChange={setStatut}
  items={[
    { value: 'a-rappeler', label: 'À rappeler', count: 1284, tone: 'strong' },
    { value: 'rendez-vous', label: 'Rendez-vous pris', count: 37, tone: 'info' },
  ]}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le nom du groupe |
| `items` | `{ value, label, count, tone, hint? }[]` | exigé | un compteur par statut ; `hint` dit ce que veut dire le statut |
| `value` | `string \| null` | exigé | le statut qui filtre, ou `null` |
| `onValueChange` | `(value: string \| null) => void` | exigé | appelé au clic ; `null` retire le filtre |
| `className` | `string` | — | la mise en page seulement |
