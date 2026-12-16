# Deux Pilotes éprouvent le design system avant la v1, et les autres Supports migrent à leur reprise

Le design system ne sort pas en `v1.0.0` directement. Il est d'abord éprouvé sur des préversions `0.x` par **deux Pilotes** : `katalyx-doc` pour Éditorial, puis parkour pour Produit. La `v1.0.0` n'est taguée que lorsque les deux ont abouti. Tant qu'on est en `0.x`, un jeton ou un rôle mal nommé se renomme sans le coût d'une version majeure (ADR 0006).

- **`katalyx-doc`** est le Pilote Éditorial, au moment où il entre dans `skills/katalyx-doc/`. Il cesse alors de prendre le site comme source de vérité et abandonne sa copie du CSS, des polices et des logos. Sa preuve : un mémo réel reproduit dans la direction « Aplats ».
- **parkour** est le Pilote Produit : ses écrans de travail à la chaîne (table dense, fiche en panneau) sont ceux qu'éprouve la direction « Registre ».

Un Pilote a abouti quand :
- toutes ses valeurs viennent du paquet ou des assets générés ;
- ses polices sont chargées depuis le paquet ;
- il ne viole aucune règle Floor ;
- ses écrans ou son document de preuve ont été relus face à sa direction (ADR 0004 ou 0005) ;
- chaque manque rencontré est devenu une issue, ou a été corrigé dans une `0.x`.

Les garde-fous dans les Supports ne sont pas exigés.

Décidé au ticket [Pilotes et ordre de migration](https://github.com/KatalyxOrg/katalyx-design/issues/14), amendé en décembre 2026.

## Amendement : le starter n'est plus un Pilote

L'ADR prévoyait un troisième Pilote, katalyx-nextjs-starter, juste après parkour. Il est abandonné : un nouveau starter maison le remplacera plus tard. Le dépôt est archivé, pour qu'aucun SaaS ne naisse de ses anciens composants.

- **Il n'est pas remplacé avant la v1.** Produit n'est donc éprouvé que par un Support. C'est un risque accepté : si la migration suivante révèle un mauvais nom, une `2.0.0` ne touchera que parkour.
- **kstart migre en premier après la v1**, pour que ce risque se découvre tôt.
- **Le futur starter vient après kstart** : il partira de ce que kstart et parkour ont en commun.

## Ordre

1. `katalyx-doc`, qui peut commencer avant que le dépôt passe en public, puisqu'il vit dedans. Abouti le 14/12/2026.
2. Les préalables de l'ADR 0006 : scan gitleaks, noms de clients retirés de la carte, dépôt public, organisation npm `katalyx`. Les `0.x` se publient sur npmjs sous le dist-tag `next`.
3. parkour. Abouti le 15/12/2026.
4. `0.4.0`, qui règle les manques restants des deux Pilotes ; parkour y passe et l'éprouve.
5. `v1.0.0`, qui reprend la dernière `0.4.x` sans rien y ajouter.
6. kstart, puis le futur starter. Côté Éditorial, en parallèle : katalyx-site (les photos générées sont remplacées avant sa mise en ligne), puis les formations, qui passent par des formes de `katalyx-doc`.
7. Les Supports en sommeil (katapulse, katamdiag, kpartners, kataftools) n'ont pas d'échéance. Chacun migre la prochaine fois qu'on y travaille, avant tout autre travail. Ses corrections Floor connues, comme les néons de katamdiag, attendent ce moment, sauf s'il est publié ou montré à un client entre-temps.

## Pistes écartées

- **Sortir la v1 directement, puis migrer** : le premier renommage d'un jeton deviendrait une version majeure imposée à tous les Supports.
- **Un seul Pilote pour les deux Déclinaisons** : Éditorial et Produit n'ont ni les mêmes sorties ni les mêmes Composants (ADR 0003).
- **katalyx-site comme Pilote Éditorial** : le plus actif des Supports, mais aussi le plus lourd (rayon de 10 px à 0, photos à remplacer), et c'est une vitrine publique.
- **kstart comme deuxième Pilote Produit, à la place du starter** : la v1 attendrait une migration entière, pour un risque qui ne coûte qu'une version majeure à un seul Support.
- **Une échéance pour les Supports en sommeil** : elle forcerait des montées de version sur des Supports que personne ne touche, à l'inverse de la montée tirée par le Support (ADR 0006).

## Conséquences

- **Le paquet Dart `katalyx_design` n'est pas produit pour la v1.** Aucun Support Flutter n'est actif. Le paquet naîtra quand on reprendra un Support Flutter (kpartners), qui en sera le Pilote, à une version `vX.Y` quelconque : la version unique de l'ADR 0006 tient toujours. La chaîne de génération de la v1 n'a donc pas d'émetteur Flutter.
- Les formations ne gardent pas leur propre build : leurs programmes et leurs slides deviennent des formes de `katalyx-doc`.
