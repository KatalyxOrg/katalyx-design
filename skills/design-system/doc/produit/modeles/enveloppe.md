---
nom: Enveloppe
orange: —
statut: Prête
resume: La coquille de tout Support Produit, la Barre latérale en Aplat à gauche et la page à droite.
---

# Enveloppe

## Problème et usage

Chaque Support Produit recodait sa coquille : une barre latérale dans les uns, une barre d'en-tête dans les autres, un `<Toaster>` recopié dans chaque layout, un choix du thème absent. L'Enveloppe fixe la coquille commune (ADR 0005, 0011, 0013) : un Support s'y reconnaît d'un coup d'œil, et une personne qui passe d'un Support à l'autre retrouve sa navigation au même endroit.

Elle enveloppe toutes les pages d'un Support une fois connecté ; l'[Écran d'accès](ecran-d-acces.md) reste hors de l'Enveloppe. Le paquet ne livre aucun code de Modèle : l'Enveloppe s'assemble dans le layout du Support, avec les Composants de `@katalyx/design/react`.

## Composition

- [Barre latérale](../composants/barre-laterale.md) : le nom du Support, la navigation, en Aplat.
- [Menu de l'utilisateur](../composants/menu-de-l-utilisateur.md) au pied de la Barre latérale, avec le [Choix du thème](../composants/choix-du-theme.md).
- [En-tête de page](../composants/en-tete-de-page.md) en haut de chaque page.
- [Annonce](../composants/annonce.md) : le `<Toaster>`, posé une fois dans le layout.
- Un lien d'évitement « Aller au contenu », le premier élément focalisable.

## Disposition

- **Grand écran** (`lg`, 1024 px et plus) : une grille de deux colonnes, la Barre latérale (240 px, toute la hauteur, fixe au défilement) et `<main>`, avec un retrait `espace-6` sur les côtés et `espace-5` en haut. Les blocs de la page s'empilent avec un écart `espace-5`.
- **Mobile** : la Barre latérale devient une barre d'en-tête en Aplat, collée en haut ; sa navigation s'ouvre dans un Panneau modal à gauche.
- Le fond de la page est `fond` ; les blocs posés dessus (Table, Carte) sont sur `surface`.

## Comportement

- La route désigne le lien courant de la Barre latérale (`current`) et le titre de l'En-tête de page.
- Le thème est lu côté serveur dans le cookie (`themeFromCookies`), posé sur `<html>` (`themeAttributes`) et passé au Menu de l'utilisateur : la page arrive dans le bon thème.
- Le chargement d'une page passe par des [Squelettes](../composants/squelette.md) à la place de son contenu ; la Barre latérale ne charge pas.

## Accessibilité

- Repères : la Barre latérale est le `<header>` (`banner`) et porte le `<nav>` ; la page est dans `<main id="contenu">`, cible du lien d'évitement.
- Un seul `h1` par page, porté par l'En-tête de page.
- Ordre du focus : le lien d'évitement, la navigation, le Menu de l'utilisateur, puis la page.
- `<html lang="fr">`.

## Exemple

L'exemple assemblé est `planches/demonstration/enveloppe.exemple.tsx` (la page Préférences) : il est monté par la page de démonstration des Planches, capturé en clair, en sombre et sur mobile, et vérifie que `tailwind.css` seul suffit au Support.

<!-- exemple enveloppe:preferences -->

```tsx
<div className="min-h-dvh bg-fond text-texte lg:grid lg:grid-cols-[240px_1fr]">
  <a href="#contenu" className="sr-only focus:not-sr-only">Aller au contenu</a>
  <Sidebar brand="Nom du Support" sections={sections} renderLink={(p) => <Link {...p} />}
    footer={<UserMenu name={nom} detail={email} theme={theme} onSignOut={sortir} />} />
  <main id="contenu" tabIndex={-1} className="flex min-w-0 flex-col gap-5 px-6 py-5">
    {children}
  </main>
  <Toaster />
</div>
```

## À faire / À éviter

- **À faire** · Reflex · relecture : le Choix du thème dans le Menu de l'utilisateur, au pied de la Barre latérale.
- **À éviter** · Reflex · relecture : une barre d'en-tête horizontale avec un menu en haut à droite à la place de la Barre latérale.
- **À faire** · Reflex · relecture : un seul `<Toaster>`, celui du paquet, dans le layout.
- **À éviter** · Floor · relecture `temps-fort-unique` : un Temps fort dans un Support Produit (un bandeau orange, un dégradé d'accueil).
- **À éviter** · Reflex · relecture : une Enveloppe livrée en code par le paquet ou recopiée d'un Support à l'autre sans la Fiche.
