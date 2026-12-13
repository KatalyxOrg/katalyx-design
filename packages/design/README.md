# @katalyx/design

Le design system Katalyx : un Socle et deux Déclinaisons, Éditorial et Produit. Ce paquet livre ce qui en sort :

- `@katalyx/design/produit.css` : les variables `--k-*` de Produit, en clair puis en sombre (attribut `data-theme="sombre"` sur `<html>`, ou réglage du système en l'absence d'attribut), avec les polices ;
- `@katalyx/design/tailwind.css` : le pont Tailwind v4, à importer après `produit.css` ;
- `@katalyx/design/editorial.css` : la feuille autonome des documents Éditoriaux ;
- `@katalyx/design/polices/*` et `@katalyx/design/logos/*` : les fichiers bruts.

Tout est généré depuis la source des jetons du dépôt [KatalyxOrg/katalyx-design](https://github.com/KatalyxOrg/katalyx-design). Le code est sous licence MIT ; le nom et le logo Katalyx sont réservés (`TRADEMARKS.md`) ; les polices gardent leur licence OFL.
