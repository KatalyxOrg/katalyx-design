# L'usine à la racine, le livrable dans `packages/design`

La chaîne de génération écrit dans quatre destinations : le paquet npm, les skills, la doc et, plus tard, le paquet Dart. Kather range sa source, sa chaîne et ses sorties dans un seul `packages/design/`, privé, qui exporte ses `.ts` bruts. Or Node refuse d'exécuter du TypeScript qui se trouve dans `node_modules`. Un `@katalyx/design` publié ne peut donc pas livrer ses sources telles quelles, que ce soit pour la commande `katalyx-doc` ou pour Next.

**Le dépôt est un workspace pnpm.** La racine, privée, est l'usine : la source des jetons (`tokens/`), la chaîne (`chaine/`, avec `pnpm design:tokens` et le script `polices`), `docs/` (dont `docs/design-system/`), `skills/`, les tests de la doc et la CI. **`packages/design/` ne contient que ce qui part sur npm**, sans liste `files` à tenir à jour. Le paquet Dart prendra place dans `packages/katalyx_design/` (ADR 0007).

Décidé au ticket [Organisation du dépôt et de ses paquets](https://github.com/KatalyxOrg/katalyx-design/issues/21).

## Ce qui en découle

- **Les assets** : les sources (logo, TTF variables) sont dans `assets/`. Le script `polices` est en Python, lancé par `uv`, avec fontTools et brotli épinglés. Ses sorties (woff2 variables, instances statiques, manifeste d'empreintes, couverture des glyphes) et les logos déclinés, dont le PNG des e-mails, vont dans le seul paquet. Les skills ne recopient aucun asset.
- **Les skills** : `skills/design-system/` et `skills/katalyx-doc/`, que `npx skills add KatalyxOrg/katalyx-design` découvre seul. La copie générée de `docs/design-system/` va dans `skills/design-system/doc/`, sous le test de dérive. `skills/katalyx-doc/` ne garde que le `SKILL.md`, ses Formes avec leurs documents d'exemple (`formes/<forme>/`) et sa copie du Floor.
- **Le build** : `tsc` seul écrit `dist/` au `prepack` (JS et `.d.ts`, un fichier par module, directives `"use client"` gardées). `dist/` n'est pas versionné, alors que les sorties de la chaîne le sont (ADR 0006).
- **Les exports** :

  | Export | Contenu |
  |---|---|
  | `produit.css` | les variables `--k-*` du Socle et de Produit, en clair, puis ce qui change en sombre, avec les `@font-face` des woff2 |
  | `tailwind.css` | le pont `@theme inline`, qui porte lui-même `@source "./dist/react"` |
  | `editorial.css` | la feuille autonome de l'ADR 0009 |
  | `react` | les Composants Produit (`src/react/`) |
  | `email` | la fonction du gabarit d'e-mail (`src/email/`, ADR 0012) |
  | `polices/*`, `logos/*` | les fichiers bruts |
  | `bin: katalyx-doc` | la commande de rendu (`src/doc/`, ADR 0010) |

  Il n'y a pas de `socle.css` : chaque Support relève d'une seule Déclinaison. Le paquet déclare `engines` à `>=22`. La racine exige Node 24.
- **Le `@source` est porté par le paquet** (précision de l'ADR 0008) : dans Tailwind v4, le chemin d'un `@source` se lit par rapport à la feuille qui le contient. Un Support n'écrit donc plus que `@import "@katalyx/design/tailwind.css"`. À vérifier sur le Pilote parkour.
- **Le logo des e-mails** est servi par jsDelivr, épinglé à la version du paquet. Il est donc disponible dès la première `0.x`, sans infrastructure. La fonction accepte une URL en paramètre pour qu'un Support puisse la surcharger.
- **Lucide** reste une peer dependency de `react` seulement (ADR 0008, 0012). Le paquet ne redistribue aucune icône, sauf `user`, que `katalyx-doc` répète dans la pyramide du Schéma (précision du ticket [#136](https://github.com/KatalyxOrg/katalyx-design/issues/136)) : les Supports Éditoriaux prennent Lucide directement.
- **La commande `katalyx-doc`** dépend de `playwright-core`, dépendance normale épinglée exactement, et de `parse5`, qui lit la source pour `--corriger`. `pdffonts` (poppler) reste un outil système : la commande échoue en donnant la commande d'installation s'il manque.
- **La CI** (GitHub Actions) :
  - `verifier`, sur chaque PR et sur `main` : typecheck, Vitest, test de dérive, tests de la doc, et rendu vérifié des exemples de chaque Forme avec la commande du workspace ;
  - `publier`, sur un tag `vX.Y.Z` : il relance `verifier`, contrôle que le tag correspond à la version du paquet, publie sur npmjs (`next` en `0.x`, `latest` à partir de la v1) en trusted publishing OIDC avec provenance, et crée la Release. La première `0.0.x` est publiée à la main, puis le paquet est relié au workflow.
- **La release** : la commande `pnpm release <x.y.z>` aligne la version, régénère, vérifie, commite `🔖 vX.Y.Z` et pose le tag.
- **L'outillage** est repris de Kather : Biome, knip, `.nvmrc` à 24, `packageManager` épinglé, `save-exact`.
- **gitleaks** ne tourne qu'une fois, avant le passage en public (ADR 0006), et pas à chaque PR.

## Pistes écartées

- **Tout dans `packages/design`, comme Kather** : la chaîne écrit dans quatre destinations, elle n'appartient pas au paquet.
- **Un paquet unique à la racine** : il faudrait une liste `files` à tenir à jour.
- **Livrer les `.ts` bruts** : Node ne les exécute pas dans `node_modules`.
- **Un bundler** : il n'apporte rien à une bibliothèque qui n'a que des peer dependencies.
- **Playwright en peer dependency optionnelle**, ou dans un paquet `@katalyx/doc` : la version ne serait plus garantie, ou on reviendrait sur l'ADR 0010.
- **Lire les polices du PDF en JS** : un lecteur maison à vérifier, là où `pdffonts` est éprouvé.
- **Le logo des e-mails servi par katalyx.fr** : le site ne migre qu'après la v1, alors que les Pilotes envoient des invitations avant.
- **Un `NPM_TOKEN`** : un jeton longue durée dans un dépôt public.
- **changesets** : contraire à la version unique (ADR 0006).
- **gitleaks à chaque PR** : la CI deviendrait trop lourde.
