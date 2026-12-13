# Les garde-fous des Supports sont livrés par le paquet, et Biome tourne à côté de l'ESLint du Support

Aucun Support ne vérifie aujourd'hui le design : la CI de parkour, de kstart et de katalyx-site ne fait que déployer, et 38 classes de la palette Tailwind par défaut (`bg-blue-500`…) traînent dans leur code. Le pont `@theme inline` de l'ADR 0009 vide ces namespaces : ces classes ne produiront plus rien, sans prévenir. Les Supports Next lintent avec ESLint (`eslint-config-next`), alors que Kather, dont on reprend la méthode, juge son code avec 96 règles GritQL sur Biome, un cliquet, deux hooks Claude Code et un relecteur sans contexte.

**Les garde-fous viennent tous de `@katalyx/design`**, par une commande `katalyx-design`, comme `katalyx-doc`. Les règles, leur config et leur moteur montent donc avec le paquet et le skill, dans la même PR (ADR 0006). Un Support n'en reçoit que ce qu'écrit `katalyx-design init --declinaison <editorial|produit>`, idempotent et relancé à chaque montée de version :

- le script `"design:check": "katalyx-design verifier"` ;
- les hooks PostToolUse (Floor sur le fichier modifié, `verifier --floor`) et Stop (fichiers modifiés de la branche ; il refuse l'arrêt une fois, puis laisse passer avec un message) dans `.claude/settings.json` ;
- `katalyx-design.json` à la racine, qui porte la Déclinaison du Support et son cliquet.

**Biome est embarqué et épinglé par le paquet.** La commande le lance en `preset: none`, avec les règles GritQL reprises de Kather, à côté de l'ESLint du Support, qui ne change pas.

**`katalyx-design verifier`** fait trois choses, et rien d'autre (ni les tests du Support, ni son ESLint, ni capture) :

1. le lint des règles du design system, Floor et Reflex, passé par le cliquet ;
2. le contrôle des Levées : un Floor, un identifiant inconnu, une raison de moins de 24 caractères ou copiée d'une autre Levée sont refusés ;
3. l'accord du skill et du paquet : la version de `skills-lock.json` égale celle de `@katalyx/design`.

**Le cliquet** compte les infractions par fichier et par règle. Le compte ne peut que baisser, une nouvelle paire est refusée, et `--absorber=<règle>` absorbe l'existant dans la PR qui active une règle ou monte le paquet. Ces entrées sont une dette, pas des Levées : une infraction Floor peut y figurer pendant la migration d'un Support, mais aucune ne peut y être ajoutée ensuite.

**Une étape `npm run design:check`** entre dans le workflow de chaque Support, avant la construction de l'image : elle bloque le déploiement. Les hooks ne protègent que les sessions Claude Code ; Codex et Cursor s'en remettent à la boucle du skill.

**Les Planches et les captures comparées ne vivent que dans katalyx-design** : une Planche par Composant Produit, en clair et en sombre, et ses captures de référence prises dans Docker. Un Support n'a ni catalogue ni capture de référence ; une PR qui touche l'interface joint des captures des écrans touchés, pour le relecteur.

**Les garde-fous entrent dans la `v1.0.0`.** Les Pilotes les essuient en `0.x` sans que leur aboutissement en dépende (ADR 0007), et aucun Support hors Pilote ne migre sans eux.

Décidé au ticket [Garde-fous dans les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/15).

## Le premier lot de règles

- **Floor** :
  - couleur en dur : hex, `rgb()`, valeur arbitraire `bg-[#…]`, et classe de couleur que le pont ne définit pas ;
  - police hors design system : `next/font/google`, `@fontsource`, `font-family` en dur ;
  - dégradé, halo ou néon ;
  - émoji en guise d'icône, et bouton fait d'une seule icône sans nom accessible ;
  - orange employé comme couleur de statut ;
  - icône posée sur une pastille orange clair ;
  - `className` qui touche à l'orange sur un Composant de `@katalyx/design/react` ;
  - typographie française et mots interdits, dans le texte JSX, les props de texte (`title`, `aria-label`, `placeholder`, `alt`, `label`) et le premier argument de `toast()`, et nulle part ailleurs.
- **Reflex** :
  - `className` qui change la couleur, le rayon ou la typographie d'un Composant (ADR 0008) ;
  - rayon en dur ;
  - point d'exclamation dans un texte d'interface.

Les autres Reflex détectables (`<button>` brut hors Composant, espacements en dur…) entrent ensuite, un par un, absorbés par le cliquet.

Les Levées s'écrivent comme chez Kather : `biome-ignore lint/plugin/<id>: <raison>` pour une règle de lint, `// levée: <id> — <raison>` (ou `/* … */` en CSS) pour une règle vérifiée par la relecture.

## Ce qui reste à la relecture

Le relecteur sans contexte de Kather est repris tel quel. Le skill le lance une fois la commande verte. Il juge les règles dont le vérificateur est « relecture », la fidélité aux Fiches, les Levées et leurs raisons, les captures jointes et le Finish. Son verdict (« corriger » ou « fusionnable », 8 constats au plus) est collé dans la PR et ne bloque pas : Victor fusionne. Le passage au lecteur d'écran reste exigé pour qu'une Fiche de Composant interactif passe Prête (ADR 0012).

## Pistes écartées

- **Un plugin ESLint** `@katalyx/design/eslint` : il faudrait réécrire les règles de Kather en JS, et passer par `@eslint/css` pour le CSS.
- **Faire passer les Supports à Biome** : un chantier de plus dans chaque Support, sans gain pour le design system.
- **Recopier les règles ou la config dans chaque Support** : elles ne monteraient plus avec le paquet et le skill.
- **Des captures de référence dans les Supports** : leurs écrans changent trop souvent pour que les références vaillent leur coût.
- **Pas de CI, comme Kather** : les hooks ne protègent que les sessions Claude Code, alors qu'une personne ou un autre agent peut pousser sur `main` d'un Support en production.
- **Un extrait de `settings.json` à recopier à la main** : six Supports et plus, et un oubli ne se voit pas.
- **Déduire la Déclinaison du CSS importé**, et tenir le cliquet dans un fichier à part : deux sources pour une seule configuration.

## Conséquences

- Les garde-fous Flutter (`dart analyze`, règles maison) sont hors périmètre : ils naîtront avec le chantier Dart et le Pilote kpartners (ADR 0007, 0009).
- La chaîne `katalyx-doc` gagne deux vérifications de Rédaction (amendement de l'ADR 0010). katalyx-site, en Next, passe par la commande, avec les règles d'Éditorial.
- Un test de katalyx-design vérifie que chaque règle dont le vérificateur est le lint a sa règle GritQL, et l'inverse, comme chez Kather.
- Le paquet dépend de Biome, épinglé exactement.
