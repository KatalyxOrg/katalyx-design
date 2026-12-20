---
nom: Barre latérale
identifiant: [Sidebar]
statut: Prête
resume: La navigation principale de l'Enveloppe, en Aplat, qui marque la page courante et devient un Panneau modal sur mobile.
plateformes: [react]
orange: sélection
lies: [UserMenu, PageHeader, Panel]
---

# Barre latérale

## Usage

La Barre latérale porte la navigation principale d'un Support : ses grandes pages, rangées en sections. Elle remplace les barres latérales des Supports et la barre d'en-tête (ADR 0013), et fait la colonne de gauche du Modèle [Enveloppe](../modeles/enveloppe.md).

- Une seule par Support, toujours à gauche ; le [Menu de l'utilisateur](menu-de-l-utilisateur.md) se pose à son pied.
- Elle mène à des pages ; une vue dans une page passe par les [Onglets](onglets.md).
- C'est l'Aplat de Produit : la seule grande surface sombre de l'écran, dans les deux thèmes (ADR 0005).
- Ce qui attend la personne (les rappels du jour) se montre par le **compteur** du lien (`count`) : un nombre à droite du libellé, en chiffres tabulaires, sur une pastille ronde en `sur-aplat` à 10 %, jamais orange. Zéro n'affiche rien. Le compteur dit ce qui attend, pas un total : « Rappels » compte les rappels du jour, pas tous les leads.

<!-- exemple barre-laterale:navigation -->

## Anatomie

1. **En-tête** : le nom ou le logo du Support (`brand`), de la hauteur `hauteur-ligne`.
2. **Navigation** : un `<nav>` nommé, des sections, chacune avec son titre facultatif (`taille-legende`) et sa liste de liens.
3. **Lien** : de la hauteur minimale `hauteur-controle`, une icône Lucide de 16 px et un libellé en `taille-corps`, `sur-aplat` sur `aplat`. Le lien courant porte le trait indicateur orange à gauche (`epaisseur-indicateur`), un fond éclairci et la `graisse-demi-grasse`.
4. **Pied** : le Menu de l'utilisateur.
5. **Sur mobile** : une barre d'en-tête en Aplat (le nom du Support et un bouton à icône), dont le bouton ouvre la même navigation dans un Panneau modal à gauche, sur le voile.

## Variantes

Aucune : la largeur (240 px) et le point de rupture (`lg`, 1024 px) sont fixes, pour que tous les Supports se ressemblent.

## États

| État | Rendu |
|---|---|
| Lien au repos | `sur-aplat`, sans fond, trait transparent |
| Lien survolé | fond `sur-aplat` à 10 % |
| Lien courant | trait `accent` à gauche, fond `sur-aplat` à 10 %, `graisse-demi-grasse` |
| Focus | anneau `focus`, instantané |

L'Aplat ne change pas en sombre : il reste la surface la plus sombre de l'écran.

## Comportement

- Le lien courant est désigné par l'appelant (`current`), d'après la route.
- Sur grand écran, la Barre latérale reste en place quand la page défile.
- Sur mobile, le bouton « Ouvrir la navigation » ouvre le Panneau modal ; le focus va au premier lien. Échap, le bouton Fermer, un clic sur le voile ou un clic sur un lien le ferment ; le focus revient au bouton.

## Rédaction

- **Règle** · Reflex · relecture : un lien de navigation est un nom de page, au pluriel pour une liste (« Leads », « Appels »).
- **Règle** · Reflex · relecture : un titre de section nomme un groupe de pages (« Réglages »), en casse normale.

## Accessibilité

- La Barre latérale est l'en-tête de l'Enveloppe : un `<header>` (repère `banner`) qui porte le nom du Support et un `<nav>` nommé « Navigation principale » ; un titre de section nomme sa liste (`aria-labelledby`).
- Le lien courant porte `aria-current="page"` ; le trait et la graisse le doublent à l'écran (WCAG 1.4.1).
- Les icônes sont décoratives : le libellé est toujours écrit.
- Les boutons d'ouverture et de fermeture du Panneau mobile sont nommés ; le Panneau est un `<dialog>` modal nommé, qui rend le focus à la fermeture.
- `sur-aplat` tient 4,5:1 sur `aplat` ; le trait orange tient 3:1 sur `aplat`.

| Touche | Effet |
|---|---|
| Tab | passe d'un lien à l'autre |
| Entrée | suit le lien |
| Échap | ferme le Panneau mobile et rend le focus |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : la page courante marquée par `aria-current`, d'après la route.
- **À faire** · Reflex · relecture : ce qui attend la personne dans le `count` du lien, plutôt qu'écrit dans le libellé (« Rappels (3) »).
- **À éviter** · Floor · lint `orange-en-statut` : un compteur de lien orange pour attirer l'œil.
- **À éviter** · Floor · relecture `sens-par-la-couleur-seule` : un lien courant marqué par la seule couleur de son texte.
- **À faire** · Floor · relecture `icone-decorative` : des icônes décoratives à côté d'un libellé toujours écrit.
- **À éviter** · Reflex · relecture `orange-plafond` : une Barre latérale orange, ou des icônes orange.
- **À éviter** · Reflex · relecture : une barre d'en-tête horizontale à la place de la Barre latérale.

## Jetons consommés

<!-- jetons:debut barre-laterale -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `aplat` | `#161110` | `#161110` | le fond |
| `sur-aplat` | `#f8f5f4` | `#f8f5f4` | les libellés, les icônes, le fond du lien courant |
| `accent` | `#e85431` | `#e85431` | le trait du lien courant |
| `epaisseur-indicateur` | 3 px | 3 px | l'épaisseur du trait |
| `voile` | `rgba(22, 17, 16, 0.35)` | `rgba(22, 17, 16, 0.35)` | sous le Panneau mobile |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `hauteur-controle` | 32 px | 32 px | la hauteur d'un lien |
| `hauteur-ligne` | 36 px | 36 px | l'en-tête, la barre mobile |
| `taille-corps` | 13 px | 13 px | les liens |
| `graisse-demi-grasse` | 600 | 600 | le lien courant |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<Sidebar
  brand={<span>Nom du Support</span>}
  renderLink={(props) => <Link {...props} />}
  sections={[
    { links: [{ label: 'Leads', href: '/leads', icon: <Users />, current: true }] },
    { label: 'Réglages', links: [{ label: 'Équipe', href: '/equipe', icon: <UserCog /> }] },
  ]}
  footer={<UserMenu name={nom} detail={email} theme={theme} onSignOut={sortir} />}
/>
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `brand` | `ReactNode` | exigé | le nom ou le logo du Support |
| `sections` | `{ label?, links: { label, href, icon?, current?, count? }[] }[]` | exigé | la navigation ; `count` montre ce qui attend, rien à zéro |
| `footer` | `ReactNode` | — | le Menu de l'utilisateur |
| `label` | `string` | `'Navigation principale'` | le nom de la navigation |
| `renderLink` | `(props) => ReactElement` | un `<a>` | le lien du framework |
| `openLabel`, `closeLabel` | `string` | « Ouvrir la navigation », « Fermer la navigation » | les boutons du Panneau mobile |
