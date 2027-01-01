# @katalyx/design

Le design system Katalyx : un Socle et deux Déclinaisons, Éditorial et Produit. Ce paquet livre ce qui en sort :

- `@katalyx/design/produit.css` : les variables `--k-*` de Produit, en clair puis en sombre (attribut `data-theme="sombre"` sur `<html>`, ou réglage du système en l'absence d'attribut), avec les polices, et les classes `si-clair` et `si-sombre`, qui montrent la version du logo du thème affiché (Fondation Logo) ;
- `@katalyx/design/tailwind.css` : la feuille d'un Support Produit, seule à importer : elle porte Tailwind v4, `produit.css` et le pont ;
- `@katalyx/design/editorial.css` : la feuille autonome des documents Éditoriaux ;
- `@katalyx/design/tailwind-editorial.css` : la feuille d'un Support Éditorial web (katalyx.fr), seule à importer : elle porte Tailwind v4, `editorial-web.css` et le pont (`text-titre-1`, `py-section`, `bg-fond-pierre`, `shadow-recouvrement`, `-skew-x-pente`…) ;
- `@katalyx/design/editorial-web.css` : les rôles d'Éditorial, rendu web compris, et ses polices woff2 en `swap`, sans Tailwind ;
- `@katalyx/design/react` : les Composants de Produit, publiés par rang d'inventaire (les 30 Composants P1 de l'inventaire, du Bouton à la Carte, les Onglets à adresses compris, et la mécanique du Choix du thème : `themeFromCookies`, `themeAttributes`, `THEME_SCRIPT`). Ils demandent `react`, `react-dom`, `lucide-react` et `sonner` (pour l'Annonce, dont `toast` est réexporté) ; leur style est en classes Tailwind, que la ligne `@source` de `tailwind.css` fait générer. `className` ne sert qu'à la mise en page, les variantes passent par les props, et un lien passe par `render` (`<Button render={<Link href="/leads" />}>`) ;
- `@katalyx/design/polices/*`, `@katalyx/design/logos/*` et `@katalyx/design/illustrations/*` : les fichiers bruts. Une illustration s'y pose en simple image, Disque et couleurs compris : `illustrations/<nom>.svg` sur un Disque de papier, `illustrations/<nom>-pierre.svg` sur un Disque de Pierre (ADR 0022) ;
- `@katalyx/design/motif/x-sur-clair.svg` et `x-sur-encre.svg` : le X du symbole en pleines formes, à poser en `<img alt="">` derrière la photo de l'Ouverture de page et du footer d'un site Éditorial, sur un fond clair ou sur l'encre ;
- `@katalyx/design/email` : la fonction `email({ objet, titre, paragraphes, listes?, bouton?, liens?, signature?, pied, logo? })` (un paragraphe peut être un `{ intertitre }`, et le pied garde ses retours à la ligne), sans dépendance, qui renvoie le HTML (tableaux, toujours en clair, polices du système, un seul bouton orange, les autres actions en liens) et le texte d'un e-mail automatique ; le logo est servi par jsDelivr à la version du paquet, et `logo` remplace son URL ;
- la commande `katalyx-design` : les garde-fous d'un Support (voir plus bas) ;
- la commande `katalyx-doc <document.html> [--sortie <dossier>] [--corriger]` : rend un document Éditorial (un HTML autonome) en HTML livré et en PDF, après treize vérifications qui bloquent le rendu ; une présentation reçoit en plus des avertissements de densité, de rythme, de Tableaux et d'illustrations, qui ne le bloquent pas. `data-k-densite="lecture"` sur `<html>`, à côté de `data-k-format="presentation"`, donne à une présentation lue seule en PDF un texte de 20 px et un seuil de 150 mots par diapositive, au lieu de 24 px et 50 mots (ADR 0019). Elle a besoin de poppler (`pdffonts`, `pdfinfo`) et du Chromium de Playwright (`npx playwright-core@<version> install chromium-headless-shell`, la version étant celle dont dépend le paquet).
- `@katalyx/design/doc` : le même rendu appelé depuis un serveur, `rendreDocument({ html, nom, corriger? })`, qui renvoie le PDF en octets ou chaque faute avec son passage (voir plus bas), et `lancerNavigateur()`, le même Chromium pour imprimer d'autres PDF. Mêmes besoins que la commande.
- `doc/` : la feuille (`document.css`, `composants/k-*.css`) et le JavaScript d'interactivité (`interactivite.js`) des Composants Éditoriaux `k-`, que `katalyx-doc` injecte dans chaque document avec les logos posés par `<img data-k-logo="logo-blanc">` (ADR 0016) et les illustrations, mises en ligne à la place d'un `data-k-illustration="<nom>"` (ADR 0022), et le Clavier d'une présentation commerciale, à la place d'un `data-k-clavier="vos-equipes|partage|katalyx"` (ADR 0020). Un document n'a donc qu'à employer les classes `k-` décrites par les Fiches d'Éditorial.

Tout est généré depuis la source des jetons du dépôt [KatalyxOrg/katalyx-design](https://github.com/KatalyxOrg/katalyx-design). Le code est sous licence MIT ; le nom et le logo Katalyx sont réservés (`TRADEMARKS.md`) ; les polices gardent leur licence OFL.

## La feuille d'un Support Produit

```css
@import "@katalyx/design/tailwind.css";
```

Cette ligne suffit : la feuille importe Tailwind (`tailwindcss`, à installer dans le Support, en v4) et `produit.css`, puis pose le pont. Ne pas importer `tailwindcss` une seconde fois. `produit.css` pose sur `body`, dans la couche `base`, le fond (`fond`), le texte (`texte`), la police (`police-texte`) et l'interligne du corps : les classes du Support les remplacent.

Le pont vide les palettes de Tailwind : seules existent les classes des rôles (`bg-surface`, `text-texte-secondaire`, `border-trait-controle`, `text-corps`, `font-demi-grasse`, `rounded-k`, `shadow-flottant`). L'espacement est l'échelle du Socle par son cran : `p-4` vaut 16 px, `gap-9` 64 px, et rien n'existe au-delà ; `h-controle` (32 px), `h-ligne` (36 px) et `min-h-cible` (24 px) nomment les trois hauteurs ; `m-0`, `p-0` et `inset-0` gardent leur cran zéro.

Chaque taille de texte pose aussi l'interligne de son rôle : `text-corps`, `text-legende` et `text-chapo` celui du corps, `text-titre-3` celui du sous-titre, `text-titre-2` et `text-titre-1` celui du titre, `text-chiffre` le serré. Un `leading-*` à côté l'emporte. Attention : `leading-6` existe encore dans Tailwind, mais il prend le 6e cran d'espacement, soit 32 px ; un interligne s'écrit `leading-corps`, `leading-titre`, `leading-sous-titre` ou `leading-serre`.

Un bloc qui doit garder son thème au milieu de l'autre, l'aperçu d'un e-mail par exemple, porte l'attribut : `<div data-theme="clair" className="bg-surface">`. Les rôles y reprennent leurs valeurs claires, même dans une page sombre.

## Les éléments propres à un Support Produit

Un élément que le paquet n'a pas (un kanban, un lecteur audio) fusionne ses classes avec le `cn` de `@katalyx/design/react`, réglé sur les rôles du pont : le `cn` par défaut de tailwind-merge prend `text-corps` pour une couleur et le retire à côté de `text-texte`. S'il est interactif, il prend `focusRing`, l'anneau de focus de Produit.

```tsx
import { cn, focusRing } from '@katalyx/design/react'

<button className={cn('rounded-k text-corps text-texte', focusRing, className)}>…</button>
```

## Le thème d'un Support Produit

Le Choix du thème (Système, Clair, Sombre) est mémorisé sur l'appareil dans le cookie `katalyx-theme` (ADR 0011). Le serveur le lit et pose l'attribut sur `<html>` dès le premier rendu, sans flash et sans Next :

```tsx
import { themeAttributes, themeFromCookies, UserMenu } from '@katalyx/design/react'

const theme = themeFromCookies(requete.headers.get('cookie'))
// <html lang="fr" {...themeAttributes(theme)}> … <UserMenu name={nom} theme={theme} onSignOut={sortir} />
```

Sans serveur, `THEME_SCRIPT` se pose dans un `<script>` en tête de `<head>`. Système ne pose aucun attribut : `produit.css` suit alors `prefers-color-scheme` ; l'impression reste en clair.

## Les garde-fous d'un Support

À la racine du Support, après l'installation du paquet et du skill à la même version :

```bash
npm install --save-exact @katalyx/design
npx skills add KatalyxOrg/katalyx-design#v<version> --skill design-system
npx katalyx-design init --declinaison <editorial|produit>
```

`init` écrit le script `"design:check": "katalyx-design verifier"`, les hooks PostToolUse et Stop de Claude Code dans `.claude/settings.json` (fusionnés avec ceux du Support), et `katalyx-design.json` (la Déclinaison, les règles actives, le Cliquet). On le relance à chaque montée du paquet : il ne touche qu'à ces trois entrées.

Un dossier du dépôt qui n'est pas le Support (une extension de navigateur, un autre build) se déclare à la main dans `katalyx-design.json`, par une liste de chemins depuis la racine : `"hors": ["plugin/"]`. Un chemin désigne un dossier ou un fichier, jamais un motif. `verifier` et les hooks ne jugent plus ce qui est dessous, et le Cliquet y baisse à zéro. La liste se relit dans le diff comme le Cliquet : elle n'écarte jamais une partie du Support qu'on ne veut pas corriger. `init` la garde.

Les règles de texte (`typographie-francaise`, `mots-creux`, `point-median`, `exclamation`) lisent le texte JSX, les props de texte (`title`, `aria-label`, `placeholder`, `alt`, `label`) et le premier argument de `toast()`. Un Support dont le texte affiché passe par une fonction (`t("…")`, `i18n.t("…")`) la déclare dans `katalyx-design.json` : `"fonctionsDeTexte": ["t", "i18n.t"]`, un nom simple ou pointé tel qu'il s'écrit à l'appel. Les règles de texte jugent alors le premier argument de chaque appel, chaîne ou gabarit littéral, où qu'il soit : dans le JSX, dans une prop, hors JSX. Sans déclaration, rien ne change. `init` la garde. La PR qui ajoute un nom absorbe les infractions ainsi révélées : `npx katalyx-design verifier --absorber=typographie-francaise,mots-creux,point-median,exclamation` ; seules les règles de texte, et seulement dans cette PR.

Un texte cité mot pour mot (un avis client, un témoignage) ne se corrige que dans sa typographie : il passe par une fonction de citation, déclarée à part, `"fonctionsDeCitation": ["cite"]`. Seule `typographie-francaise` juge le premier argument de ses appels ; `exclamation`, `mots-creux` et `point-median` ne le lisent pas. Un nom n'est jamais à la fois une fonction de texte et de citation. La PR qui ajoute une fonction de citation n'absorbe que `typographie-francaise`.

`npm run design:check` lance le lint des règles Floor et Reflex de la Déclinaison avec le Biome du paquet, à côté de l'ESLint du Support, passé par le Cliquet ; il contrôle les Levées, et l'accord du skill (`skills-lock.json`) et du paquet. La PR qui installe les garde-fous, ou qui monte le paquet avec une règle nouvelle, absorbe l'existant : `npx katalyx-design verifier --absorber=<règle>[,<règle>…]`. Le Cliquet ne fait ensuite que baisser.

### L'étape du workflow de déploiement

`design:check` bloque le déploiement : il entre dans le workflow du Support, après l'installation des dépendances et **avant la construction de l'image**. La base de la branche se lit dans l'historique : le dépôt est cloné en entier.

```yaml
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run design:check
      # … puis la construction et la publication de l'image.
```

## Le rendu d'un document depuis un serveur

`@katalyx/design/doc` rend un document Éditorial reçu en mémoire, avec les treize vérifications de `katalyx-doc`. Aucune option n'en désactive une. Le résultat porte aussi ses `avertissements` (densité, rythme, Tableaux et illustrations d'une présentation), qui ne bloquent jamais le rendu. Rien n'est écrit hors d'un dossier temporaire propre à chaque appel, retiré à la fin : deux rendus simultanés ne se gênent pas.

```ts
import { rendreDocument } from '@katalyx/design/doc'

const rendu = await rendreDocument({ html, nom: 'cahier-des-charges' })
if (rendu.ok) {
  // rendu.pdf : Uint8Array, rendu.html : le HTML livré, rendu.pages
  return new Response(rendu.pdf, { headers: { 'content-type': 'application/pdf' } })
}
// Refusé : rendu.erreur (entrée hors contrat, outil manquant) ou les vérifications en échec.
for (const v of rendu.verifications.filter((v) => v.etat === 'echec'))
  for (const faute of v.fautes) {
    // faute.regle : `mots-creux` ; faute.message : la phrase de la commande ;
    // faute.passage : { chemin: 'body > main > p:nth-of-type(2)', extrait: 'Découvrez notre offre.' }
  }
```

`corriger: true` pose d'abord dans le HTML reçu les espaces insécables qui manquent, comme `--corriger` ; `rendu.corrections` en donne le nombre. Le `passage` d'une faute manque quand elle tient au document entier (`lang`, une requête réseau, les polices ou le format du PDF) ; son `extrait` manque quand elle tient à l'élément seul (une image sans `alt`).

Le rendu lance Chromium et poppler à chaque appel (une à quelques secondes) : il se fait dans une route ou une tâche du serveur, jamais dans le rendu d'une page.

### Imprimer un autre PDF avec le même Chromium

Un PDF qui n'est pas un document Éditorial (une feuille d'émargement, une attestation au texte imposé, un pied numéroté par Chromium) ne passe pas par `rendreDocument`. `lancerNavigateur()` lance le Chromium du paquet, celui de la version de Playwright qu'il épingle, de la même façon que `rendreDocument` ; il renvoie le `Browser` de Playwright, dont le type est réexporté. Le Support ne déclare pas `playwright-core` : une montée du paquet change les deux ensemble.

```ts
import { lancerNavigateur } from '@katalyx/design/doc'

const navigateur = await lancerNavigateur()
try {
  const page = await navigateur.newPage()
  await page.setContent(html)
  const pdf = await page.pdf({
    format: 'A4',
    displayHeaderFooter: true,
    footerTemplate: '<p style="font-size: 9px">Page <span class="pageNumber"></span> sur <span class="totalPages"></span></p>',
  })
} finally {
  await navigateur.close()
}
```

Sans Chromium installé, `lancerNavigateur` lève `NavigateurIntrouvable`, dont le message donne la commande d'installation. Aucune des treize vérifications ne passe sur ce PDF : il reste à la charge du Support.

### Dans une sortie `standalone` de Next

`@katalyx/design/doc` lit sa feuille, ses Composants, ses polices, ses logos et ses illustrations sur le disque, à côté de son code, et `playwright-core` lit `browsers.json` à l'exécution. Ce sous-chemin seul reste donc hors du bundle du serveur, et ces fichiers sont copiés dans la sortie. Le reste du paquet est empaqueté par Next : externaliser `@katalyx/design` en entier ferait perdre aux Composants leur frontière `"use client"`, et chaque page qui en pose un répondrait 500.

```js
// next.config.mjs
export default {
  output: 'standalone',
  serverExternalPackages: ['@katalyx/design/doc'],
  outputFileTracingIncludes: {
    // La route qui rend les documents, ou '/**' pour toutes.
    '/api/cahier/**': [
      './node_modules/@katalyx/design/editorial.css',
      './node_modules/@katalyx/design/doc/**/*',
      './node_modules/@katalyx/design/polices/**/*',
      './node_modules/@katalyx/design/logos/**/*',
      './node_modules/@katalyx/design/illustrations/**/*',
      './node_modules/playwright-core/browsers.json',
    ],
  },
}
```

### Sur une image Debian

Le serveur a besoin du Chromium de la version de Playwright épinglée par le paquet (`playwright-core`, dans ses `dependencies`), et de poppler (`pdffonts`, `pdfinfo`). Dans l'image de production, après `npm ci` :

```dockerfile
FROM node:24-bookworm-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN apt-get update && apt-get install --yes --no-install-recommends poppler-utils \
  && rm -rf /var/lib/apt/lists/*
# … copie de l'application et de son node_modules, puis :
RUN npx playwright-core install --with-deps chromium-headless-shell
```

`npx playwright-core` prend la version installée dans `node_modules`, celle que le paquet attend ; `--with-deps` installe les bibliothèques système de Chromium. `PLAYWRIGHT_BROWSERS_PATH` garde le navigateur hors du dossier personnel, pour que l'utilisateur qui lance le serveur le trouve. Sans Chromium ou sans poppler, `rendreDocument` ne lève pas d'exception : il renvoie `ok: false` et une `erreur` qui donne la commande d'installation.
