# Le design system se distribue en public, sous une version unique, et son skill est copié dans chaque Support

Chaque Support doit recevoir les jetons, les polices, le logo et le skill du design system, puis leurs mises à jour. Aujourd'hui, chacun les recopie à la main. Six apps Next, au moins une app Flutter et des documents produits par un skill se déploient sans aucun registre privé ni jeton. Deux d'entre eux, katalyx-nextjs-starter et kataftools, sont publics.

On fait trois choix difficiles à défaire.

**Le dépôt katalyx-design devient public**, avec ses issues, à la première release. Rien n'y est secret, et ce choix supprime la question des jetons sur tous les canaux à la fois : `npm ci` dans Docker, la dépendance git Dart, `npx skills add`. Le code et les sorties sont sous MIT. Le nom Katalyx et le logo restent réservés (`TRADEMARKS.md`), et les polices gardent leur licence OFL.

**Tout le design system a une seule version** `vX.Y.Z`, portée par un tag git :

- le paquet npm `@katalyx/design`, publié sur npmjs comme `kather-relay` ;
- le paquet Dart `katalyx_design`, consommé par git au tag ;
- les skills `design-system` et `katalyx-doc`.

Une version majeure renomme ou retire un jeton de rôle ou un Composant. Une mineure ajoute quelque chose, ou change une valeur. Une corrective ne change aucun rendu voulu.

**Le skill `design-system` est copié dans chaque Support, au même tag que le paquet de ce Support.** Il embarque une copie générée de `docs/design-system/`. Un Support resté en v2 lit donc la doc de la v2, et jamais des règles qui ne correspondent pas à ses jetons. La montée de version est tirée par le Support, quand quelqu'un y travaille : le paquet et le skill montent dans la même PR. Aucune PR n'est poussée depuis katalyx-design, et une promotion de Composant (ADR 0003) ne force que le Support qui l'a demandée.

Décidé au ticket [Distribution : comment chaque Support consomme le design system](https://github.com/KatalyxOrg/katalyx-design/issues/12).

## Pistes écartées

- **Un dépôt privé et GitHub Packages** : il faudrait un jeton dans chaque `.npmrc`, dans chaque build Docker, dans chaque CI Flutter et dans chaque session d'agent dans le cloud, et le starter public ne s'installerait plus pour quelqu'un d'extérieur.
- **Un dépôt privé et des artefacts publics** : la doc resterait cachée alors que ses sorties seraient publiées, et la dépendance git Dart demanderait quand même un jeton.
- **Une version par paquet** (changesets) : les cibles sortent toutes de la même source DTCG et évoluent ensemble.
- **Le skill installé globalement sur chaque poste** : les sessions dans le cloud, Codex et Cursor en seraient privés, et il décrirait la dernière version à un Support resté sur une plus ancienne.
- **Le skill livré dans `node_modules`** (`skills experimental_sync`) : c'est expérimental, et il n'existe rien d'équivalent pour Flutter ni pour les dépôts sans JavaScript.
- **Dependabot** : il monterait le paquet sans le skill.
- **Une PR de montée ouverte dans chaque Support à chaque release** : elle pourrirait dans les Supports en sommeil et demanderait une GitHub App qui écrit partout.
- **Un CSS hébergé pour les documents** : un document Éditorial doit rester autonome, et une police injoignable est remplacée en silence par Chrome.

## Conséquences

- Avant de passer en public : un scan des secrets (gitleaks) sur tout l'historique, et le retrait des noms de projets clients de la carte. Les branches `proto/*` sont supprimées une fois leur ticket clos.
- `katalyx-doc` entre dans ce dépôt (`skills/katalyx-doc/`). La chaîne écrit le CSS Éditorial, les polices et les logos dans ses assets. Il s'installe globalement et suit la dernière version : un document est figé une fois produit. Il embarque sa propre copie testée du Floor du Socle et d'Éditorial, pour ne pas dépendre d'un skill `design-system` installé à côté.
- Les polices sont fournies dans chaque livraison, en woff2 variables pour le web et en instances statiques pour l'impression et pour Flutter. Plus aucun Support ne les charge depuis Google Fonts au moment de l'exécution.
- Les sorties générées sont versionnées dans git et couvertes par un test de dérive : paquet npm, paquet Dart, assets des skills, copie de la doc.
- Le futur starter dépendra de `@katalyx/design` et embarquera le skill épinglé : tout nouveau SaaS naîtra dans le design system. katalyx-nextjs-starter est archivé sans avoir migré (ADR 0007).
