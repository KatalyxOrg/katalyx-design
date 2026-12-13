# @katalyx/design

Le design system Katalyx : un Socle et deux Déclinaisons, Éditorial et Produit. Ce paquet livre ce qui en sort :

- `@katalyx/design/produit.css` : les variables `--k-*` de Produit, en clair puis en sombre (attribut `data-theme="sombre"` sur `<html>`, ou réglage du système en l'absence d'attribut), avec les polices ;
- `@katalyx/design/tailwind.css` : le pont Tailwind v4, à importer après `produit.css` ;
- `@katalyx/design/editorial.css` : la feuille autonome des documents Éditoriaux ;
- `@katalyx/design/react` : les Composants de Produit, publiés par rang d'inventaire (aujourd'hui le Bouton, le Champ, la Zone de texte, la Liste de choix, la Case à cocher, le Statut, l'Étiquette, la Fenêtre, le Panneau, la Confirmation, le Menu et l'Infobulle). Ils demandent `react`, `react-dom` et `lucide-react` (et `sonner` pour l'Annonce, à venir) ; leur style est en classes Tailwind, que la ligne `@source` de `tailwind.css` fait générer. `className` ne sert qu'à la mise en page, les variantes passent par les props, et un lien passe par `render` (`<Button render={<Link href="/leads" />}>`) ;
- `@katalyx/design/polices/*` et `@katalyx/design/logos/*` : les fichiers bruts ;
- `@katalyx/design/email` : la fonction `email({ objet, titre, paragraphes, bouton?, pied, logo? })`, sans dépendance, qui renvoie le HTML (tableaux, toujours en clair, polices du système, un seul bouton orange) et le texte d'un e-mail transactionnel ; le logo est servi par jsDelivr à la version du paquet, et `logo` remplace son URL ;
- la commande `katalyx-design` : les garde-fous d'un Support (voir plus bas) ;
- la commande `katalyx-doc <document.html> [--sortie <dossier>]` : rend un document Éditorial (un HTML autonome) en HTML livré et en PDF, après douze vérifications qui bloquent le rendu. Elle a besoin de poppler (`pdffonts`, `pdfinfo`) et du Chromium de Playwright (`npx playwright-core@<version> install chromium-headless-shell`, la version étant celle dont dépend le paquet).
- `doc/` : la feuille (`document.css`, `composants/k-*.css`) et le JavaScript d'interactivité (`interactivite.js`) des Composants Éditoriaux `k-`, que `katalyx-doc` injecte dans chaque document avec les logos posés par `<img data-k-logo="logo-blanc">` (ADR 0016). Un document n'a donc qu'à employer les classes `k-` décrites par les Fiches d'Éditorial.

Tout est généré depuis la source des jetons du dépôt [KatalyxOrg/katalyx-design](https://github.com/KatalyxOrg/katalyx-design). Le code est sous licence MIT ; le nom et le logo Katalyx sont réservés (`TRADEMARKS.md`) ; les polices gardent leur licence OFL.

## La feuille d'un Support Produit

```css
@import "tailwindcss";
@import "@katalyx/design/produit.css";
@import "@katalyx/design/tailwind.css";
```

Le pont vide les palettes de Tailwind : seules existent les classes des rôles (`bg-surface`, `text-texte-secondaire`, `border-trait-controle`, `text-corps`, `font-demi-grasse`, `rounded-k`, `shadow-flottant`). L'espacement est l'échelle du Socle par son cran : `p-4` vaut 16 px, `gap-9` 64 px, et rien n'existe au-delà ; `h-controle` (32 px), `h-ligne` (36 px) et `min-h-cible` (24 px) nomment les trois hauteurs.

## Les garde-fous d'un Support

À la racine du Support, après l'installation du paquet et du skill à la même version :

```bash
npm install --save-exact @katalyx/design
npx skills add KatalyxOrg/katalyx-design#v<version> --skill design-system
npx katalyx-design init --declinaison <editorial|produit>
```

`init` écrit le script `"design:check": "katalyx-design verifier"`, les hooks PostToolUse et Stop de Claude Code dans `.claude/settings.json` (fusionnés avec ceux du Support), et `katalyx-design.json` (la Déclinaison, les règles actives, le Cliquet). On le relance à chaque montée du paquet : il ne touche qu'à ces trois entrées.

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
