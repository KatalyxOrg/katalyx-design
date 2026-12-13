# Sources du logo

Les quatre SVG de ce dossier sont ceux de la charte graphique (dossier `Logos/`), sans modification : `Black/Logo-Black.svg` → `logo-noir.svg`, `White/Logo-white.svg` → `logo-blanc.svg`, `Black/X-black.svg` → `symbole-noir.svg`, `White/X-white.svg` → `symbole-blanc.svg`. Le logo est une Signature : ses couleurs (`#1B1B1E`, blanc, `#E85431`) ne se changent pas (ADR 0002).

`pnpm design:tokens` en tire les logos déclinés de `packages/design/logos/` : les mêmes SVG aux identifiants internes préfixés, et `logo-email.png`, le logo noir rendu sur le papier, 320 px de large, pour l'e-mail (ADR 0012). Le nom et le logo sont réservés (`TRADEMARKS.md`).

`assets/depot-icone.*` n'est pas le logo Katalyx : c'est l'icône du dépôt.
