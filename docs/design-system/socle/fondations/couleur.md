---
nom: Couleur
statut: Brouillon
resume: Les couleurs primitives du Socle (la rampe des neutres, l'orange, les quatre états) et les paires de contraste qu'elles tiennent.
---

# Couleur

## Rôle

La Couleur fixe toutes les valeurs brutes de couleur de Katalyx : une rampe de douze neutres, de l'encre au papier, l'orange et ses deux textes, quatre couleurs d'état en clair et en sombre. Une Déclinaison n'en crée aucune : elle les choisit par des rôles (`fond`, `aplat`, `texte`, `accent`…), écrits dans la source des jetons avec leur usage, ce qu'il faut éviter et leurs paires de contraste.

- L'orange est un **signal**, pas un fond : il marque l'action principale, la sélection et le focus dans Produit, le chiffre décisif et le repère dans Éditorial. C'est une Signature (ADR 0001).
- Le noir en aplats entiers est une autre Signature : l'aplat prend l'encre la plus profonde, `couleur.neutre.950`, dans les deux thèmes.
- Elle ne fixe pas : le voile et l'ombre ([Élévation](elevation.md)), ni les rôles de chaque Déclinaison, qui vivent dans la source (`tokens/editorial.tokens.json`, `tokens/produit.tokens.json`, `tokens/produit-sombre.tokens.json`).

Les valeurs sont celles de l'ADR 0002 et de ses deux amendements ; aucune n'est à arbitrer.

## Règles

- **Règle** · Floor · lint `couleur-en-dur` : une couleur passe par un rôle de la Déclinaison ; ni hex, ni `rgb()`, ni classe de couleur que le pont ne définit pas.
- **Règle** · Floor · test `contraste-des-paires` : chaque rôle de couleur déclare ses paires de contraste ; une paire sous son seuil fait échouer la génération.
- **Règle** · Floor · relecture `orange-en-texte` : `couleur.orange.aplat` ne se pose jamais en texte sur un fond clair ; le texte orange prend `couleur.orange.texte-clair`, ou `texte-sombre` sur un fond sombre.
- **Règle** · Floor · test `texte-sur-orange` : le texte posé sur l'orange est l'encre.
- **Règle** · Floor · lint `orange-en-statut` : l'orange ne marque jamais un statut ; un statut « à faire » prend un neutre fort.
- **Règle** · Reflex · relecture `orange-plafond` : l'orange couvre moins de 5 % de la surface.
- **Règle** · Floor · test `noir-ou-blanc-purs` : ni `#000000` ni `#ffffff` dans la source ; le papier est `couleur.neutre.0`, l'encre `couleur.neutre.950`.
- **Règle** · Floor · relecture `sens-par-la-couleur-seule` : une couleur d'état est toujours doublée d'une forme ou d'un libellé.
- **Règle** · Reflex · relecture : le thème sombre parcourt la rampe à l'envers ; il ne l'inverse pas, et l'aplat y reste l'encre la plus profonde, plus sombre que le fond.

## Échelle ou valeurs

### La rampe des neutres

Douze pas en OKLCH, à la teinte de l'orange (34,5°), d'un chroma de 0,0015 pour le papier à 0,010 pour les gris foncés : le gris n'est jamais neutre à chroma nul, et le papier ne tire pas vers le crème.

<!-- jetons:debut couleur-neutres -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `couleur.neutre.0` | `#fdfcfc` | le papier ; la surface de Produit en clair |
| `couleur.neutre.50` | `#f8f5f4` | le fond de Produit en clair ; le texte en sombre |
| `couleur.neutre.100` | `#f0edec` | la surface relevée en clair |
| `couleur.neutre.200` | `#e3dedd` | le trait de Produit en clair |
| `couleur.neutre.300` | `#cbc6c5` | le trait d'Éditorial ; le texte secondaire en sombre |
| `couleur.neutre.400` | `#a9a3a2` | rien en texte sur un fond clair (2,4:1 sur le papier) |
| `couleur.neutre.500` | `#888280` | rien en texte (3,7:1 sur le papier) |
| `couleur.neutre.600` | `#6b6463` | le texte secondaire en clair |
| `couleur.neutre.700` | `#524b49` | la surface relevée en sombre ; le trait en sombre |
| `couleur.neutre.800` | `#38312f` | la surface en sombre |
| `couleur.neutre.900` | `#251f1d` | le fond en sombre |
| `couleur.neutre.950` | `#161110` | l'encre : le texte en clair, l'aplat dans les deux thèmes |
<!-- jetons:fin -->

### L'orange

<!-- jetons:debut couleur-orange -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `couleur.orange.aplat` | `#e85431` | l'action principale, la sélection, le focus, le chiffre décisif, le repère |
| `couleur.orange.texte-clair` | `#b53a1c` | le texte orange sur un fond clair |
| `couleur.orange.texte-sombre` | `#fb906a` | le texte orange sur un fond sombre (40°) |
<!-- jetons:fin -->

### Les couleurs d'état

Elles sont communes aux deux Déclinaisons. L'erreur claire est décalée vers 18° pour s'écarter de l'orange sombre ; l'erreur sombre part vers le rose (4°), pour ne pas se confondre avec le texte orange sombre.

<!-- jetons:debut couleur-etats -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `couleur.erreur.clair` | `#b1243b` | erreur, sur un fond clair |
| `couleur.erreur.sombre` | `#e7809b` | erreur, sur un fond sombre |
| `couleur.succes.clair` | `#2f6b3a` | succès, sur un fond clair |
| `couleur.succes.sombre` | `#79c685` | succès, sur un fond sombre |
| `couleur.attention.clair` | `#92600b` | attention, sur un fond clair |
| `couleur.attention.sombre` | `#f0b464` | attention, sur un fond sombre |
| `couleur.info.clair` | `#1e4ea0` | information, sur un fond clair |
| `couleur.info.sombre` | `#85aff4` | information, sur un fond sombre |
<!-- jetons:fin -->

### Ce qui a été écarté

- Les couleurs secondaires de l'ancienne charte (beige `#F4E3D7`, bleu nuit `#0D1B2A`, rouge `#E2194C`, rose), le `#E8553A` des formations et les couleurs d'état de Material (ADR 0002).
- Une palette catégorielle pour les graphiques : à concevoir pour eux le jour où un Support en a besoin (ADR 0002).

### À trancher

| Question | Proposée | Autre option | Provenance |
|---|---|---|---|
| **COU-1** Le prototype Produit pose une couleur de sélection (ligne ouverte, ligne active) qu'aucun ADR ne fixe. Faut-il deux primitives de plus ? | ne rien ajouter : la ligne ouverte est marquée par le trait indicateur orange et la surface relevée | ajouter `couleur.selection.clair` `#fcebe6` et `couleur.selection.sombre` `#3a221b`, avec un rôle `selection` dans Produit | PR:l.44, 55 |
| **COU-2** Le prototype Produit pose quatre fonds d'état pâles. L'ADR 0013 veut un Statut sans fond ; seul l'Avis pourrait s'en servir. | ne rien ajouter : l'Avis est un carré et un libellé dans la couleur d'état, sur la surface | ajouter les fonds clairs `#f8e6ea`, `#e5f0e8`, `#f6eedd`, `#e7ecf7` et sombres `#3a1d23`, `#1b2e21`, `#33281a`, `#1d2639` | PR:l.46, 57 (pilule `badgeA`, direction écartée) |

## Accessibilité

WCAG 2.2 AA est Floor partout (ADR 0012), et le contraste se vérifie **sur les paires de jetons**, aplats compris, pas document par document. Chaque rôle déclare ses paires dans la source ; la chaîne les calcule dans chaque permutation émise et refuse d'écrire si l'une est sous son seuil (4,5:1 pour un texte, 3:1 pour un élément non textuel : un trait de contrôle, l'anneau de focus, un carré de statut). WCAG 1.4.3, 1.4.11.

Le tableau ci-dessous donne les paires des primitives, calculées par la chaîne. Une paire qui ne tient pas son seuil ne se pose pas : aucun rôle ne la déclare.

<!-- jetons:debut contraste -->
| Jeton | Sur | Seuil | Ratio | Tient | Emploi |
|---|---|---|---|---|---|
| `couleur.neutre.950` | `couleur.neutre.0` | 4,5:1 | 18,28:1 | oui | le texte sur le papier |
| `couleur.neutre.950` | `couleur.neutre.100` | 4,5:1 | 16,07:1 | oui | le texte sur la surface relevée claire |
| `couleur.neutre.600` | `couleur.neutre.0` | 4,5:1 | 5,65:1 | oui | le texte secondaire sur le papier |
| `couleur.neutre.600` | `couleur.neutre.100` | 4,5:1 | 4,96:1 | oui | le texte secondaire sur la surface relevée claire |
| `couleur.neutre.500` | `couleur.neutre.0` | 4,5:1 | 3,69:1 | non | jamais en texte : d'où le texte secondaire en `600` |
| `couleur.neutre.0` | `couleur.neutre.950` | 4,5:1 | 18,28:1 | oui | le texte sur l'aplat |
| `couleur.neutre.950` | `couleur.orange.aplat` | 4,5:1 | 5,12:1 | oui | le texte sur l'orange |
| `couleur.neutre.0` | `couleur.orange.aplat` | 4,5:1 | 3,57:1 | non | jamais : le blanc sur l'orange |
| `couleur.orange.aplat` | `couleur.neutre.0` | 4,5:1 | 3,57:1 | non | jamais : l'orange en texte sur le papier |
| `couleur.orange.texte-clair` | `couleur.neutre.0` | 4,5:1 | 5,71:1 | oui | le texte orange sur le papier |
| `couleur.orange.texte-clair` | `couleur.neutre.100` | 4,5:1 | 5,02:1 | oui | le texte orange sur la surface relevée claire |
| `couleur.erreur.clair` | `couleur.neutre.100` | 4,5:1 | 5,66:1 | oui | l'erreur sur la surface relevée claire |
| `couleur.succes.clair` | `couleur.neutre.100` | 4,5:1 | 5,48:1 | oui | le succès sur la surface relevée claire |
| `couleur.attention.clair` | `couleur.neutre.100` | 4,5:1 | 4,62:1 | oui | l'attention sur la surface relevée claire |
| `couleur.info.clair` | `couleur.neutre.100` | 4,5:1 | 6,79:1 | oui | l'information sur la surface relevée claire |
| `couleur.neutre.50` | `couleur.neutre.700` | 4,5:1 | 7,86:1 | oui | le texte sur la surface relevée sombre |
| `couleur.neutre.300` | `couleur.neutre.700` | 4,5:1 | 5,04:1 | oui | le texte secondaire sur la surface relevée sombre |
| `couleur.orange.texte-sombre` | `couleur.neutre.800` | 4,5:1 | 5,64:1 | oui | le texte orange sur la surface sombre |
| `couleur.orange.texte-sombre` | `couleur.neutre.700` | 4,5:1 | 3,77:1 | non | jamais : le texte orange sur la surface relevée sombre |
| `couleur.erreur.sombre` | `couleur.neutre.800` | 4,5:1 | 4,82:1 | oui | l'erreur sur la surface sombre |
| `couleur.erreur.sombre` | `couleur.neutre.700` | 4,5:1 | 3,23:1 | non | jamais : l'erreur en texte sur la surface relevée sombre |
| `couleur.succes.sombre` | `couleur.neutre.800` | 4,5:1 | 6,20:1 | oui | le succès sur la surface sombre |
| `couleur.succes.sombre` | `couleur.neutre.700` | 4,5:1 | 4,15:1 | non | jamais : le succès en texte sur la surface relevée sombre |
| `couleur.attention.sombre` | `couleur.neutre.700` | 4,5:1 | 4,63:1 | oui | l'attention sur la surface relevée sombre |
| `couleur.info.sombre` | `couleur.neutre.800` | 4,5:1 | 5,72:1 | oui | l'information sur la surface sombre |
| `couleur.info.sombre` | `couleur.neutre.700` | 4,5:1 | 3,83:1 | non | jamais : l'information en texte sur la surface relevée sombre |
| `couleur.orange.aplat` | `couleur.neutre.900` | 3:1 | 4,44:1 | oui | l'anneau de focus et l'action sur le fond sombre |
| `couleur.neutre.950` | `couleur.neutre.900` | 3:1 | 1,15:1 | non | l'aplat sur le fond sombre : la Signature s'y lit par la structure (ADR 0001) |
<!-- jetons:fin -->

**En sombre, la surface relevée est un piège.** Le texte orange, l'erreur, le succès et l'information tiennent l'AA sur le fond (`neutre.900`) et sur la surface (`neutre.800`) sombres, mais **pas sur la surface relevée** (`neutre.700`), où seuls l'attention, le texte et le texte secondaire passent. Dans Produit, les rôles `accent-texte`, `erreur`, `succes` et `info` ne déclarent donc leurs paires que sur `fond` et `surface`, et leur `eviter` le dit. Un Menu, une Infobulle ou une Fenêtre posés en sombre sur la surface relevée n'y mettent ni texte orange ni couleur d'état en texte : un état s'y dit par son carré, son libellé à l'encre et son icône.

## À faire / À éviter

- **À faire** · Floor · test `texte-sur-orange` : poser l'encre sur l'orange, pour un bouton comme pour le chiffre décisif.
- **À éviter** · Floor · relecture `orange-en-texte` : écrire en `#E85431` sur le papier ; prendre le texte orange.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : dire un statut par un carré de couleur suivi d'un libellé coloré.
- **À éviter** · Floor · lint `orange-en-statut` : marquer un statut, une étape en cours ou « Nouveau » en orange.
- **À faire** · Reflex · relecture : choisir un rôle de la Déclinaison (`texte-secondaire`, `trait`) plutôt qu'un pas de la rampe.
- **À éviter** · Floor · lint `couleur-en-dur` : recopier un hex de cette Fiche dans un Support.

## Jetons

Les primitives de couleur vivent dans `tokens/socle.tokens.json`, sous `couleur.*`. **Elles ne sortent jamais en variable** : un Support ne voit que les rôles de sa Déclinaison, `--k-<rôle>` dans `produit.css` ou `editorial.css` (`--k-fond`, `--k-texte`, `--k-accent`…), et, dans un Support Produit, leurs classes Tailwind (`bg-fond`, `text-texte-secondaire`, `border-trait`), seules couleurs que le pont définit. En sombre, `produit.css` ne réécrit que les rôles qui changent, sous `:root[data-theme="sombre"]` et sous la media query quand le choix du thème est Système ; l'impression revient au clair.
