# katalyx-design

Le design system de Katalyx : un Socle commun et deux Déclinaisons, Éditorial (katalyx.fr, mémos d'analyse, programmes de formation, propositions, présentations) et Produit (SaaS internes comme kstart et parkour, apps Flutter). Vocabulaire dans `GLOSSARY.md`. Le design system de Kather (`../kather/docs/design-system/`) sert de référence de méthode.

## Conventions

### Langue

Docs, tickets et ADR en français.

### Commits

Messages de commit au format [gitmoji](https://gitmoji.dev) : un emoji Unicode en tête, puis un résumé court (ex. `✨ Ajoute les jetons de couleur`). Utiliser l'emoji Unicode, pas le shortcode.

## L'usine

Un workspace pnpm (ADR 0014) : la racine, privée, est l'usine (`tokens/`, `chaine/`, `docs/`, `skills/`, `assets/`) ; `packages/design/` ne contient que ce qui part sur npm (`@katalyx/design`). Node 24 (`.nvmrc`), pnpm épinglé par `packageManager`.

- `pnpm verifier` : tout ce que la CI lance (Biome, typecheck, Vitest dont le test de dérive, knip). Un ticket n'est fini que si elle est verte. Une étape nouvelle s'ajoute dans `scripts/verifier.ts`.
- `pnpm design:tokens` : après toute modification de `tokens/`, d'une Fiche de `docs/design-system/` ou de `assets/logos/`. Régénère les feuilles et les logos du paquet, les colonnes de valeurs des Fiches et `skills/design-system/doc/`. N'écrit rien si un contrôle échoue.
- `pnpm polices` : seulement quand une police de `assets/polices/` ou `chaine/polices/polices.py` change (demande `uv`).
- `pnpm parcours` : sert la page du passage au lecteur d'écran (les Composants interactifs de Produit, leurs gestes et l'annonce attendue). À relancer pour chaque Fiche de Composant interactif avant de la passer Prête.
- `pnpm release <x.y.z>` : aligne la version, régénère, vérifie, commite `🔖 vX.Y.Z` et pose le tag, sans rien pousser. `pnpm release <x.y.z-rc.N>` pose une pré-version, publiée sous le dist-tag `next`.

Les sorties générées (`packages/design/*.css`, `polices/`, `logos/`, la copie de la doc) ne se modifient jamais à la main : le test de dérive les refuse.

## Agent skills

### Issue tracker

Issues et specs dans les GitHub Issues de `KatalyxOrg/katalyx-design` (via le CLI `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Les cinq labels canoniques par défaut (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context : un `GLOSSARY.md` et `docs/adr/` à la racine. See `docs/agents/domain.md`.
