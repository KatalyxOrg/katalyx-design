# Production des documents Éditoriaux : HTML vers PDF et présentations (décembre 2026)

Recherche du ticket [#5](https://github.com/KatalyxOrg/katalyx-design/issues/5). Question : quelle chaîne pour produire les documents Éditoriaux (mémos, programmes, propositions, devis) en HTML puis en PDF A4 fidèle, et les présentations en 16:9 (PDF et PPTX), de façon fiable pour un agent ?

Ce document expose des faits et des arbitrages. **Le choix revient à un ticket ultérieur** ; on dit seulement quelles options les faits écartent.

Méthode :
- sources primaires (docs officielles, code source, chromestatus, registres npm et PyPI), relevées le 13/12/2026 ;
- lecture des précédents Katalyx (skill `katalyx-doc`, `formations/`, `analyses/`) ;
- essais locaux avec **Google Chrome 158.0.8127.107** headless, poppler (`pdfinfo`, `pdffonts`, `pdftotext`).

Légende : **[essai]** = constaté en local sur Chrome 158 ; **[source]** = lu dans la source citée ; **[non vérifié]** = pas confirmé.

## En bref

- **Chrome headless reste une base solide pour l'A4** : `@page`, boîtes de marge (Chrome 131+), « n / N », pages nommées, orientation par page, `break-*`, `orphans`/`widows`. Il **ne gère pas** `string-set`/`string()`, `position: running()`, `target-counter()` ni les notes `float: footnote` **[essai + source]**. Donc pas de titre de section courant en en-tête, ni de sommaire paginé en CSS pur.
- **Chrome n'est pas reproductible à l'octet près** : `CreationDate`/`ModDate` valent l'heure d'impression, sans option pour les fixer. Hors dates, deux rendus sont identiques **[essai]**. Pas de PDF/A.
- **Chrome échoue en silence** sur deux points qui touchent les précédents Katalyx **[essai]** :
  - une police injoignable donne un repli (Arimo, Tinos) avec un code de sortie 0 ;
  - un contenu qui déborde d'une page de taille fixe (`overflow: hidden`) est coupé sans erreur.
- **Les polices variables (woff2) sortent en Type 3** dans le PDF de Chrome **[essai]**. C'est le cas de Schibsted, Bricolage et Inter dans tous les PDF Katalyx actuels.
- **WeasyPrint** couvre toute la Paged Media et le GCPM. Il fait aussi PDF/A, PDF/UA et des PDF reproductibles. Mais il n'exécute **pas de JavaScript**, et son flex et sa grille sont partiels **[source]**.
- **Paged.js** comble les manques de Chrome, mais n'a **publié aucune version depuis la bêta d'octobre 2024** (dernière version stable : juillet 2023) **[source]**.
- **Typst ne lit pas de HTML** **[source]** : l'adopter imposerait de réécrire tous les gabarits.
- **Présentations** : le PPTX « standard » de Slidev et de Marp n'est qu'une **image par diapositive**. Les modes éditables sont expérimentaux (Marp, avec LibreOffice) ou tout neufs (Slidev `pptx-editable`, décembre 2026). reveal.js n'exporte pas en PPTX. Un PPTX vraiment éditable se construit avec PptxGenJS ou python-pptx, pas en convertissant du HTML **[source]**.

## 1. Ce que font les précédents Katalyx, et où ils cassent

### Skill `katalyx-doc` (mémos, rapports, propositions, mémoires techniques)

`~/.claude/skills/katalyx-doc/` et `~/.claude_katalyx/skills/katalyx-doc/` sont identiques (`diff -r` vide).

**Ce qu'il fait** :
- `build.py` injecte `assets/katalyx.css`, `katalyx.js`, trois polices woff2 (Bricolage, Schibsted normal et italique) et les logos en data URI. Le HTML obtenu est vraiment autonome.
- Avec `--pdf`, il lance `chrome --headless=new --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf`, sans vérifier la sortie (stderr jeté).
- Mise en page standard : `@page { size: A4; margin: 14mm 12mm }`, `break-inside: avoid` sur les cartes, `.saut` pour forcer un saut, liens externes recopiés en clair.
- Deux mises en page « feuille » (`@page feuille`, `@page extrait`) utilisent les boîtes de marge pour le pied et le « n / N ». Le CSS note lui-même que « Chrome ne gère pas string-set ».

**Où il casse** :
- Le document standard (hors « feuille ») **n'a pas de numéro de page** ni de pied courant.
- Les textes de marge (avertissement, pied) sont **écrits en dur dans le CSS commun** (`@page extrait`) : chaque document qui veut un pied différent doit ajouter du CSS, ce que le skill interdit par ailleurs (« pas de CSS ad hoc »).
- Le rendu PDF n'est pas contrôlé (pas de compte de pages, sortie écrasée même en cas d'échec).
- Pas de thème sombre dans `katalyx.css` actuel.

### Anciens mémos (`analyses/Katalyx_*.html`)

- Les cinq mémos chargent leurs polices **depuis Google Fonts** (`<link>`, aucun `@font-face` embarqué) : ils ne sont pas autonomes, contrairement à ce que dit l'état des lieux pour le skill actuel.
- Ils ont un thème sombre (`prefers-color-scheme` et `data-theme`). Le CSS d'impression force `color-scheme: light` et un fond blanc.
- Un seul (celui d'un client) a une règle `@page`.

### Formations (`formations/commun/build.py`, `dev_ia_avance/render.sh`)

**Ce qu'ils font** :
- Assemblage par couches de fragments (client > secteur > formation) et variables `{{…}}`, avec des erreurs explicites (fragment ou variable manquants).
- Documents A4 : `@page` injecté par `build.py`, avec `@bottom-left` (pied variable par document) et `@bottom-right` « n / N », supprimés en `:first`. C'est la bonne façon de faire un pied par document avec Chrome : la chaîne génère le CSS `@page`.
- Diaporamas : `@page { size: 338.67mm 190.5mm; margin: 0 }`, soit **960 × 540 pt, le format 16:9 de PowerPoint (13,333 × 7,5 in)** **[essai]**. Une `<section class="slide">` par page ; pied et numéro dessinés par `::before`/`::after` dans chaque diapositive.
- Rendu dans un fichier temporaire, contrôle par `pdfinfo` (nombre de pages), remplacement du livrable seulement en cas de succès. Options `--virtual-time-budget=15000 --run-all-compositor-stages-before-draw`.

**Où ils cassent** :
- **Polices chargées depuis Google Fonts** (Archivo, Inter, JetBrains Mono). Hors ligne ou en cas de lenteur, Chrome remplace la police **sans erreur** **[essai]** : le contrôle `pdfinfo` ne le voit pas. Il faudrait vérifier les polices avec `pdffonts`.
- **Pages de taille fixe avec `overflow: hidden`** (`.page` du programme, `.slide` des diaporamas) : un texte trop long est **coupé sans erreur** **[essai]**. C'est le risque principal quand un agent remplit un gabarit.
- Un **emoji** du programme est tombé sur `NotoColorEmoji` (police système), visible dans `pdffonts`.
- Pas d'export PPTX.
- Charte à part (`#E8553A`, Archivo/Inter), hors sujet ici mais déjà relevé dans l'état des lieux.

### Constats communs (PDF produits par Chrome 158)

- Tous les PDF portent `Producer: Skia/PDF m158`, sont **balisés** (`Tagged: yes`, actif par défaut en CLI) et embarquent des sous-ensembles de polices.
- Les polices **variables** sortent en **Type 3** (Schibsted, Bricolage, Inter). Les polices statiques sortent en CID TrueType (JetBrains Mono Medium, Archivo SemiBold) **[essai]**. L'effet sur la netteté dans certains lecteurs et sur la conformité PDF/A n'a pas été évalué **[non vérifié]**. Fournir des instances statiques des polices éviterait la question.
- Sans police déclarée dans une boîte de marge, Chrome prend sa police par défaut (Tinos) **[essai]** : il faut toujours fixer `font` dans les boîtes de marge, comme le font déjà le skill et les formations.

## 2. Chaînes A4

### Chrome / Chromium headless (CLI `--print-to-pdf`)

Sources : [options CLI](https://chromium.googlesource.com/chromium/src/+/main/components/headless/command_handler/headless_command_switches.cc), [paramètres fixés par la CLI](https://chromium.googlesource.com/chromium/src/+/main/components/headless/command_handler/headless_command.js), [headless](https://developer.chrome.com/docs/chromium/headless), [boîtes de marge](https://developer.chrome.com/blog/print-margins), [métadonnées](https://chromium.googlesource.com/chromium/src/+/main/printing/common/metafile_utils.cc).

- **Options** : `--print-to-pdf`, `--no-pdf-header-footer`, `--disable-pdf-tagging`, `--generate-pdf-document-outline`, `--virtual-time-budget`, `--timeout`. Rien d'autre : ni format papier ni marges, tout vient de `@page`.
- **La CLI fixe** `printBackground: true` et `preferCSSPageSize: true` ; le balisage est actif par défaut.
- **Version figeable** avec les binaires de [Chrome for Testing](https://googlechromelabs.github.io/chrome-for-testing/) (stable : 159.0.8154.59 au 12/12/2026).

Support CSS Paged Media (Chrome 158/159) :

| Fonctionnalité | Chromium | Preuve |
|---|---|---|
| Boîtes de marge `@top-*`, `@bottom-*` | oui, depuis 131 | [release notes 131](https://developer.chrome.com/release-notes/131), **[essai]** |
| `counter(page)`, `counter(pages)` | oui | **[essai]** « p. 2 / 3 » |
| `@page :first`, pages nommées `page:`, `size: A4 landscape` par page | oui (pages nommées depuis 85) | [chromestatus](https://chromestatus.com/feature/5173237715566592), **[essai]** |
| `break-before/after/inside` (y compris `avoid`) | oui, depuis 108 | [chromestatus](https://chromestatus.com/feature/5630943616303104) |
| `orphans`, `widows` | oui | [MDN BCD](https://github.com/mdn/browser-compat-data/blob/main/css/properties/orphans.json) |
| `print-color-adjust` sans préfixe | oui, depuis 136 | [chromestatus](https://chromestatus.com/feature/5159639697850368) |
| `string-set` / `string()` | **non** | [bug 376420244](https://issues.chromium.org/issues/376420244), **[essai]** boîte vide |
| `position: running()` / `element()` | **non** (« No active development ») | [chromestatus](https://chromestatus.com/feature/5400251359821824), **[essai]** élément resté dans le flux |
| `target-counter()` (sommaire paginé) | **non** | [bug 40529223](https://issues.chromium.org/issues/40529223), **[essai]** |
| `float: footnote` | **non** | [bug 376428674](https://issues.chromium.org/issues/376428674) |

**Autres points** :
- Les en-têtes automatiques du navigateur (date, URL) s'ajoutent même en présence de boîtes de marge : il faut **toujours** `--no-pdf-header-footer` ([blog](https://developer.chrome.com/blog/print-margins)). Les deux précédents le font.
- **Thème** : aucune option CLI ne fixe `prefers-color-scheme`. Avec `--force-dark-mode`, l'impression est restée en clair **[essai]**. Pour un PDF déterministe, le thème doit être piloté par une classe ou un attribut, pas par la préférence système.
- **Reproductibilité** : `CreationDate` et `ModDate` valent `Now()`. Deux rendus du même HTML diffèrent seulement par ces dates **[essai]**. Pas de PDF/A.
- **Pour un agent** : un binaire, une commande, du HTML/CSS standard. Les pièges sont silencieux (police de repli, débordement coupé), donc la vérification doit se faire après coup (`pdffonts`, `pdftotext`, nombre de pages).

### Puppeteer (26.1.0) et Playwright (1.66.0) `page.pdf()`

Sources : [Puppeteer PDFOptions](https://pptr.dev/api/puppeteer.pdfoptions), [page.pdf](https://pptr.dev/api/puppeteer.page.pdf), [Playwright crPdf.ts](https://github.com/microsoft/playwright/blob/main/packages/playwright-core/src/server/chromium/crPdf.ts), [Playwright page](https://playwright.dev/docs/api/class-page).

- **Même moteur que la CLI**, donc les mêmes limites CSS et les mêmes dates variables.
- **Défauts différents de la CLI** : format `letter`, `preferCSSPageSize: false`, `printBackground: false`. Playwright a aussi `tagged: false` par défaut, Puppeteer `tagged: true`. Sans réglage explicite, `@page size` est ignoré et les fonds disparaissent.
- **Apports** :
  - attente des polices (`waitForFonts: true` dans Puppeteer) ;
  - émulation du thème (`emulateMediaFeatures` dans Puppeteer, `emulateMedia({ colorScheme })` dans Playwright ; leur effet pendant `pdf()` n'a pas été testé **[non vérifié]**) ;
  - `headerTemplate`/`footerTemplate` avec `pageNumber`/`totalPages` (HTML isolé, sans les styles de la page) ;
  - accès au DOM, donc on peut **vérifier les débordements** avant d'imprimer (`scrollHeight > clientHeight`).
- Playwright ne produit de PDF qu'avec Chromium headless ([pageDispatcher.ts](https://github.com/microsoft/playwright/blob/main/packages/playwright-core/src/server/dispatchers/pageDispatcher.ts)).
- **Pour un agent** : un script Node à maintenir de plus que la CLI, mais un meilleur contrôle (attente explicite, contrôles dans la page, erreurs levées).

### Paged.js

Sources : [dépôt](https://github.com/pagedjs/pagedjs), [modules de contenu généré](https://github.com/pagedjs/pagedjs/tree/main/src/modules/generated-content), [npm](https://registry.npmjs.org/pagedjs), [pagedjs-cli](https://github.com/pagedjs/pagedjs-cli/blob/main/package.json).

- Polyfill JS qui pagine le document dans le navigateur. Il apporte `string()`, `running()`, `target-counter`, `target-text` et les notes, c'est-à-dire tout ce qui manque à Chrome.
- **Maintenance** :
  - dernière version stable 0.4.3 (juillet 2023) ;
  - bêta 0.5.0-beta.2 (octobre 2024) ;
  - aucune version depuis, malgré des commits sur `main` ;
  - `pagedjs-cli` épingle Puppeteer 21.
- Le PDF reste produit par Chromium : dates variables, pas de PDF/A.
- **Pour un agent** : une couche JS de plus entre le CSS et le rendu. Le débogage se fait dans le DOM réécrit par le polyfill.

### WeasyPrint (70.0, septembre 2026)

Sources : [référence API](https://doc.courtbouillon.org/weasyprint/stable/api_reference.html), [going further](https://github.com/Kozea/WeasyPrint/blob/main/docs/going_further.rst), [cas d'usage](https://github.com/Kozea/WeasyPrint/blob/main/docs/common_use_cases.rst), [métadonnées](https://github.com/Kozea/WeasyPrint/blob/main/weasyprint/pdf/metadata.py), [installation](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html).

- **Paged Media** :
  - niveau 3 « fully covered » ;
  - GCPM : `string-set`, éléments courants, `target-counter`/`target-text`, points de conduite, signets CSS, notes de bas de page.
- **Pas de JavaScript**. Flex « simple use cases », grille partielle (ni `auto-fill`/`auto-fit`, ni subgrid). Les gabarits Katalyx actuels reposent largement sur la grille et sur `katalyx.js` (panneau latéral, horloge) : il faudrait une feuille d'impression dédiée.
- **Polices** embarquées et réduites à un sous-ensemble par défaut.
- **Sorties** : `--pdf-variant` PDF/A (1b à 4f), PDF/UA-1/2, PDF/X (validité à contrôler avec un validateur), `--pdf-tags`.
- **Reproductibilité** : prévue (#1553). `CreationDate` n'est écrite que si le document la déclare (`<meta name=dcterms.created>`).
- **Dépendance système** : Pango ≥ 1.44, donc un rendu lié aux versions installées (conteneur conseillé).
- **Thème** : pas d'émulation `prefers-color-scheme` documentée **[non vérifié]**. Thème par classe ou feuille `-s`.
- **Pour un agent** : une commande Python, des erreurs CSS signalées en avertissements. Le rendu diffère de l'aperçu navigateur, donc deux moteurs à garder cohérents.

### Typst (0.15.1)

Sources : [export HTML](https://typst.app/docs/reference/html/), [PDF](https://typst.app/docs/reference/pdf/), [arguments CLI](https://github.com/typst/typst/blob/v0.15.1/crates/typst-cli/src/args.rs).

- Langage de composition propre, **pas d'entrée HTML**. Son export HTML est expérimental et « not for production use ».
- **PDF** :
  - PDF/A (1b à 4e), PDF/UA-1, balisage par défaut ;
  - `SOURCE_DATE_EPOCH` ou `--creation-timestamp` pour la reproductibilité ;
  - `--font-path` et `--ignore-system-fonts` pour isoler les polices ;
  - un seul binaire.
- En-têtes et pieds natifs (`page(header:, footer:)`, `counter(page)`) **[non vérifié ici]**.
- **Pour un agent** : chaîne très déterministe. Mais elle impose une seconde source de gabarits, hors du HTML qui sert aussi la lecture à l'écran.

### Vivliostyle (CLI 11.6.1, core 2.47.2)

Sources : [CLI](https://github.com/vivliostyle/vivliostyle-cli), [fonctionnalités CSS](https://github.com/vivliostyle/vivliostyle.js/blob/master/docs/supported-css-features.md).

- Moteur JS de pagination exécuté dans un navigateur, comme Paged.js, mais **maintenu activement** (versions en décembre 2026).
- **Couverture CSS** : 16 boîtes de marge, pages nommées, `string()`, `running()`/`element()`, `target-counter(s)`, `target-text`, notes, `leader()`, `orphans`/`widows`.
- **Options** : `--browser chrome@<version>` (version figée), `--image` (rendu dans Docker), `-s A4`, `--crop-marks`, `--bleed`, `--cmyk`.
- PDF/A et dates : probablement hérités de Chromium **[non vérifié]**.
- **Pour un agent** : une CLI npm. Même réserve que Paged.js sur la couche JS, sans le problème de maintenance.

### Tableau comparatif A4

| Chaîne | Pied « n / N » | Titre courant variable | Sommaire paginé | Sauts maîtrisés | Polices embarquées | Thème clair/sombre | JS dans le document | Reproductible (dates) | PDF/A | État |
|---|---|---|---|---|---|---|---|---|---|---|
| Chrome CLI | oui (boîtes de marge) | non | non | oui | oui ; variables en Type 3 ; repli silencieux | par classe ; pas d'option CLI | oui | non (`Now()`) | non | référence, figeable (Chrome for Testing) |
| Puppeteer / Playwright | oui (+ templates) | non (sauf template statique) | non | oui | idem, + attente des polices | émulation possible | oui | non | non | maintenus ; défauts à corriger |
| Paged.js | oui | oui | oui | oui | via Chromium | par classe | oui | non | non | **pas de version depuis 2024** |
| WeasyPrint | oui | oui | oui | oui | oui, sous-ensembles | par classe ou feuille | **non** | **oui** | **oui** | maintenu ; flex/grille partiels |
| Typst | natif | natif | natif | natif | oui, isolables | à écrire | n/a | **oui** | **oui** | maintenu ; **pas de HTML** |
| Vivliostyle | oui | oui | oui | oui | via Chromium | par classe | oui | probablement non | non vérifié | maintenu |

## 3. Présentations 16:9

| Voie | PDF | PPTX | Éditable ? | Source |
|---|---|---|---|---|
| CSS maison + Chrome (précédent formations) | oui : `@page { size: 338.67mm 190.5mm; margin: 0 }`, une page par diapositive, 960 × 540 pt | non | — | **[essai]** |
| reveal.js 6.0.2 | `?print-pdf` puis impression Chrome ; options `pdfSeparateFragments`, `showNotes` | non (decktape, tiers, ne fait que du PDF) | — | [revealjs.com/pdf-export](https://revealjs.com/pdf-export/) |
| Slidev 53.3.0 | oui (Playwright), `--dark`, `--with-toc` | `--format pptx` = **images** ; `--format pptx-editable` (PR fusionnée le 13/12/2026) = formes natives, mais SVG, Mermaid, dégradés et `clip-path` restent en images, polices non embarquées | partiel, tout neuf | [sli.dev/guide/exporting](https://sli.dev/guide/exporting), [PR #2798](https://github.com/slidevjs/slidev/pull/2798) |
| Marp CLI 4.5.1 | oui, `--pdf-outlines`, `--pdf-notes` | `--pptx` = **images** ; `--pptx-editable` **expérimental**, exige LibreOffice, perd les notes, déconseillé si l'apparence compte | expérimental | [marp-cli](https://github.com/marp-team/marp-cli) |
| PptxGenJS 4.0.1 | non | génère du PPTX natif (texte, tableaux, formes, graphiques) ; `LAYOUT_WIDE` = 13,3 × 7,5 in | **oui** | [PptxGenJS](https://gitbrent.github.io/PptxGenJS/docs/usage-pres-options/) |
| python-pptx 1.0.2 | non | idem en Python | **oui** | [python-pptx](https://python-pptx.readthedocs.io/en/latest/) |
| LibreOffice PDF → PPTX | — | une diapositive par page, fidélité faible | mal | rapports de bug seulement **[non vérifié]** |

Points à retenir :
- **Aucun outil ne transforme du HTML/CSS libre en PPTX éditable et fidèle.** Les voies éditables reconstruisent des formes (Slidev, Marp, avec pertes) ou partent d'un modèle de données (PptxGenJS, python-pptx).
- Pour un PPTX éditable et fidèle, il faut donc décrire chaque diapositive par ses données (titre, puces, tableau, image) et produire deux rendus du même contenu : HTML/PDF d'un côté, PPTX natif de l'autre. Le copilote des formations le fait déjà en partie (JSON maître).
- Le format 960 × 540 pt des formations correspond à `LAYOUT_WIDE` de PowerPoint : un PDF et un PPTX peuvent partager les mêmes cotes.
- **Débordement** : en CSS maison, une diapositive trop pleine est coupée sans erreur **[essai]**. Il faut un contrôle (script dans la page ou comparaison `pdftotext` avec la source).

## 4. Contraintes pour qu'un agent produise ces documents de façon fiable

Constats tirés des faits ci-dessus, valables quelle que soit la chaîne retenue :

1. **Polices locales et embarquées**, jamais Google Fonts au rendu. De préférence en instances **statiques** (le Type 3 vient des polices variables avec Chrome).
2. **Contrôle après rendu** : le code de sortie ne suffit pas.
   - `pdffonts` : aucune police de repli (Arimo, Tinos, DejaVu, Noto…).
   - `pdfinfo` : nombre de pages attendu, format A4 ou 960 × 540.
   - `pdftotext` : le dernier élément de chaque page fixe est présent, pas de `[À compléter]`.
3. **Pas de pages de taille fixe sans détection du débordement**, ou alors une détection dans le DOM avant l'impression.
4. **Thème forcé par classe** (`data-theme="light"`) pour l'impression, jamais déduit de `prefers-color-scheme`.
5. **Boîtes de marge générées par la chaîne** (comme `formations/commun/build.py`) quand le pied varie selon le document, puisque Chrome n'a pas `string()`. Police toujours déclarée dans chaque boîte.
6. **Version du moteur figée** (Chrome for Testing, conteneur WeasyPrint, `--browser chrome@…` pour Vivliostyle) si l'on veut des rendus comparables d'une fois sur l'autre. Les dates du PDF Chrome varient quoi qu'il arrive : on compare hors métadonnées, ou on les réécrit en post-traitement.
7. **Toujours `--no-pdf-header-footer`** (CLI) ou `displayHeaderFooter: false` ; avec Puppeteer/Playwright, `preferCSSPageSize: true` et `printBackground: true` explicites.

## 5. Options écartées par les faits

- **Typst comme moteur des gabarits HTML** : il ne lit pas de HTML. Il ne resterait qu'en chaîne parallèle, avec ses propres gabarits.
- **Paged.js comme dépendance de production** : aucune version publiée depuis octobre 2024, CLI épinglée sur Puppeteer 21. Vivliostyle offre la même couverture GCPM et il est maintenu.
- **Chrome seul pour un titre courant variable ou un sommaire paginé** : `string()`, `running()` et `target-counter()` sont absents et ne sont pas en développement actif. Il faut un polyfill (Vivliostyle), un autre moteur (WeasyPrint), ou générer le CSS ou le sommaire par script.
- **Chrome seul pour du PDF/A ou un PDF identique à l'octet** : impossible sans post-traitement.
- **WeasyPrint sur les gabarits `katalyx-doc` tels quels** : pas de JS, grille partielle. Il faudrait une feuille d'impression dédiée.
- **PPTX éditable par conversion du HTML ou du PDF** (Marp/Slidev en mode image, LibreOffice) : on obtient des images, ou un résultat expérimental et partiel. Seule une génération native (PptxGenJS, python-pptx) donne un PPTX éditable fiable. Slidev `pptx-editable` est à réévaluer quand il aura mûri.
- **reveal.js pour le PPTX** : pas d'export.

## 6. Arbitrages laissés au ticket de décision

- **Garder Chrome** (déjà en place, le même moteur que l'aperçu, contrôles à ajouter) **ou passer à WeasyPrint** (GCPM complet, PDF/A, reproductible, mais sans JS et avec une feuille d'impression à écrire), **ou ajouter Vivliostyle** au-dessus de Chrome (GCPM complet, HTML inchangé, une couche JS de plus).
- **CLI Chrome ou Puppeteer/Playwright** : simplicité contre contrôle du DOM (débordements, attente des polices, thème).
- **Le PPTX est-il un besoin réel ?** Si oui, faut-il un modèle de données par diapositive (une source, deux rendus), ou suffit-il d'un PPTX en images pour les clients qui veulent un fichier PowerPoint ?
- **Polices statiques ou variables** dans le Socle, vu le Type 3 dans les PDF Chrome.
- **Une seule chaîne** pour mémos, programmes et diaporamas, au lieu des deux actuelles (`katalyx-doc/build.py` et `formations/commun/build.py`).
