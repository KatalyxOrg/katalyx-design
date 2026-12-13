# Les Composants Produit sont une bibliothèque partagée, écrite à la main et partant du natif

Les SaaS issus du starter (kstart, parkour, katapulse) recopient chacun leurs composants `ui/`, écrits à la main sans aucune bibliothèque. Ces copies dérivent déjà. kstart a corrigé la navigation au clavier des onglets, et ni parkour ni le starter n'ont reçu la correction. katapulse a réécrit chaque fichier commun.

**Les Composants React de Produit forment une bibliothèque partagée**, livrée par l'export `@katalyx/design/react` sous la version unique de l'ADR 0006. Les Supports n'ont plus de `ui/` à eux. Une correction se propage par la montée de version que le Support tire.

**Ils restent écrits à la main et partent du natif** : `<dialog>`, `<select>`, l'API `popover`, `<details>`. Quand le natif ne couvre pas un widget (combobox, menu au clavier), on prend la primitive de **Base UI**, et aucune autre bibliothèque headless.

Décidé au ticket [Base de composants Produit](https://github.com/KatalyxOrg/katalyx-design/issues/11).

## Ce qui en découle

- **Le style est écrit en classes Tailwind** dans le code des Composants. Chaque Support ajoute une ligne `@source` vers le paquet, et le starter la porte d'office.
- **`className` ne sert qu'à la mise en page** (marges, largeur, placement dans une grille), fusionné par tailwind-merge. Les variantes passent par des props typées. Changer une couleur, un rayon ou une typographie par `className` est Reflex et demande une Levée. Toucher à l'orange ou à une Signature est Floor.
- **Dépendances** : `react`, `react-dom`, sonner et Lucide sont des peer dependencies. Le paquet livre le `Toaster` déjà stylé. Lucide est le jeu d'icônes de Produit, pas encore celui du Socle. Le paquet ne dépend jamais de Next : un lien reçoit son élément par une prop `render`.
- **Les tests vivent dans katalyx-design** : Vitest avec Testing Library, une vérification axe par Composant, et un test au clavier pour chaque widget interactif.
- **Flutter garde Material 3 comme base.** `katalyx_design` livre le thème complet : `ColorScheme`, `TextTheme`, `ThemeExtension` et les surcharges des widgets Material (ce que fait aujourd'hui `kpartners/lib/themes/theme.dart`). kataftools reste une boîte à outils fonctionnelle, sans Fiche : elle lit le thème et ne porte aucune couleur en dur.
- **La Fiche et l'implémentation ne naissent pas au même moment** (précision de l'ADR 0003). La Fiche d'un Composant naît au deuxième Support de sa Déclinaison, quelle que soit la plateforme. Son implémentation naît au deuxième Support de sa plateforme : avant cela, le code reste dans l'unique Support qui l'a, et il suit la Fiche. kpartners étant la seule app Flutter dotée d'une interface, `katalyx_design` n'a aucun Composant Flutter pour l'instant.

## Pistes écartées

- **shadcn/ui** : son rendu est précisément le « slop » que le design system veut quitter, et il ne nous éviterait pas la copie par Support.
- **Une bibliothèque headless pour tout** (Base UI ou Radix) : le natif couvre déjà le dialog et le select de la lignée actuelle, et ses trous se corrigent sans tout reprendre.
- **React Aria** : la plus rigoureuse, mais plus lourde et plus verbeuse que Base UI pour les quelques widgets concernés.
- **Radix** : son développement ralentit au profit de Base UI.
- **Une recette recopiée dans chaque SaaS**, avec une implémentation de référence dans le design system : c'est la dérive qu'on observe déjà.
- **Des classes CSS maison ou des CSS modules** : tous les SaaS sont en Tailwind v4 et le paquet livre déjà son `@theme`, donc un second idiome n'apporterait rien.
