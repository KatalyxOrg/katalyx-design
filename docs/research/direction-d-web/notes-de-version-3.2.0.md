## 3.2.0 : la direction D sur le web

Un site Éditorial peut prendre les formes des documents : le X, Pierre, les Feuilles, le Bandeau et le Disque, avec un dosage à lui. Rien n'est renommé ni retiré. Les documents, les présentations et Produit ne changent pas.

![L'Ouverture de page et les Feuilles, sur écran large et sur écran étroit](https://raw.githubusercontent.com/KatalyxOrg/katalyx-design/v3.2.0/docs/research/direction-d-web/exemples.png)

### Un site web

Vos classes actuelles gardent leur valeur : rien ne bouge tant que vous ne reprenez pas vos pages. **Une seule chose bloque à la montée : le halo.**

- **Footer** : retirez le halo et le grain dans la PR qui monte le paquet. `degrade-ou-halo` n'exempte plus `site-footer`, et son infraction n'entre pas au Cliquet. Le X prend leur place, derrière la photo du footer.
- **Le X** : servez `@katalyx/design/motif/x-sur-clair.svg` et `x-sur-encre.svg`, et posez-les en `<img alt="">`. Deux places seulement : l'Ouverture de page et le footer. Aucun texte ne passe dessus sans bloc opaque.
- **Ouverture de page** : la photo devient un bloc séparé des bords, devant le X, avec son ombre. Les pages de conversion et de texte prennent la variante sobre.
- **Fonds** : `bg-fond-discret` devient `bg-fond-pierre-clair` pour un bloc discret, un Encadré ou une section secondaire. L'Encadré « attention » reste sur `bg-fond-discret`. `bg-fond-pierre` sert à une section de Feuilles, une par page.
- **Titres** : le Bandeau pour les sections principales, jamais deux de suite.
- **Numéros** : le carré noir des Étapes et des Sections devient un Disque orange (`rounded-full`).
- **Orange** : un seul grand par page, le Billet, sinon le chiffre décisif dans son Disque. L'orange reste sous 5 % de la page.
- **Ombre** : `shadow-recouvrement`, sous un bloc qui en recouvre un autre, et là seulement.
- **Diagonales** : `-skew-x-pente`, pour qu'elles soient toutes parallèles.
- **Focus** : l'anneau passe à l'encre (`outline-texte`) sur Pierre et sur l'orange.

Le tableau « Où va quoi, sur le web » est dans les [règles d'Éditorial](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/design-system/editorial/regles.md#où-va-quoi-sur-le-web). Chaque Fiche concernée a un exemple web, sur écran large et sur écran étroit. La décision est dans l'[ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md).
