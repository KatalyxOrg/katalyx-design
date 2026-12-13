# La chaîne de génération lit la source avec le parser Terrazzo et écrit chaque sortie avec un émetteur maison

La source des jetons est en DTCG 2025.10, avec un resolver à deux modifiers, `declinaison` et `theme`. Aucun outil ne produit d'un bloc toutes les sorties dont nous avons besoin : les variables CSS, le `@theme` de Tailwind v4, un CSS Éditorial autonome pour l'impression et, plus tard, le thème Flutter. Style Dictionary v5 ne lit pas le resolver. Les plugins Terrazzo exigent un gabarit `@tz` par Déclinaison et une double déclaration des permutations, et ils suivent une API qui change à chaque mineure, avec une 3.0 cassante annoncée.

**La chaîne n'emprunte à Terrazzo que `@terrazzo/parser`** (`parse` et `resolver.apply`), épinglé à une version exacte. **Chaque sortie est une fonction TypeScript maison**, copiée de la chaîne de Kather (`kather/packages/design/src/chaine/`) puis adaptée. On ne crée aucun paquet partagé avec Kather, qui reste hors périmètre. Kather a ce modèle en production : environ 650 lignes de chaîne et 500 de tests.

Décidé au ticket [Chaîne de génération : plugins Terrazzo, ou parser et émetteurs maison](https://github.com/KatalyxOrg/katalyx-design/issues/19). Entrée : le rapport `docs/research/jetons.md` de la branche `research/jetons`.

## Ce que fait la chaîne

- **Lire, contrôler, émettre.** Le schéma et le cache des permutations sont ceux de Kather. Si un contrôle échoue, rien n'est écrit. Les contrôles sont le nommage, la `$description`, `usage` / `eviter` sur les rôles, une valeur sombre écrite à la main pour chaque rôle de Produit, et les paires de contraste WCAG. L'extension propriétaire s'appelle `fr.katalyx.design`.
- **Un seul resolver** : le set du Socle, puis `declinaison`, puis `theme`. La permutation (Éditorial, sombre) n'a pas de sens (ADR 0002) : une liste écrite dans la chaîne l'exclut, et elle n'est jamais émise.
- **Les couleurs** sont écrites en `srgb` avec le champ `hex`, qui porte la valeur décidée dans les ADR. Toutes les sorties sont en hex. Le calcul OKLCH de la rampe est expliqué dans la Fiche, mais il ne fait pas foi.
- **Les variables CSS** sont préfixées par `--k-`. Pour Produit, la chaîne écrit `:root` en clair, puis seulement ce qui change en sombre.
- **Le `@theme` Tailwind v4** est un pont `@theme inline` vers les variables `--k-*`. Il vide les namespaces par défaut (`--color-*: initial`…), et le sombre passe par les variables, jamais par `@variant dark`.
- **`editorial.css`** est autonome : les variables d'Éditorial en clair, et les `@font-face` des instances statiques prises dans le dossier d'assets. Le même fichier sert à l'écran et à l'impression. La chaîne n'y écrit ni `@page` ni mise en page, qui appartiennent à `katalyx-doc`.
- **La doc** : les colonnes de valeurs des Fiches de Fondation sont réécrites entre les balises `<!-- jetons:debut … -->` et `<!-- jetons:fin -->`, et les colonnes rédigées ne sont pas touchées. La copie de `docs/design-system/` dans le skill `design-system` est une étape de la même commande.
- **Les polices** passent par un script séparé, `polices`, en fontTools (Python). Il part des TTF variables versionnés, et ses sorties le sont aussi : les woff2 variables et les instances statiques. On ne le relance que lorsqu'une police source change.
- **Le test de dérive** régénère tout en mémoire et compare le résultat aux fichiers versionnés. Pour les polices, il ne relance pas fontTools : il vérifie un manifeste d'empreintes.
- **L'environnement** : Node 24, qui exécute le TypeScript directement, avec pnpm et Vitest. La commande est `pnpm design:tokens`.

## Pistes écartées

- **Les plugins Terrazzo `css` et `tailwind`** : un gabarit à maintenir par Déclinaison, chaque permutation déclarée deux fois, et trois plugins qui changent à chaque mineure.
- **Style Dictionary v5** : il ne lit pas le resolver (issue #1590), donc les permutations seraient déclarées une seconde fois dans sa config. Sa sortie Flutter se limite à des constantes.
- **Un générateur Dart** (`dtcg_theme`…) : il n'a pas de sortie web, et sa lecture du resolver n'est pas établie.
- **Un script sans parser** : il faudrait réécrire les alias, `$ref`, `$extends` et l'algorithme du resolver.
- **Un resolver par Déclinaison** : le sombre ne vaut que pour Produit, et exclure une seule permutation suffit.
- **Des couleurs en oklch dans les sorties** : les moteurs PDF autres que Chrome n'ont pas été vérifiés, et les valeurs décidées sont en hex.
- **Les valeurs écrites dans `@theme`, avec `@variant dark`** : la bascule de thème dépendrait de Tailwind et non plus des seules variables.

## Conséquences

- **La correspondance entre les rôles Katalyx et ceux de Material vivra dans l'émetteur Dart**, pas dans la source : Material est une affaire de plateforme. On ne nomme pas non plus les rôles de Produit d'après Material. Cet émetteur naîtra avec le paquet `katalyx_design`, quand kpartners en sera le Pilote (ADR 0007). La v1 n'en a pas.
- La détection des glyphes manquants, comme « ≈ » absent de Bricolage Grotesque, et le choix du sous-ensemble des polices relèvent de la chaîne de production des documents Éditoriaux.
- La montée de version de Terrazzo se limite au parser.
