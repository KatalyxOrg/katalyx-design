# Format des jetons et chaîne de génération (décembre 2026)

Recherche du ticket [#4](https://github.com/KatalyxOrg/katalyx-design/issues/4). Elle pose les options et leurs compromis, sans trancher : la décision revient à un ticket ultérieur. Faits vérifiés le 13/12/2026 sur les sources primaires citées. **[non vérifié]** marque ce qui n'a pas pu être confirmé.

## En bref

- **Le format source n'est pas en concurrence.** DTCG 2025.10 est la seule version stable du format (Format, Color et Resolver publiés ensemble le 28/10/2025). Kather l'emploie déjà, et chaque outil sérieux le lit.
- **Aucun outil ne couvre les quatre cibles d'un bloc.** Terrazzo sort proprement le CSS et le `@theme` Tailwind v4 depuis un resolver DTCG, mais n'a pas de sortie Flutter. Style Dictionary v5 a une sortie Flutter, mais seulement en constantes, et ne lit pas le resolver.
- **Aucun générateur maintenu ne lit un resolver DTCG 2025.10 et produit un `ColorScheme` / `ThemeData` Material 3.** La sortie Flutter sera donc écrite par Katalyx, quelle que soit l'option retenue.
- **Le CSS autonome pour l'impression ne peut pas venir de la sortie Tailwind** : `@theme` n'existe qu'après compilation par Tailwind. Il vient d'une sortie CSS brute.
- **Déclinaisons et thème sombre s'expriment en deux modifiers DTCG** (`declinaison` et `theme`), soit quatre permutations. La Déclinaison se choisit au build, le thème au build ou à l'exécution selon le Support.
- **Kather prouve la voie « parser Terrazzo + émetteurs maison »** : environ 650 lignes de chaîne, plus les tests. Pour la reprendre, il faut la sortir de Kather, la paramétrer, et lui ajouter trois sorties : `@theme`, impression et Dart.

## 1. Le format source : DTCG 2025.10

Sources : [index des rapports](https://www.designtokens.org/technical-reports/), [Format](https://www.designtokens.org/TR/2025.10/format/), [Color](https://www.designtokens.org/TR/2025.10/color/), [Resolver](https://www.designtokens.org/TR/2025.10/resolver/).

- **Statut**
  - 2025.10 est la seule version marquée « Stable », publiée le 28/10/2025. Il n'y a rien de plus récent.
  - Ses trois modules sont des *Final Community Group Reports*, publiés comme *Candidate Recommendation* et « considérés stables ». Ce ne sont pas des standards W3C.
  - Un brouillon du Resolver daté du 08/09/2026 ([drafts/resolver](https://www.designtokens.org/TR/drafts/resolver/)) ne fait que lever une contradiction MAY/MUST sur les JSON Pointer (commit #442). Le dernier push sur le [dépôt](https://github.com/design-tokens/community-group/commits/main) date du 01/11/2026.
- **Format**
  - Types primitifs : `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier` et `number`.
  - Types composites : `strokeStyle`, `border`, `transition`, `shadow`, `gradient` et `typography`.
  - `dimension` s'écrit `{ value, unit }`, en `px` ou en `rem` seulement.
  - `typography` regroupe `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing` et `lineHeight`. `lineHeight` est un multiplicateur ; l'issue 102 reste ouverte sur ce point.
  - Les alias s'écrivent `{a.b}`, et `$ref` (JSON Pointer) est aussi pris en charge. Le format ajoute `$extends` et `$root`. Les extensions propriétaires vont dans `$extensions`, comme `fr.katalyx.kather` chez Kather.
- **Color**
  - Une couleur s'écrit `{ colorSpace, components, alpha?, hex? }`. Il y a 14 espaces, dont `srgb` et `oklch`. Le champ `hex` sert de repli sRGB.
- **Resolver**
  - Un fichier `version: "2025.10"` déclare des `sets`, des `modifiers` et un `resolutionOrder` obligatoire.
  - Chaque modifier a des `contexts`, chacun une liste de sources, et un `default` facultatif.
  - L'entrée est un objet `{ modifier: "contexte" }`. Les sources sont appliquées dans l'ordre (la dernière gagne), puis les alias sont résolus.
  - Le nombre de permutations est le produit du nombre de contextes de chaque modifier.
  - Un modifier peut référencer un set, mais pas un autre modifier.

## 2. Les chaînes candidates

### A. Terrazzo, plugins officiels

Sources : [terrazzo.app](https://terrazzo.app), [dépôt](https://github.com/terrazzoapp/terrazzo), registre npm.

- **Versions** : `@terrazzo/cli` et `@terrazzo/parser` en 2.11.0 (27/11/2026), avec les plugins `css`, `tailwind`, `sass`, `js`, `css-in-js` et `vanilla-extract` dans la même version.
- **Plugins expérimentaux** : `plugin-swift` 0.3.4 et `plugin-android` 0.1.0, ce dernier pour Jetpack Compose.
- **Pas de plugin Flutter ni Dart** : ni dans le dépôt, ni sur npm (`@terrazzo/plugin-flutter` renvoie 404), ni parmi les plugins tiers recensés.
- **DTCG** :
  - la v2 (2.0.0 le 17/03/2026) suit la sortie stable de DTCG, et lit le Resolver 2025.10 ([guide des resolvers](https://terrazzo.app/docs/guides/resolvers)) ;
  - le guide recommande des modifiers **orthogonaux**, c'est-à-dire qui ne touchent pas les mêmes jetons ;
  - Terrazzo ajoute aussi les types hors spec `boolean`, `string` et `link`.
- **`plugin-css`** ([doc](https://terrazzo.app/docs/integrations/css)) :
  - L'option `permutations` associe chaque entrée du resolver à l'enveloppe qu'on écrit soi-même : `:root`, `[data-theme="sombre"]` ou `@media (prefers-color-scheme: dark) { … }`. Toutes les permutations vont dans un seul fichier.
  - Les alias sortent en `var(--x)`. Quand une valeur de base change dans une permutation, ses alias sont redéclarés.
  - Le plugin n'émet pas de `light-dark()`.
  - Les couleurs hors sRGB (oklch, P3) sortent avec un repli et des blocs `@media (color-gamut: …)`. `legacyHex` force l'hex.
  - L'ancienne API (`modeSelectors`…) est dépréciée et sera retirée en 3.0.
- **`plugin-tailwind`** ([doc](https://terrazzo.app/docs/integrations/tailwind)) :
  - On écrit un gabarit CSS : `@import "tailwindcss"`, `@theme { @tz (theme: "clair"); }`, `@variant dark { @tz (theme: "sombre"); }`.
  - L'option `theme` associe des motifs de jetons aux namespaces Tailwind, par exemple `color: ["couleur.**"]`.
  - Les typographies composites s'éclatent en `--text-x`, `--text-x--line-height`, etc.
  - Le plugin exige `plugin-css`, et chaque `@tz` doit aussi être déclaré dans ses `permutations`.
- **Flutter** : il faut écrire un plugin maison avec l'[API des plugins](https://terrazzo.app/docs/reference/plugin-api) (`getTransforms({ input })` par permutation). Autre voie : lire les valeurs résolues par `plugin-js` (`resolver.apply(...)`) depuis un script. Ces deux voies sont des déductions de la doc, pas des usages documentés.
- **Santé du projet** :
  - environ une version mineure par mois en 2026, 59 commits sur main en six mois, 510 étoiles ;
  - un mainteneur principal : `drwpow` (Drew Powers) a fait 606 commits, le suivant 21 ;
  - Drew Powers est aussi éditeur du module Resolver de DTCG.

### B. `@terrazzo/parser` et émetteurs maison (le modèle Kather)

- Terrazzo ne sert qu'à lire, valider, appliquer les modifiers et résoudre les alias. Chaque sortie est une fonction TypeScript qui écrit le texte de sa cible.
- C'est ce que fait Kather (voir la section 6). Les plugins officiels n'y sont pas utilisés.
- Avec cette option, les quatre sorties (CSS, `@theme`, impression, Dart) sont maison. On ne dépend de Terrazzo que pour son parser, l'API la plus stable du projet.

### C. Style Dictionary v5

Sources : [styledictionary.com](https://styledictionary.com), [dépôt](https://github.com/style-dictionary/style-dictionary), [issue #1590](https://github.com/style-dictionary/style-dictionary/issues/1590).

- **Versions et activité** :
  - v5.8.0 (03/11/2026) ; la dernière v4 est la 4.4.0 (avril 2025) ;
  - un mainteneur actif (`jorenbroekema`), 47 commits en six mois, 4 939 étoiles.
- **DTCG** : la prise en charge de 2025.10 est « pas encore complète » ([page DTCG](https://styledictionary.com/info/dtcg/)).
  - Fait : les couleurs en objets (5.3.0, les 14 espaces), les dimensions (5.4.0), les durées (5.7.0) et la bordure / l'ombre.
  - En cours : le dégradé.
  - **Pas commencé : les resolvers.** L'issue #1590, ouverte, en discute la conception (août–octobre 2026), sans rien de publié.
- **Thèmes** :
  - un build par combinaison, chacun avec ses `source` / `include`, sur le modèle de l'[exemple multi-marque](https://github.com/style-dictionary/style-dictionary/tree/main/examples/advanced/multi-brand-multi-platform) ;
  - le fichier resolver ne peut pas être la source, et les permutations se déclarent à la main dans la config ;
  - `@tokens-studio/sd-transforms` (2.0.3, aucune version depuis le 10/12/2025) n'a d'intérêt que pour des jetons issus de Tokens Studio.
- **Sorties** :
  - `css/variables`, avec `selector` et `outputReferences`. Par défaut (`false`), il écrit des valeurs résolues, sans `var()`.
  - `flutter/class.dart` (groupe `flutter`) écrit une classe de `static const` (`Color(0x…)`, des doubles), **sans `ThemeData`, `ColorScheme`, `TextTheme` ni `ThemeExtension`** ([formats prédéfinis](https://styledictionary.com/reference/hooks/formats/predefined/)).
  - **Pas de format Tailwind v4.** Le seul exemple officiel vise les presets de Tailwind v3. Un `@theme` demande un format maison ; `css/variables` avec `selector: '@theme'` pourrait suffire **[non vérifié]**.

### D. Générateurs côté Dart (pub.dev)

Relevé de pub.dev et GitHub. Aucun ne lit le fichier resolver DTCG.

| Paquet | Dernière version | Entrée | Sortie | Signal |
|---|---|---|---|---|
| [dtcg_theme](https://pub.dev/packages/dtcg_theme) | 0.7.1, 31/08/2026 | DTCG (couleurs 2025.10), Figma, Tokens Studio | `ThemeExtension` par mode, `ColorScheme` et `TextTheme` en option, contrôle de contraste | 0 étoile, un auteur, environ 300 téléchargements par mois ; modes par sa propre config, resolver **[non vérifié]** |
| [figma_tokens_gen](https://pub.dev/packages/figma_tokens_gen) | 1.3.1, 08/12/2026 | JSON Figma / Tokens Studio | constantes, `ThemeExtension` | actif, confidentiel |
| [figma_tokens_builder](https://pub.dev/packages/figma_tokens_builder) | 0.2.0+4, 25/11/2026 | export Figma Variables | `ThemeExtension` par mode (build_runner) | confidentiel |
| [design_tokens_builder](https://pub.dev/packages/design_tokens_builder) | 0.2.0+1, **26/05/2023** | Tokens Studio | `ThemeData`, `ColorScheme`, `TextTheme`, extensions | aucune version depuis 2023 |
| [figma2flutter](https://pub.dev/packages/figma2flutter) | 0.3.1-alpha, 10/02/2025 | Tokens Studio, sRGB seulement | code Flutter, `TextTheme` M3 encore prévu | alpha |
| [w3c_dtcg_format](https://pub.dev/packages/w3c_dtcg_format) | 1.0.0, 31/10/2026 | DTCG 2025.10, Format et Color | modèle Dart seulement | bibliothèque de lecture, sans resolver |

### E. Script entièrement maison, sans parser

- On lit le JSON soi-même. Il faut alors réimplémenter les alias, `$ref`, `$extends` et l'algorithme du resolver, c'est-à-dire ce que `@terrazzo/parser` fait déjà.
- Rien ne l'interdit, mais l'option ne gagne rien sur B et coûte la conformité à la spec.

## 3. Comment chaque cible est produite

### Variables CSS (Next 16)

- **A** : `plugin-css`, avec une permutation par enveloppe :
  - `:root` pour le clair ;
  - `[data-theme="sombre"]` et/ou `@media (prefers-color-scheme: dark)` pour le sombre.
- **B** : un émetteur comme `tokensCss` de Kather. Il écrit `:root`, puis `[data-theme="sombre"]` ne redéclare que ce qui change.
- **C** : un build `css/variables` par thème, chacun avec son `selector`.

### `@theme` Tailwind v4

Sources : [doc `@theme`](https://tailwindcss.com/docs/theme) et [mode sombre](https://tailwindcss.com/docs/dark-mode). Tailwind est en 4.3.5 (06/11/2026).

- **Ce qu'offre Tailwind**
  - Namespaces : `--color-*`, `--font-*`, `--text-*` (avec `--text-x--line-height`…), `--font-weight-*`, `--tracking-*`, `--leading-*`, `--spacing`, `--radius-*`, `--shadow-*`, `--ease-*`, `--breakpoint-*`, etc.
  - `--color-*: initial` vide un namespace, et `--*: initial` vide tout le thème par défaut.
  - `@theme` doit rester au premier niveau : on ne l'imbrique pas dans un sélecteur ni dans une media query.
  - `@theme inline` sert quand une variable en référence une autre. C'est le schéma du thème à l'exécution : `@theme inline { --color-fond: var(--k-fond); }`, avec les valeurs posées dans `:root` / `[data-theme]`.
  - `@theme static` émet toutes les variables, y compris celles qu'aucune classe n'utilise.
  - Mode sombre : par défaut, `prefers-color-scheme`. On le surcharge avec `@custom-variant dark (&:where([data-theme=sombre], [data-theme=sombre] *));`.
- **Deux façons de faire**
  1. **Pont `@theme inline` statique**, ce que font déjà katalyx-site, kstart et parkour à la main. La chaîne écrit les variables CSS (ci-dessus) et un second fichier `@theme inline` qui associe chaque rôle à son namespace. Le sombre passe par les variables, sans `@variant`. C'est faisable en A (`plugin-tailwind` sur une seule permutation, ou un petit émetteur), en B (un émetteur de quelques dizaines de lignes) ou en C (un format maison).
  2. **Gabarit `plugin-tailwind`** (A seulement). Les valeurs de chaque permutation sont injectées dans `@theme` et `@variant dark`. L'outil est plus intégré, mais il faut maintenir un gabarit par Déclinaison, et la double déclaration exigée par `plugin-css`.
- **Le préfixe** : les namespaces imposent les noms Tailwind (`--color-…`). Le nom du rôle (`fond-surface`) devient le suffixe : `bg-fond-surface`.

### CSS autonome pour l'impression (mémos, programmes, slides)

- Le consommateur n'a pas de build. Il lui faut un fichier `.css` (ou un `<style>` en ligne, comme dans les mémos) qui se suffit à lui-même.
- **Ce qu'on peut utiliser**
  - **Pas la sortie Tailwind** : `@theme` n'a de sens qu'une fois compilé par Tailwind ([doc](https://tailwindcss.com/docs/theme)).
  - **A** : `plugin-css` avec une permutation `{ declinaison: "editorial", theme: "clair" }` sous `:root`. Les `var()` d'alias pointent dans le même fichier, qui reste donc autonome. Pour un second fichier avec son propre nom, il faut sans doute une seconde instance du plugin **[non documenté]**.
  - **B** : un émetteur dédié, qui peut aussi poser `@page { size: A4 }`, les marges et les polices locales, ou écrire des valeurs résolues.
  - **C** : `css/variables`, avec des valeurs résolues par défaut.
- **Le sombre à l'impression** : les mémos ont aujourd'hui un thème sombre à l'écran. Une sortie d'impression gagnerait à forcer le clair, ou à n'émettre le sombre que sous `@media screen`. C'est à décider au ticket du thème sombre.
- **Les couleurs** : rester en sRGB hex, ou garder `legacyHex` et le champ `hex` de DTCG, évite toute question sur les moteurs PDF. Chrome headless, qui produit les formations, lit oklch **[non vérifié ici]** ; les autres moteurs ne sont pas vérifiés.

### Thème Flutter Material 3

Sources : [ColorScheme](https://api.flutter.dev/flutter/material/ColorScheme-class.html), [useMaterial3](https://api.flutter.dev/flutter/material/ThemeData/useMaterial3.html), [ThemeExtension](https://api.flutter.dev/flutter/material/ThemeExtension-class.html), [TextTheme](https://api.flutter.dev/flutter/material/TextTheme-class.html). Flutter stable est en 3.50.3 (10/12/2026).

- **Ce qu'attend Flutter**
  - `useMaterial3` vaut `true` par défaut ; c'est un drapeau provisoire, appelé à disparaître.
  - `ColorScheme(...)` exige `brightness`, `primary`, `onPrimary`, `secondary`, `onSecondary`, `error`, `onError`, `surface` et `onSurface`. Les autres rôles sont facultatifs : les `*Container`, `*Fixed*`, `surfaceDim|Bright`, `surfaceContainerLowest…Highest`, `outline*`, `inverse*`, `scrim`, `shadow` et `surfaceTint`.
  - `background`, `onBackground` et `surfaceVariant` sont dépréciés.
  - `ColorScheme.fromSeed` calcule toute la palette à partir d'une couleur. Il ne garde donc pas les valeurs exactes des jetons, ni les valeurs sombres écrites à la main.
  - Les jetons qui ne sont pas des rôles Material (espacements, rayons, couleurs de retour, rôles propres à Katalyx) vont dans une `ThemeExtension`, enregistrée par `ThemeData(extensions: [...])` et lue par `Theme.of(context).extension<T>()`.
  - `TextTheme` a quinze styles, de `displayLarge` à `labelSmall`.
- **Ce que la chaîne doit écrire** (dans toutes les options) :
  - un fichier Dart avec deux `ColorScheme` explicites, clair et sombre, de la Déclinaison Produit ;
  - un `TextTheme` ;
  - une `ThemeExtension` pour le reste.
  - kpartners fait déjà cela à la main : `lib/themes/theme.dart` (deux `ColorScheme` explicites) et `tokens.dart` (`KSpacing`, `KRadii`).
- **La correspondance des rôles** :
  - Les rôles Katalyx (`fond`, `texte-discret`…) ne sont pas ceux de Material (`surface`, `onSurfaceVariant`…). Il faut une table de correspondance. Elle peut vivre dans la source, en extension `$extensions` sur chaque rôle, ou dans l'émetteur Dart. Sinon, il faut nommer les rôles Produit d'après Material.
  - Les styles de typo du Socle doivent aussi être associés aux quinze emplacements de `TextTheme`.
- **Les unités** : les `px` deviennent des `double` (pixels logiques). Le `lineHeight` DTCG (multiplicateur) devient `TextStyle.height`, qui est lui aussi un multiplicateur. Le `letterSpacing` en px devient un `double`.
- **Les outils existants** :
  - Style Dictionary (`flutter/class.dart`) ne donne que les constantes, à envelopper à la main.
  - `dtcg_theme` produit `ColorScheme` et `ThemeExtension`, mais il a un seul auteur, aucune étoile, et sa prise en charge du resolver n'est pas établie.
  - Dans les options A et B, c'est un émetteur maison : un plugin Terrazzo ou une fonction comme celles de `sorties.ts`.

## 4. Déclinaisons et thème sombre en modifiers

Un schéma possible, à trancher au ticket d'architecture :

```json
{
  "version": "2025.10",
  "sets": { "socle": { "sources": [{ "$ref": "./primitifs.tokens.json" }, { "$ref": "./roles.tokens.json" }] } },
  "modifiers": {
    "declinaison": { "contexts": { "editorial": [{ "$ref": "./editorial.tokens.json" }], "produit": [{ "$ref": "./produit.tokens.json" }] } },
    "theme": { "contexts": { "clair": [{ "$ref": "./theme-clair.tokens.json" }], "sombre": [{ "$ref": "./theme-sombre.tokens.json" }] }, "default": "clair" }
  },
  "resolutionOrder": [{ "$ref": "#/sets/socle" }, { "$ref": "#/modifiers/declinaison" }, { "$ref": "#/modifiers/theme" }]
}
```

- **Deux modifiers donnent quatre permutations.** Kather en résout déjà davantage : quatre modifiers, `decor` compris, sur le même parser.
- **La Déclinaison se choisit au build, pas à l'exécution.** Chaque Support appartient à une seule Déclinaison : il reçoit les sorties d'une seule valeur de `declinaison`. Le CSS n'a donc pas besoin de sélecteur de Déclinaison.
- **Le thème est l'axe d'exécution** :
  - côté web, c'est `[data-theme]` ou `prefers-color-scheme` ;
  - côté Flutter, ce sont deux `ColorScheme` (`theme` / `darkTheme` de `MaterialApp`) ;
  - pour l'impression, c'est le clair seul.
- **Le point dur : l'orthogonalité.** Terrazzo recommande que deux modifiers ne touchent pas les mêmes jetons. Or si Produit redéfinit `fond` et que le sombre le redéfinit aussi, l'ordre du `resolutionOrder` décide.
  - Le sombre gagne, mais il ne sait pas dans quelle Déclinaison il est. Il ne peut pas avoir un `fond` sombre différent en Éditorial et en Produit, sauf à passer par des alias vers des jetons propres à la Déclinaison.
  - Trois sorties possibles :
    - (a) la Déclinaison ne touche que des jetons que le thème ne touche pas, comme la typo, la densité et les rayons ;
    - (b) le sombre ne pointe que vers des alias, que la Déclinaison résout ;
    - (c) on utilise un resolver par Déclinaison, chacun avec son propre modifier `theme`.
  - La spec interdit qu'un modifier en référence un autre, donc pas de contexte « sombre-produit » imbriqué.
- **L'état actuel des Supports** : le site est en clair seul (son ADR 0004), alors que les mémos, les SaaS et kpartners ont un sombre ([état des lieux](etat-des-lieux.md)). Pour les Supports qui ne le veulent pas, la Déclinaison Éditorial peut simplement ne pas émettre le sombre.

## 5. Tableau comparatif

| Critère | A. Terrazzo plugins | B. Parser Terrazzo + émetteurs maison | C. Style Dictionary v5 | D. Générateur Dart seul | E. Script sans parser |
|---|---|---|---|---|---|
| Lit le resolver DTCG 2025.10 | oui | oui | **non** (#1590 ouvert) | non établi | à réécrire |
| Variables CSS clair / sombre | oui (`permutations`) | oui (émetteur Kather existant) | oui, un build par thème | non | oui |
| `@theme` Tailwind v4 | oui (`plugin-tailwind`, gabarit `@tz`) | émetteur maison, petit | format maison | non | maison |
| CSS d'impression autonome | oui (une permutation sous `:root`) | oui, avec `@page` au besoin | oui, valeurs résolues | non | oui |
| Flutter `ColorScheme` / `ThemeData` | **plugin maison** | **émetteur maison** | constantes seulement, enveloppe maison | oui (`dtcg_theme`), sans resolver établi | maison |
| Déclinaison × thème | modifiers natifs | modifiers natifs | permutations à la main dans la config | config propre à l'outil | à réécrire |
| Code maison à écrire | plugin Dart, gabarits Tailwind, config | toutes les sorties (environ 400 lignes chez Kather, sans Tailwind, impression ni Dart) | format `@theme`, enveloppe Dart, config par combinaison | toute la partie web | tout, parser compris |
| Dépendance et risque | Terrazzo entier (un mainteneur principal, une mineure par mois, API 3.0 annoncée) | le parser seul (même mainteneur, surface réduite) | projet plus large, deux mainteneurs historiques ; resolver absent | paquets confidentiels, un auteur | aucune dépendance, toute la conformité à porter |
| Précédent interne | non | **Kather, en production** | non | non | non |

**Écarté par les faits** :

- **Style Dictionary comme lecteur du resolver** : la fonction n'existe pas en v5.8.0. C n'est possible qu'en déclarant les permutations dans la config, ce qui duplique le resolver.
- **Un générateur Dart comme seule chaîne (D)** : aucun ne produit les sorties web, et aucun ne lit le resolver de façon établie.
- **Un outil prêt à l'emploi pour Flutter** : il n'y a ni plugin Terrazzo, ni format Style Dictionary au-delà des constantes. La sortie `ColorScheme` est à écrire dans tous les cas.
- **Le CSS d'impression tiré de la sortie Tailwind** : il faut compiler `@theme` pour l'obtenir.

## 6. Ce qu'il faudrait pour reprendre la chaîne de Kather

Chemins relatifs à `kather/packages/design/`. Le design system de Kather est hors périmètre ([#1](https://github.com/KatalyxOrg/katalyx-design/issues/1)) : on reprendrait du code, pas un paquet partagé.

- **Ce qu'elle est** :
  - `tokens/kather.resolver.json` est un resolver 2025.10 : un set `base` et quatre modifiers (`theme`, `transparence`, `mouvement`, `decor`).
  - `src/chaine/lire.ts` (131 lignes) appelle `@terrazzo/parser` 2.10.0 (`parse` puis `resolver.apply`). Il expose `appliquer(permutation)` et met chaque permutation en cache.
  - `src/chaine/sorties.ts` (392 lignes) écrit à la main `tokens.css`, `typo.module.css`, `native.ts`, `email.ts` et `scene.ts`. Aucun plugin Terrazzo n'est utilisé.
  - `src/chaine/controles.ts` (106 lignes) vérifie le nommage, `$description`, `usage` / `eviter`, les valeurs sombres présentes et les paires de contraste WCAG.
  - `design-tokens.ts` refuse d'écrire tant qu'un contrôle échoue.
  - Les sorties sont versionnées. Un test les régénère en mémoire et échoue si elles diffèrent.
- **Ce qui se reprend tel quel** :
  - le schéma `lire` → `contrôler` → `émettre` ;
  - le cache des permutations ;
  - le test « sorties à jour » ;
  - les contrôles de contraste (`contraste.ts`, sans dépendance à `@kather/shared`) ;
  - la règle « valeur sombre écrite à la main, sinon échec ».
- **Ce qui est propre à Kather et doit être paramétré ou retiré** :
  - le type `Permutation` et les valeurs par défaut écrites en dur (`decor`, `transparence`, `mouvement`), à remplacer par `declinaison` et `theme` ;
  - le nom d'extension `fr.katalyx.kather` ;
  - le préfixe `--k-` ;
  - le filtre `jetonDuWeb` (exclut `email.`, `scene.`, `compagnon.`) ;
  - les ruptures en `@custom-media` (qui demandent un post-traitement CSS) ;
  - le repli `corner-shape` ;
  - les sorties `native`, `email` et `scene`, sans objet ici.
- **Ce qui manque** :
  1. une sortie `@theme inline` pour Tailwind v4, de la Déclinaison voulue ;
  2. une sortie CSS d'impression, en clair seul, éventuellement avec `@page` A4 ;
  3. une sortie Dart : `ColorScheme` clair et sombre, `TextTheme` et `ThemeExtension`, avec la table de correspondance des rôles Material (section 3) ;
  4. une sortie par Déclinaison, c'est-à-dire une boucle sur `declinaison` ;
  5. si l'on veut oklch, la prise en charge des couleurs hors sRGB : `couleurCss` ne lit que `hex` et `alpha`, et le contrôle refuse tout ce qui n'est pas sRGB.
- **Un précédent utile** : l'ADR 0082 de Kather prévoyait de passer à Style Dictionary v5 si Terrazzo ne sortait pas proprement le clair et le sombre. Le passage n'a pas eu lieu, et la chaîne actuelle n'utilise que le parser.

## 7. Coût de maintenance

- **Le format** : DTCG 2025.10 est stable. Le seul changement depuis porte sur la formulation des JSON Pointer dans le Resolver. Le risque de migration du format est faible à moyen terme.
- **Option A** :
  - On suit les mises à jour de plusieurs plugins, à environ une mineure par mois. Une 3.0 est annoncée : elle retirera l'ancienne API de `plugin-css`.
  - On maintient un plugin Dart maison contre l'API des plugins, et des gabarits Tailwind.
  - Le facteur bus est faible : un mainteneur principal.
- **Option B** :
  - On dépend seulement de `parse` et `resolver.apply`, mais on porte toutes les sorties.
  - L'ordre de grandeur est donné par Kather : environ 650 lignes de chaîne, plus environ 500 lignes de tests, pour cinq sorties. Il faut ajouter `@theme`, l'impression et Dart.
  - Les montées de version se limitent au parser. Kather est en 2.10.0, la dernière est la 2.11.0.
- **Option C** :
  - Un projet plus établi, mais la config des permutations double le resolver tant que #1590 n'est pas livré.
  - Il faut aussi un format `@theme` et une enveloppe Dart maison.
- **Dans toutes les options** :
  - la table de correspondance des rôles Katalyx vers les rôles Material, à tenir à jour quand Flutter fait évoluer `ColorScheme` (des rôles ont été dépréciés après 3.18) ;
  - la diffusion des sorties vers chaque Support : katalyx-site, les SaaS, le skill `katalyx-doc`, les formations et kpartners. C'est l'objet d'un autre ticket.
