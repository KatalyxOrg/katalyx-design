# Design system Katalyx

Le design system de Katalyx dit ce qui fait qu’un document, une page web ou un écran se reconnaît comme Katalyx : les couleurs, les polices, l’espacement, le logo, la façon d’écrire, les Composants et les règles qui les tiennent.

**Pour le lire, ouvrez le site : [design.katalyx.fr](https://design.katalyx.fr).** Chaque Fondation, chaque Composant et chaque Modèle y a sa page, avec ses exemples, ses règles et ses commandes. Le site est généré depuis ce dépôt à chaque version publiée.

## Un Socle et deux Déclinaisons

- **Le Socle** vaut pour tout ce que Katalyx produit : la personnalité (concret, net, proche), les couleurs, les polices, le logo, la rédaction, l’accessibilité.
- **Éditorial** sert ce qu’on lit, imprime ou présente : le site katalyx.fr, les mémos d’analyse, les propositions, les programmes de formation, les présentations.
- **Produit** sert ce qu’on utilise pour travailler : les outils internes comme kstart et parkour, et les apps.

Les [Principes](https://design.katalyx.fr/principes/) disent pourquoi.

## L’installer

Tout passe par le paquet npm [`@katalyx/design`](https://www.npmjs.com/package/@katalyx/design) et deux skills pour Claude Code, installés à la même version. Remplacez `<version>` par la dernière version publiée, que le site affiche dans sa barre de tête.

### Un écran de SaaS (Produit)

```bash
npm install --save-exact @katalyx/design@<version>
npm install tailwindcss lucide-react sonner
npx skills add KatalyxOrg/katalyx-design#v<version> --skill design-system
npx katalyx-design init --declinaison produit
```

Puis, dans la feuille globale, une seule ligne : `@import "@katalyx/design/tailwind.css";`. Les Composants React viennent de `@katalyx/design/react`.

### Un site (Éditorial au rendu web)

```bash
npm install --save-exact @katalyx/design@<version>
npm install tailwindcss
npx skills add KatalyxOrg/katalyx-design#v<version> --skill design-system
npx katalyx-design init --declinaison editorial
```

Puis `@import "@katalyx/design/tailwind-editorial.css";`, et chaque Composant se code depuis sa Fiche. La place du X, du Pierre, de l’orange et de l’ombre sur une page est dans [Où va quoi, sur le web](docs/design-system/editorial/regles.md#où-va-quoi-sur-le-web).

### Un document (Éditorial)

```bash
npx skills add KatalyxOrg/katalyx-design#v<version> --skill katalyx-doc --skill design-system
```

La commande `katalyx-doc` rend le HTML et le PDF, et refuse de livrer tant qu’une de ses vérifications échoue.

Le pas à pas de chaque tâche est dans [Bien démarrer](https://design.katalyx.fr/bien-demarrer/), et le détail du paquet dans [son README](packages/design/README.md).

## Ce que contient ce dépôt

- `docs/design-system/` : les Fiches, la source du texte du site et des skills ;
- `tokens/` : les valeurs, d’où le paquet et les Fiches sont générés ;
- `packages/design/` : le paquet publié sur npm ;
- `skills/` : les skills `design-system` et `katalyx-doc` ;
- `site/` : le site de documentation ;
- `GLOSSARY.md` et `docs/adr/` : le vocabulaire et les décisions.

Pour proposer un Composant ou corriger une Fiche, lisez [Contribuer](https://design.katalyx.fr/contribuer/), puis `CLAUDE.md`, qui décrit les commandes du dépôt.

## Licence

Le code est sous licence MIT ([LICENSE](LICENSE)). Le nom et le logo Katalyx sont réservés ([TRADEMARKS.md](TRADEMARKS.md)). Les polices gardent leur licence OFL.
