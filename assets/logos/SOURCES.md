# Sources du logo

Les quatre SVG de ce dossier viennent de la charte graphique (dossier `Logos/`) : `Black/Logo-Black.svg` → `logo-noir.svg`, `White/Logo-white.svg` → `logo-blanc.svg`, `Black/X-black.svg` → `symbole-noir.svg`, `White/X-white.svg` → `symbole-blanc.svg`. Les symboles sont restés tels quels. Dans les deux logos, le slogan « Digital Performance » est devenu « AI & Digital Performance » : « AI & » est tracé dans la même police que le reste du slogan (Sora Regular, corps 63, approche de 7,56 px, soit 12 %), son A aligné sur le K, et « Digital Performance » est décalé d'autant, sans autre retouche. `logo-encre.svg` est le logo monochrome que prévoit la charte (p. 6) : le tracé de `logo-noir.svg`, où l'orange est passé au `#1B1B1E` du texte, sans autre retouche (ADR 0021). Le logo est une Signature : ses couleurs (`#1B1B1E`, blanc, `#E85431`) ne se changent pas (ADR 0002).

`pnpm design:tokens` en tire les logos déclinés de `packages/design/logos/` : les mêmes SVG aux identifiants internes préfixés, et `logo-email.png`, le logo noir rendu sur le papier, 320 px de large, pour l'e-mail (ADR 0012). Le nom et le logo sont réservés (`TRADEMARKS.md`).

`assets/depot-icone.*` n'est pas le logo Katalyx : c'est l'icône du dépôt.
