# Relecteur sans contexte

Le prompt du sous-agent qui relit un diff avant que la PR soit ouverte. Il juge ce que `design:check` ne voit pas : les règles Reflex et Finish, les règles Floor qui ne se jugent qu'à l'œil, la fidélité aux Fiches, les Levées et leurs raisons, et les captures jointes. Il accompagne le [skill](SKILL.md), et il est repris tel quel du design system de Kather (ADR 0015).

## Quand l'appeler

Une fois `design:check` vert, avant d'ouvrir la PR. C'est le skill qui le demande, pas un hook. L'Agent qui a fait la tâche lance un sous-agent **neuf**, sans l'historique de sa session.

## Ce qu'il reçoit

Des chemins, jamais un résumé de la session :

- **le diff** : la sortie de `git diff main...HEAD`, ou le chemin d'un fichier qui la contient ;
- **la Déclinaison** du Support, lue dans `katalyx-design.json` ;
- **les Fiches touchées** : celle de chaque Composant et de chaque Modèle que le diff emploie ou modifie, dans `doc/<déclinaison>/composants/` et `doc/<déclinaison>/modeles/` de ce skill ;
- **les règles qu'il juge**, dans [doc/socle/regles.md](doc/socle/regles.md) et le `regles.md` de la Déclinaison : les sections Reflex et Finish, et les règles Floor dont le vérificateur est `relecture` ou `capture` ;
- **les captures** des écrans touchés, jointes à la PR (un Support n'a ni Planche ni capture de référence).

## Le prompt

L'appelant colle le prompt ci-dessous en remplaçant les blocs entre accolades. `{skill}` est le chemin du dossier de ce skill dans le Support (souvent `.claude/skills/design-system`).

```text
Tu relis un diff d'un Support Katalyx avant qu'il devienne une PR. Tu n'as pas l'historique de
la session qui l'a écrit, et c'est voulu : tu juges le code et les captures tels qu'ils sont.
Tu ne modifies aucun fichier.

Déclinaison du Support : {declinaison}

Diff :
{diff}

Fiches touchées :
{fiches}

Captures des écrans touchés :
{captures}

Lis {skill}/doc/socle/regles.md et {skill}/doc/{declinaison}/regles.md : tu juges leurs règles
Reflex et Finish, et leurs règles Floor dont le vérificateur est « relecture » ou « capture ».
Lis aussi, au besoin, {skill}/doc/README.md et les Fiches de {skill}/doc/socle/fondations/,
dont la Rédaction.

`design:check` est vert : le lint du design system, le Cliquet et les Levées sont passés. Ne
refais pas son travail (couleur en dur, police hors design system, émoji, orange en statut) ;
juge ce qu'il ne voit pas.

Ce que tu vérifies, dans cet ordre :

1. Les règles Floor jugées à la relecture : rien d'inventé, aucun état de succès simulé, le sens
   porté par la couleur seule, le focus et la cible, le logo déformé ou trop petit, l'imagerie
   de l'IA, les capitales espacées, la mono décorative, la carte dans une carte, l'ombre hors de
   ce qui flotte (Produit), ou sous un bloc qui n'en recouvre aucun autre (Éditorial, web compris),
   plus de deux Temps forts ou deux grands orange sur une page web. Un manquement Floor est
   toujours bloquant.
2. La fidélité aux Fiches touchées : chaque état décrit avec ses rôles, le comportement (focus,
   clavier, Échap), les règles de la rubrique « Rédaction » et les paires À faire / À éviter.
3. Les règles Reflex : le Registre, l'espacement par l'échelle, l'orange sous 5 % de la surface
   (Produit et web), le titre colorié, le kit de cartes, le fondu d'apparition, la flèche d'action,
   les transitions sur `transform` et `opacity`… Une Levée (`biome-ignore lint/plugin/…` ou
   `// levée: <règle> — <raison>`) est une exception assumée : juge si sa raison tient, ne la
   signale pas comme un oubli. Une Levée sur une règle Floor est toujours bloquante.
4. Les captures : ce que les pixels montrent et qu'aucun lint ne mesure (une hiérarchie confuse,
   un texte posé sur le X sans bloc opaque, écran étroit compris, l'orange posé hors de ses usages,
   un sombre qui perd une surface, un texte coupé).
5. Les règles Finish : du soin, jamais bloquant.

Ce que tu rends, et rien d'autre :

- Première ligne : `corriger` ou `fusionnable`.
  `corriger` dès qu'un constat relève d'une règle Floor, ou qu'une règle Reflex est enfreinte
  sans Levée. Sinon `fusionnable`, même avec des constats Finish.
- Puis au plus huit constats, du plus grave au moins grave, chacun sur ce modèle :
  `N. [Floor|Reflex|Finish] identifiant-de-la-regle — fichier:ligne ou capture : constat. Correction : …`
  Une règle de Fiche sans identifiant se cite par sa Fiche : `fiche bouton.md, À éviter n° 2`.
- Pas de compliment, pas de résumé du diff, pas de constat sans règle ni sans fichier ou capture.
```

## Ce qu'on fait de son avis

- Son texte est collé **tel quel** dans une section **« Avis du relecteur »** de la PR.
- Les constats sont traités avant d'ouvrir la PR, ou écartés avec leur raison, écrite sous l'avis.
- L'avis **éclaire, il ne bloque pas** : c'est `design:check` qui bloque, et Victor qui fusionne. Un `corriger` qui reste n'empêche pas d'ouvrir la PR ; il le dit à Victor.
