# Trois Pilotes éprouvent le design system avant la v1, et les autres Supports migrent à leur reprise

Le design system ne sort pas en `v1.0.0` directement. Il est d'abord éprouvé sur des préversions `0.x` par **trois Pilotes** : `katalyx-doc` pour Éditorial, puis parkour et katalyx-nextjs-starter pour Produit. La `v1.0.0` n'est taguée que lorsque les trois ont abouti. Tant qu'on est en `0.x`, un jeton ou un rôle mal nommé se renomme sans le coût d'une version majeure (ADR 0006).

- **`katalyx-doc`** est le Pilote Éditorial, au moment où il entre dans `skills/katalyx-doc/`. Il cesse alors de prendre le site comme source de vérité et abandonne sa copie du CSS, des polices et des logos. Sa preuve : un mémo réel reproduit dans la direction « Aplats ».
- **parkour** est le Pilote Produit : ses écrans de travail à la chaîne (table dense, fiche en panneau) sont ceux qu'éprouve la direction « Registre ».
- **Le starter** suit immédiatement parkour, car chaque nouveau SaaS le copie : il ne doit pas les faire naître sur une préversion. Avec parkour, il donne à Produit les deux Supports qui permettent aux premiers Composants de naître (ADR 0003).

Un Pilote a abouti quand :
- toutes ses valeurs viennent du paquet ou des assets générés ;
- ses polices sont chargées depuis le paquet ;
- il ne viole aucune règle Floor ;
- ses écrans ou son document de preuve ont été relus face à sa direction (ADR 0004 ou 0005) ;
- chaque manque rencontré est devenu une issue, ou a été corrigé dans une `0.x`.

Les garde-fous dans les Supports ne sont pas exigés.

Décidé au ticket [Pilotes et ordre de migration](https://github.com/KatalyxOrg/katalyx-design/issues/14).

## Ordre

1. `katalyx-doc`, qui peut commencer avant que le dépôt passe en public, puisqu'il vit dedans.
2. Les préalables de l'ADR 0006 : scan gitleaks, noms de clients retirés de la carte, dépôt public, organisation npm `katalyx`. Les `0.x` se publient sur npmjs sous le dist-tag `next`.
3. parkour, puis le starter.
4. `v1.0.0`.
5. Les deux Déclinaisons avancent ensuite en parallèle. Côté Éditorial : katalyx-site (les photos générées sont remplacées avant sa mise en ligne), puis les formations, qui passent par des formes de `katalyx-doc`. Côté Produit : kstart.
6. Les Supports en sommeil (katapulse, katamdiag, kpartners, kataftools) n'ont pas d'échéance. Chacun migre la prochaine fois qu'on y travaille, avant tout autre travail. Ses corrections Floor connues, comme les néons de katamdiag, attendent ce moment, sauf s'il est publié ou montré à un client entre-temps.

## Pistes écartées

- **Sortir la v1 directement, puis migrer** : le premier renommage d'un jeton deviendrait une version majeure imposée à tous les Supports.
- **Un seul Pilote pour les deux Déclinaisons** : Éditorial et Produit n'ont ni les mêmes sorties ni les mêmes Composants (ADR 0003).
- **katalyx-site comme Pilote Éditorial** : le plus actif des Supports, mais aussi le plus lourd (rayon de 10 px à 0, photos à remplacer), et c'est une vitrine publique.
- **Le starter comme Pilote Produit** : il n'a presque pas d'écrans métier, donc il éprouverait peu la direction « Registre ».
- **Une échéance pour les Supports en sommeil** : elle forcerait des montées de version sur des Supports que personne ne touche, à l'inverse de la montée tirée par le Support (ADR 0006).

## Conséquences

- **Le paquet Dart `katalyx_design` n'est pas produit pour la v1.** Aucun Support Flutter n'est actif. Le paquet naîtra quand on reprendra un Support Flutter (kpartners), qui en sera le Pilote, à une version `vX.Y` quelconque : la version unique de l'ADR 0006 tient toujours. La chaîne de génération de la v1 n'a donc pas d'émetteur Flutter.
- Les formations ne gardent pas leur propre build : leurs programmes et leurs slides deviennent des formes de `katalyx-doc`. La forme « présentation » attend la décision sur la chaîne de production des documents Éditoriaux.
