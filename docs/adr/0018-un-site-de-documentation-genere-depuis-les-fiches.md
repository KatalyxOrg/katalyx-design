# Un site de documentation généré depuis les Fiches, qui ajoute la mise en scène et jamais un second texte

Le design system ne se lisait bien que par un Agent. Une personne qui voulait savoir comment poser un Bouton ou quelle couleur prendre ouvrait des fichiers Markdown sur GitHub : rien ne s'y voit, l'outillage (identifiants de lint, provenance `ED:l.N`, sections « Tranché ») passe devant, et le dépôt parle d'abord de l'usine ([#117](https://github.com/KatalyxOrg/katalyx-design/issues/117)).

**Un site de documentation, sur `design.katalyx.fr`, est généré depuis les Fiches du même commit.** Il est dans ce dépôt, dans l'usine (`site/`), en paquet privé du workspace, jamais publié sur npm (ADR 0014). C'est un export statique de Next.js (App Router, TypeScript), servi par GitHub Pages. Il ne montre qu'une version, la dernière release, que le workflow `publier` déploie au tag `vX.Y.Z` ; une pré-version ne déploie pas. Un Support resté sur une ancienne version lit la doc de sa version dans son skill (ADR 0006). Le site est en français, sans mesure d'audience ni cookie.

**Le site précise l'ADR 0003 : le même texte sert à la personne et à l'Agent ; le site ajoute la mise en scène, jamais un second texte.** Un module de lecture de Fiche (`site/lib/fiche.ts`) prend une Fiche et rend un modèle de page, et les pages ne lisent jamais le Markdown elles-mêmes. Il découpe les rubriques en blocs typés, extrait les règles en données (sorte, niveau, vérificateurs, identifiant), lit les tableaux de jetons avec leur famille, et réécrit les liens : une Fiche vers sa page, le reste vers GitHub, au tag de la version. Il masque au lecteur l'histoire des arbitrages, que la Fiche source garde : les sous-titres « Tranché » et « Ce qui a été écarté », les colonnes « Écartée », « Provenance », « Autre option » et « Relevés repris », et les renvois aux prototypes de direction. Le Glossaire du site est celui du dépôt. Le texte des Fiches ne change pas pour le site, sinon par les balises d'exemple, invisibles au lecteur de GitHub et à l'Agent.

**Le site est un Support Éditorial web, le deuxième après katalyx.fr.** Il importe le pont `tailwind-editorial.css`, reste en clair, et passe `design:check` en Déclinaison Éditorial. Les rôles d'Éditorial et de Produit portant les mêmes noms avec des valeurs différentes, les exemples des Composants Produit se montent dans des cadres isolés, sur une racine qui importe la feuille Produit.

**La forme des pages vient d'un prototype jetable** de trois variantes (branche `proto/site-humain`) : la barre de tête claire, l'arbre de toutes les Fiches à gauche et « Sur cette page » à droite, une colonne de lecture, les règles Floor de la Fiche résumées dans un Aplat « Ce qui ne se négocie pas » (seul Aplat de la page), les rubriques numérotées et toutes ouvertes, et les niveaux en pastilles à leur nom du Glossaire (Floor, Reflex, Finish), leur définition au survol.

**`pnpm verifier` construit le site et le vérifie** (`pnpm site:verifier`) : `design:check`, puis Playwright et axe sur le site construit. Chaque Fiche de l'inventaire a sa page, aucun lien interne n'est mort, ancre comprise, et axe ne trouve rien sur les pages types. La recherche est Pagefind, indexée au build et lue dans le navigateur.

Décidé à la spec [Un site de documentation humain du design system](https://github.com/KatalyxOrg/katalyx-design/issues/117).

## Pistes écartées

- **Astro, Starlight ou Docusaurus** : les Composants Produit sont en React et se montent dans Next sans mécanique d'îlots ; Next est la pile de katalyx.fr ; un thème clé en main contredirait le design system qu'il documente.
- **Un second texte écrit pour le site** : deux textes divergent, et l'Agent et la personne ne liraient plus la même règle.
- **Une doc par version, avec un sélecteur, et un aperçu par PR** : la version du skill suffit à un Support resté en arrière.
- **Des niveaux traduits (Bloquant, Par défaut, Soin)** : ils feraient deux vocabulaires.
- **Des rubriques repliées, un établi collant à droite, une barre de tête en Aplat** : ils volent la lecture ou la largeur.
- **Une recherche hébergée** : un service extérieur, et un traceur, pour un site statique.

## Conséquences

- Une Fiche et son rendu changent dans la même PR ; une Fiche que le module ne sait pas lire fait échouer les tests.
- Les identifiants de lint, les vérificateurs et la provenance restent dans la Fiche source, à un lien « Lire la Fiche source sur GitHub » de chaque page.
- Le README du dépôt, réécrit pour une personne, renvoie vers le site ; CLAUDE.md, AGENTS.md et le skill `design-system` ne changent pas.
- Une Fiche appelle ses exemples par des Balises d'exemple ; les Scènes vivent dans les Planches (et dans les exemples des Modèles de la page de démonstration), que les captures et le site montent tous deux ([#119](https://github.com/KatalyxOrg/katalyx-design/issues/119)). Les cadres Produit sont des pages statiques à part, construites comme les Planches (esbuild et Tailwind) avant `next build` : une page par exemple, `/cadres/produit/<composant>/<scène>/<thème>/`, dont le contenu est rendu à la construction puis repris par le script, pour que l'exemple se lise sans JavaScript. La feuille Éditoriale des pages ne les atteint jamais.
- Une Fiche Éditoriale cite des Fragments : un fichier par Fiche dans `site/fragments/`, rendus dans des cadres Éditoriaux construits de même, une page par exemple et par rendu sous `/cadres/editorial/`, avec la feuille que `katalyx-doc` injecte, lue dans le rendu écran, A4 ou diapositive que la Fiche déclare ; le rendu web n'est pas montré, faute de Composants livrés (ADR 0016, 0017). L'Ouverture de page, qui ne vit que sur le web, est illustrée par l'Accueil du site, qui l'emploie. La page d'un Composant ou d'un Modèle Éditorial renvoie au document d'exemple de chaque Forme qui l'emploie, servi avec la même feuille ([#120](https://github.com/KatalyxOrg/katalyx-design/issues/120)).

## Amendement : le rendu web se montre

Un Fragment peut déclarer le rendu `web`. Son balisage est alors écrit en classes du pont, comme un site l'écrirait, et rendu avec la feuille d'un Support Éditorial web (`site/cadres/web.css`) au lieu de celle de `katalyx-doc`. Il se montre sur écran large et sur écran étroit. Aucun Composant n'est livré pour autant : l'ADR 0017 tient. L'Accueil du site illustre désormais la variante sobre de l'Ouverture de page.

Décidé à la spec [La direction D sur le web](https://github.com/KatalyxOrg/katalyx-design/issues/149) ([ADR 0023](0023-la-direction-d-sur-le-web.md)).
