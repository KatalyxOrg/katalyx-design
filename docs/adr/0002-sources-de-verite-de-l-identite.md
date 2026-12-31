# Sources de vérité de l'identité

La charte graphique PDF n'est appliquée nulle part : ni ses polices, ni ses couleurs secondaires, ni ses couleurs d'état. Le design system la **remplace** et devient la seule source de vérité de l'identité Katalyx. Le Socle reprend le logo, ses fichiers et ses règles (tailles minimales, zone de protection ×1,618, fonds, interdits). La charte est archivée comme document historique. Si un tiers a un jour besoin d'une charte en PDF, elle sera produite à partir du design system.

**Toute valeur brute vit dans le Socle** : couleur, police, rayon, espacement. Une Déclinaison n'en crée aucune. Elle choisit parmi les valeurs du Socle et leur donne un rôle. Ainsi, le 10 px du site et le 8 px des SaaS ne sont plus deux identités, mais deux choix dans la même échelle.

Décidé au ticket [Sources de vérité de l'identité](https://github.com/KatalyxOrg/katalyx-design/issues/7).

## Valeurs retenues

- **Orange** : `#E85431`, et `#B53A1C` pour le texte orange sur blanc. Le `#E8553A` des formations disparaît.
- **Polices** : Bricolage Grotesque pour les titres, Schibsted Grotesk pour le texte, JetBrains Mono pour le code et les chiffres seulement. Les trois sont libres (OFL) et disponibles sur Google Fonts : web, Flutter et PDF. Les prototypes de direction visuelle les valident. Côté Produit, il faut vérifier la lisibilité de Schibsted en petite taille dans une interface dense et la présence de chiffres tabulaires. Un échec rouvrirait la question.
- **Neutres** : une seule rampe dans le Socle, de l'encre au papier. Ses gris sont très légèrement teintés vers la teinte de l'orange, et son papier reste quasi neutre pour ne pas tirer vers le crème. L'encre est celle des aplats noirs de la Signature. La première direction visuelle prototypée fixe les valeurs, et l'autre les vérifie.
- **Couleurs d'état** : des primitives du Socle, communes aux deux Déclinaisons. Elles partent des valeurs atténuées du site (`#b8341d`, `#2f6b3a`, `#b07b15`, `#1e4ea0`) et sont vérifiées pour le contraste. L'erreur doit s'écarter de l'orange sombre, dont elle est aujourd'hui trop proche.
- **Rayons** : un trait de Déclinaison, choisi dans une échelle du Socle.
- **Thème sombre** : seulement pour Produit, où il suit le réglage du système. Éditorial n'a qu'un thème clair, mémos compris.

## Pistes écartées

- **Garder la charte PDF comme source** à côté du design system : cela entretiendrait deux vérités, dont l'une n'est appliquée nulle part.
- **Sora et Avenir Next** (la charte) : aucun Support ne les utilise, et Avenir Next est sous licence commerciale pour le web, les apps et l'intégration dans les PDF.
- **DM Sans, Inter, Geist et Geist Mono** : hallmark classe ces polices parmi les « bannies par défaut » ou les « saturées ».
- **Les couleurs secondaires de la charte** (beige `#F4E3D7`, bleu nuit `#0D1B2A`, rouge `#E2194C`, rose) : aucun Support ne s'en sert, et le beige frôle le crème. Si les graphiques ont un jour besoin d'une palette catégorielle, elle sera conçue pour eux.
- **Les couleurs d'état de Material** : c'est la palette par défaut d'un framework, donc un tic interdit.
- **Un thème sombre dans les mémos** : ils sont faits pour être imprimés ou envoyés en PDF, et le site n'a qu'un thème clair.

## Conséquences

- Les formations passent à `#E85431` et au couple Bricolage / Schibsted.
- Les SaaS abandonnent DM Sans et Geist Mono.
- Les mémos et le skill `katalyx-doc` perdent leur thème sombre.
- katamdiag repasse en thème clair par défaut.
- Les fichiers du logo entrent dans le dépôt du design system.

## Amendement : valeurs des neutres et des couleurs d'état

La première direction prototypée, Éditorial, fixe les valeurs. Direction visuelle Produit les vérifie, y compris en thème sombre.

- **Neutres** : douze pas en OKLCH, à la teinte de l'orange (34,5°), d'un chroma de 0,0015 pour le papier à 0,010 pour les gris foncés. Papier `#fdfcfc`, puis `#f8f5f4`, `#f0edec`, `#e3dedd`, `#cbc6c5`, `#a9a3a2`, `#888280`, `#6b6463`, `#524b49`, `#38312f`, `#251f1d`, et l'encre `#161110` (18,3:1 sur le papier). Le texte courant tient l'AA jusqu'à `#6b6463` (5,7:1).
- **Couleurs d'état** : erreur `#b1243b`, décalée vers 18° pour s'écarter de l'orange sombre ; succès `#2f6b3a` et info `#1e4ea0`, inchangés ; attention `#92600b`, assombrie depuis `#b07b15` pour atteindre 5,3:1. Les quatre tiennent l'AA sur le papier.
- **Orange** : du texte noir sur `#E85431` donne 5,1:1 avec l'encre. `#E85431` ne se pose jamais en texte sur le papier (3,6:1).

Décidé au ticket [Direction visuelle Éditorial](https://github.com/KatalyxOrg/katalyx-design/issues/9).

## Amendement : thème sombre de Produit

Direction visuelle Produit a vérifié la rampe et les couleurs d'état fixées par Éditorial sur un écran dense, en clair et en sombre, et les **garde telles quelles**. Le thème sombre ajoute des primitives au Socle.

- **Neutres en sombre** : la rampe ne change pas, et le thème sombre la parcourt à l'envers. Fond `#251f1d`, surface `#38312f`, surface relevée `#524b49`, aplat `#161110`, texte `#f8f5f4` (11,7:1 sur la surface) et texte secondaire `#cbc6c5` (7,5:1). En clair, le texte secondaire de Produit est `#6b6463`, car `#888280` ne tient pas l'AA (3,7:1).
- **Couleurs d'état sombres** : succès `#79c685`, attention `#f0b464`, info `#85aff4`, sur les teintes d'Éditorial. L'erreur sombre `#e7809b` part vers le rose (4°, contre 18° en clair). Sur la teinte d'Éditorial, elle se confondait avec le texte orange sombre. Toutes tiennent l'AA sur la surface sombre (de 4,8:1 à 6,9:1).
- **Texte orange sombre** : `#fb906a` (40°). L'orange `#E85431` reste celui des aplats, avec du texte `#161110` dessus (5,1:1).

Décidé au ticket [Direction visuelle Produit](https://github.com/KatalyxOrg/katalyx-design/issues/10).

## Amendement : un ton intermédiaire, le gris Pierre

Le noir et le blanc s'opposaient à 18,3:1, sans rien entre les deux : le fond discret est à 1,14:1 du papier. Le Socle reçoit donc deux primitives, **Pierre `#d3cec7`** et **Pierre clair `#ece9e5`**, employées par les documents d'Éditorial. La rampe des neutres, le papier, l'encre et l'orange ne changent pas, et les couleurs secondaires de la charte restent écartées. Le logo gagne une version tout encre, pour Pierre et pour l'orange.

Décidé à la spec [La direction D](https://github.com/KatalyxOrg/katalyx-design/issues/140) ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)).
