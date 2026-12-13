# État des lieux visuel des Supports (décembre 2026)

Relevé factuel, sans recommandation, de l'identité Katalyx telle qu'elle est appliquée aujourd'hui. Chemins relatifs au dossier `Katalyx/`.

## En bref

- Seul l'orange `#E85431` est commun à presque tous les Supports (les formations utilisent `#E8553A`).
- Quatre familles de typographie coexistent, et aucune n'est celle de la charte PDF :
  - **Charte PDF** : Sora et Avenir Next. Employées nulle part.
  - **Site et mémos** : Bricolage Grotesque et Schibsted Grotesk.
  - **Formations** : Archivo, Inter et JetBrains Mono.
  - **SaaS** : DM Sans et Geist Mono, ou Geist pour katamdiag.
- Le thème diffère aussi : le site n'a qu'un thème clair, les mémos et les SaaS ont un thème sombre, et katamdiag est sombre par défaut.

## Charte graphique (PDF, 14 pages)

Fichier : `charte_graphique/Katalyx-Charte Graphique.pdf`.

- **Couleurs principales** : orange `#E85431` et presque-noir `#1B1B1E`. Neutres : `#525252` et `#F5F5F5`.
- **Couleurs secondaires** : `#F4E3D7`, `#0D1B2A`, `#E2194C` et un rose (RGB 255-153-179). Elles ne servent jamais au texte et s'emploient en petite quantité.
- **Couleurs d'état** : celles de Material par défaut (`#D32F2F`, `#4CAF50`, `#FFC107`, `#2196F3`).
- **Typographie** : Sora pour les titres, Avenir Next pour le texte.
- **Logo** :
  - taille minimale de 32 px pour le symbole et de 140 px pour le logo complet ;
  - zone de protection en ×1,618 ;
  - fond uni, noir par défaut, ou photo si le contraste atteint AA ;
  - version monochrome autorisée ;
  - à éviter : rotation, déformation, recoloration, contour, transparence, encadré, logotype seul.
- Fichiers du logo : `charte_graphique/Logos` (versions Black, White et #BizTech).

## katalyx-site

Stack : Next 16, Tailwind v4, sans shadcn.

- **Jetons** : tout est dans `src/app/globals.css` (606 lignes), en variables CSS reprises par `@theme inline`.
- **Couleurs** :
  - `--primary #e85431` ;
  - texte posé sur l'orange : noir `#0b0b0b` ;
  - texte orange sur fond blanc : `--primary-strong #b53a1c`, pour passer AA ;
  - encre `#0b0b0b`, papier `#f2f2f2`, bordures `#dedede` et `#c4c4c4` ;
  - couleurs d'état atténuées : `#b8341d`, `#2f6b3a`, `#b07b15`, `#1e4ea0`.
- **Formes** : rayon de 10 px, pas de jeton d'ombre.
- **Typographie** : Bricolage Grotesque pour les titres, Schibsted Grotesk pour le texte. Instrument Serif est aussi importé.
- **Thème** : clair uniquement (ADR 0004 du site).
- **Composants** : une vingtaine, écrits à la main, dans `src/components/ui`.
- **Docs** : `docs/design-brief.md` et les ADR 0003 à 0005. L'ADR 0005 fixe le logo, l'orange et le noir, et laisse la typographie libre.
- **Prototype de refonte** (`Katalyx-Prototype-Refonte-Design.pdf`) : trois directions ont été comparées, « Atelier », « Signal » et « Système ». La recommandation retient Atelier comme base, avec trois modules empruntés à Système.

## Mémos d'analyse

Fichiers : `analyses/Katalyx_*.html`.

- Chaque mémo est un fichier HTML autonome, avec un seul `<style>` en ligne et les mêmes jetons que le site.
- Contrairement au site, ils ont un thème sombre (`prefers-color-scheme` et une bascule `data-theme`).
- Trois mémos d'un même client ont un style identique à l'octet près. Seul le mémo d'un autre client a une règle `@page` pour l'A4.
- Ils sont produits par le skill `katalyx-doc` (`~/.claude/skills/katalyx-doc/`), qui embarque son propre `assets/katalyx.css`, les polices en woff2 et les logos. Ce skill désigne le site comme source de vérité.

## Formations

Fichiers : `formations/`, avec une charte à part dans `formations/commun/assets/`.

- **Feuilles de style** : `katalyx-doc.css` pour les documents A4, `katalyx-slides.css` pour les présentations en 16:9.
- **Couleurs** : accent `#E8553A` (et non `#E85431`), encre `#0E0E0E`.
- **Typographie** : Archivo, Inter et JetBrains Mono.
- **Formes** : rayons exprimés en mm.
- **Production des PDF** : Chrome headless, via `commun/build.py` et `dev_ia_avance/render.sh`.
- Programmes en PDF : le dossier d'un client dans `formations/`, et `katalyx-site/public/programmes/`.

## Autres Supports

- `offres/` : des fichiers markdown exportés en PDF, sans style propre.
- `guide-dev-ia.html` : polices Bricolage et Schibsted, et en plus le `#1B1B1E` de la charte.
- `katalyx-montage` a sa propre charte de montage vidéo :
  - fond `#141414` avec un halo orange ;
  - sous-titres en capitales grasses, en blanc ;
  - repères orange.

## SaaS internes

| Support | Stack | Accent / fonds | Typographie | Thème sombre |
|---|---|---|---|---|
| kstart, parkour, katapulse, katalyx-nextjs-starter | Next 16, Tailwind v4, `ui/` écrit à la main (13 à 18 composants), jetons dans `globals.css` | `#e85431`, fond `#fafafa`, texte `#1a1a1a`, rayon de 8 px | DM Sans et Geist Mono | oui, suit le système |
| katamdiag | Next 16, Tailwind v4 | `#E85431` plus des accents néon (cyan, violet, rose) | Geist | sombre par défaut |
| kpartners (Flutter) | Material 3, `lib/themes/theme.dart` | schéma dérivé de l'orange | google_fonts | oui |
| kataftools (Flutter) | paquet de widgets partagés, sans thème | | | |
| appelsoffre | pas d'interface ; les réponses passent du HTML au PDF via `katalyx-doc` | | | |

- Aucun de ces Supports n'utilise shadcn, Radix ou MUI.
- kstart, parkour, katapulse et le starter partagent la même lignée : le fichier `ui/button.tsx` est identique.
- Il n'existe aucun paquet partagé de composants web.

## Kather (référence de méthode)

- Les jetons sont au format DTCG, dans `packages/design/tokens/*.tokens.json`.
- Un fichier `kather.resolver.json` déclare les modificateurs : thème, transparence, mouvement et décor.
- La chaîne de génération (`@terrazzo/parser`, lancée par `pnpm tokens`) produit vers `generated/` les sorties suivantes :
  - les variables CSS ;
  - les classes de typographie ;
  - les jetons pour les e-mails et pour la scène 3D ;
  - les jetons pour le natif ;
  - les icônes.
- Des tests de garde-fous vérifient les contrastes et l'accessibilité.
