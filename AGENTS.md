# katalyx-design

Les design systems de Katalyx : celui des contenus publics (katalyx.fr, mémos d'analyse en HTML, programmes de formation) et celui des SaaS internes (kstart, parkour…). Le design system de Kather (`../kather/docs/design-system/`) sert de référence de méthode.

## Conventions

### Langue

Docs, tickets et ADR en français.

### Commits

Messages de commit au format [gitmoji](https://gitmoji.dev) : un emoji Unicode en tête, puis un résumé court (ex. `✨ Ajoute les jetons de couleur`). Utiliser l'emoji Unicode, pas le shortcode.

## Agent skills

### Issue tracker

Issues et specs dans les GitHub Issues de `KatalyxOrg/katalyx-design` (via le CLI `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Les cinq labels canoniques par défaut (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context : un `GLOSSARY.md` et `docs/adr/` à la racine. See `docs/agents/domain.md`.
