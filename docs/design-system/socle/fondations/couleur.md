---
nom: Couleur
statut: Prête
resume: Les couleurs primitives du Socle (la rampe des neutres, l'orange, le gris Pierre, les quatre états, la sélection) et les paires de contraste qu'elles tiennent.
---

# Couleur

## Rôle

La Couleur fixe toutes les valeurs brutes de couleur de Katalyx : une rampe de douze neutres, de l'encre au papier, l'orange et ses deux textes, le gris Pierre et sa teinte claire, quatre couleurs d'état en clair et en sombre. Une Déclinaison n'en crée aucune : elle les choisit par des rôles (`fond`, `aplat`, `texte`, `accent`…), écrits dans la source des jetons avec leur usage, ce qu'il faut éviter et leurs paires de contraste.

- L'orange est un **signal**, pas un fond : il marque l'action principale, la sélection et le focus dans Produit, le chiffre décisif et le repère dans Éditorial. Un document lui donne en plus une grande surface à trois endroits nommés (ADR 0021), une page web à un seul (ADR 0023). C'est une Signature (ADR 0001).
- Le noir en aplats entiers est une autre Signature : l'aplat prend l'encre la plus profonde, `couleur.neutre.950`, dans les deux thèmes.
- Elle ne fixe pas : le voile et l'ombre ([Élévation](elevation.md)), ni les rôles de chaque Déclinaison, qui vivent dans la source (`tokens/editorial.tokens.json`, `tokens/produit.tokens.json`, `tokens/produit-sombre.tokens.json`).

Les valeurs sont celles de l'ADR 0002 et de ses deux amendements, plus les deux fonds de sélection de Produit, arbitrés en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), et le gris Pierre de l'ADR 0021.

## Règles

- **Règle** · Floor · lint `couleur-en-dur` : une couleur passe par un rôle de la Déclinaison ; ni hex, ni `rgb()`, ni classe de couleur que le pont ne définit pas.
- **Règle** · Floor · test `contraste-des-paires` : chaque rôle de couleur déclare ses paires de contraste ; une paire sous son seuil fait échouer la génération.
- **Règle** · Floor · relecture `orange-en-texte` : `couleur.orange.aplat` ne se pose jamais en texte sur un fond clair ; le texte orange prend `couleur.orange.texte-clair`, ou `texte-sombre` sur un fond sombre.
- **Règle** · Floor · test `texte-sur-orange` : le texte posé sur l'orange est l'encre.
- **Règle** · Floor · lint `orange-en-statut` : l'orange ne marque jamais un statut ; un statut « à faire » prend un neutre fort.
- **Règle** · Reflex · relecture `orange-plafond` : dans Produit et sur le web, l'orange couvre moins de 5 % de la surface ; dans un document d'Éditorial, une liste fermée de trois endroits remplace le plafond (ADR 0021).
- **Règle** · Floor · test `noir-ou-blanc-purs` : ni `#000000` ni `#ffffff` dans la source ; le papier est `couleur.neutre.0`, l'encre `couleur.neutre.950`.
- **Règle** · Floor · relecture `sens-par-la-couleur-seule` : une couleur d'état est toujours doublée d'une forme ou d'un libellé.
- **Règle** · Floor · relecture : sur Pierre, le texte, les puces, les repères et l'anneau de focus sont à l'encre, le texte secondaire est en `sur-pierre-secondaire`, et aucun Statut n'est posé.
- **Règle** · Reflex · relecture : Pierre et Pierre clair ne servent qu'à Éditorial ; Produit ne les reçoit pas. Sur le web, Pierre est le fond d'une section de Feuilles, une par page, et Pierre clair celui d'un bloc discret ou d'une section secondaire ; le fond de la page reste le papier (ADR 0023).
- **Règle** · Reflex · relecture : en sombre, ni texte orange, ni libellé d'état coloré, ni orange des aplats sur la surface relevée ; la ligne sélectionnée prend `selection`, le focus `focus`.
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
| `couleur.neutre.600` | `#6b6463` | le texte secondaire en clair ; la touche de Katalyx du Clavier, sur l'aplat |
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

### Le gris Pierre

Le ton intermédiaire d'Éditorial ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) : il porte une surface entre le papier et l'encre, là où le fond discret, à 1,14:1 du papier, ne se voit presque pas. Il est un peu plus chaud que la rampe et n'en fait pas partie. Éditorial le prend par ses rôles `fond-pierre` et `fond-pierre-clair`, dans ses documents comme sur le web ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)) : classes `bg-fond-pierre`, `bg-fond-pierre-clair` et `text-sur-pierre-secondaire` du pont. Le `fond-discret` garde sa valeur : un site passe à Pierre clair de lui-même.

<!-- jetons:debut couleur-pierre -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `couleur.pierre.moyen` | `#d3cec7` | le fond d'une page qui montre, d'une diapositive en alternance avec le papier ; la marge et l'Encadré d'un A4 ; sur le web, une section de Feuilles |
| `couleur.pierre.clair` | `#ece9e5` | un bloc discret, dont le Bloc à copier ; sur le web, l'Encadré et une section secondaire |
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

### La sélection

Le fond de l'élément sélectionné de Produit : une ligne ouverte ou active, toujours avec le trait indicateur orange. Produit le prend par son rôle `selection`. Il remplace la surface relevée, sur laquelle les libellés d'état et le trait orange tombent sous l'AA en sombre.

<!-- jetons:debut couleur-selection -->
| Jeton | Valeur | Emploi |
|---|---|---|
| `couleur.selection.clair` | `#fcebe6` | la ligne ouverte ou active, en clair |
| `couleur.selection.sombre` | `#3a221b` | la ligne ouverte ou active, en sombre |
<!-- jetons:fin -->

### Ce qui a été écarté

- Les couleurs secondaires de l'ancienne charte (beige `#F4E3D7`, bleu nuit `#0D1B2A`, rouge `#E2194C`, rose), le `#E8553A` des formations et les couleurs d'état de Material (ADR 0002).
- Les quatre fonds d'état pâles du prototype Produit (`#f8e6ea`, `#e5f0e8`, `#f6eedd`, `#e7ecf7` et leurs sombres) : le Statut n'a pas de fond (ADR 0013), et l'Avis est un carré et un libellé dans la couleur d'état, sur la surface (COU-2).
- Une palette catégorielle pour les graphiques : à concevoir pour eux le jour où un Support en a besoin (ADR 0002).

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **COU-1** Une couleur de sélection pour Produit ? | oui : `couleur.selection.clair` `#fcebe6` et `couleur.selection.sombre` `#3a221b`, rôle `selection` de Produit, avec le trait indicateur orange de 3 px |
| **COU-2** Des fonds d'état pour l'Avis ? | non : l'Avis est un carré et un libellé dans la couleur d'état, sur `surface` |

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
| `couleur.neutre.600` | `couleur.neutre.950` | 3:1 | 3,23:1 | oui | la touche de Katalyx du Clavier, sur l'aplat |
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
| `couleur.neutre.950` | `couleur.pierre.moyen` | 4,5:1 | 11,96:1 | oui | le texte, les puces et les repères sur Pierre |
| `couleur.neutre.700` | `couleur.pierre.moyen` | 4,5:1 | 5,45:1 | oui | le texte secondaire sur Pierre |
| `couleur.neutre.600` | `couleur.pierre.moyen` | 4,5:1 | 3,69:1 | non | jamais : d'où le texte secondaire en `700` sur Pierre |
| `couleur.orange.aplat` | `couleur.pierre.moyen` | 3:1 | 2,33:1 | non | une forme décorative seulement : ni puce, ni repère, ni focus |
| `couleur.neutre.950` | `couleur.pierre.clair` | 4,5:1 | 15,46:1 | oui | le texte sur Pierre clair |
| `couleur.neutre.700` | `couleur.pierre.clair` | 4,5:1 | 7,05:1 | oui | le texte secondaire de Pierre, sur Pierre clair |
| `couleur.neutre.600` | `couleur.pierre.clair` | 4,5:1 | 4,78:1 | oui | le texte secondaire sur Pierre clair |
| `couleur.orange.aplat` | `couleur.pierre.clair` | 3:1 | 3,02:1 | oui | un repère, l'anneau de focus |
| `couleur.erreur.clair` | `couleur.pierre.moyen` | 4,5:1 | 4,21:1 | non | jamais : un Statut ne se pose pas sur Pierre |
| `couleur.succes.clair` | `couleur.pierre.moyen` | 4,5:1 | 4,08:1 | non | jamais : un Statut ne se pose pas sur Pierre |
| `couleur.attention.clair` | `couleur.pierre.moyen` | 4,5:1 | 3,44:1 | non | jamais : un Statut ne se pose pas sur Pierre |
| `couleur.info.clair` | `couleur.pierre.moyen` | 4,5:1 | 5,06:1 | oui | non plus : les quatre états se posent ensemble, ou pas du tout |
| `couleur.attention.clair` | `couleur.pierre.clair` | 4,5:1 | 4,44:1 | non | jamais : l'attention sur Pierre clair |
| `couleur.neutre.950` | `couleur.selection.clair` | 4,5:1 | 16,19:1 | oui | le texte sur la ligne sélectionnée claire |
| `couleur.neutre.600` | `couleur.selection.clair` | 4,5:1 | 5,00:1 | oui | le texte secondaire sur la ligne sélectionnée claire |
| `couleur.orange.texte-clair` | `couleur.selection.clair` | 4,5:1 | 5,06:1 | oui | le texte orange sur la ligne sélectionnée claire |
| `couleur.erreur.clair` | `couleur.selection.clair` | 4,5:1 | 5,70:1 | oui | l'erreur sur la ligne sélectionnée claire |
| `couleur.succes.clair` | `couleur.selection.clair` | 4,5:1 | 5,52:1 | oui | le succès sur la ligne sélectionnée claire |
| `couleur.attention.clair` | `couleur.selection.clair` | 4,5:1 | 4,65:1 | oui | l'attention sur la ligne sélectionnée claire |
| `couleur.info.clair` | `couleur.selection.clair` | 4,5:1 | 6,84:1 | oui | l'information sur la ligne sélectionnée claire |
| `couleur.orange.aplat` | `couleur.selection.clair` | 3:1 | 3,16:1 | oui | le trait indicateur sur la ligne sélectionnée claire |
| `couleur.neutre.50` | `couleur.selection.sombre` | 4,5:1 | 13,58:1 | oui | le texte sur la ligne sélectionnée sombre |
| `couleur.neutre.300` | `couleur.selection.sombre` | 4,5:1 | 8,72:1 | oui | le texte secondaire sur la ligne sélectionnée sombre |
| `couleur.orange.texte-sombre` | `couleur.selection.sombre` | 4,5:1 | 6,52:1 | oui | le texte orange sur la ligne sélectionnée sombre |
| `couleur.erreur.sombre` | `couleur.selection.sombre` | 4,5:1 | 5,58:1 | oui | l'erreur sur la ligne sélectionnée sombre |
| `couleur.succes.sombre` | `couleur.selection.sombre` | 4,5:1 | 7,18:1 | oui | le succès sur la ligne sélectionnée sombre |
| `couleur.attention.sombre` | `couleur.selection.sombre` | 4,5:1 | 8,01:1 | oui | l'attention sur la ligne sélectionnée sombre |
| `couleur.info.sombre` | `couleur.selection.sombre` | 4,5:1 | 6,62:1 | oui | l'information sur la ligne sélectionnée sombre |
| `couleur.orange.aplat` | `couleur.selection.sombre` | 3:1 | 4,03:1 | oui | le trait indicateur sur la ligne sélectionnée sombre |
| `couleur.orange.aplat` | `couleur.neutre.700` | 3:1 | 2,33:1 | non | jamais : l'orange (focus, trait indicateur) sur la surface relevée sombre |
| `couleur.orange.aplat` | `couleur.neutre.900` | 3:1 | 4,44:1 | oui | l'anneau de focus et l'action sur le fond sombre |
| `couleur.neutre.950` | `couleur.neutre.900` | 3:1 | 1,15:1 | non | l'aplat sur le fond sombre : la Signature s'y lit par la structure (ADR 0001) |
<!-- jetons:fin -->

**En sombre, la surface relevée est un piège.** Le texte orange, l'erreur, le succès et l'information tiennent l'AA sur le fond (`neutre.900`) et sur la surface (`neutre.800`) sombres, mais **pas sur la surface relevée** (`neutre.700`), où seuls l'attention, le texte et le texte secondaire passent ; l'orange des aplats (2,33:1) n'y tient même pas 3:1. Dans Produit, les rôles `accent-texte`, `erreur`, `succes` et `info` ne déclarent donc leurs paires que sur `fond`, `surface` et `selection`, et leur `eviter` le dit. Trois conséquences :

- une ligne ouverte ou active prend le rôle `selection`, pas la surface relevée : textes, libellés d'état et trait indicateur orange y tiennent dans les deux thèmes ;
- l'anneau de focus prend le rôle `focus`, en `couleur.orange.texte-sombre` en sombre, qui tient 3:1 sur la surface relevée ([Accessibilité](accessibilite.md)) ;
- un Composant qui porte le libellé coloré d'un Statut (ADR 0005, 0013) le pose sur une surface neutre compatible, `surface` ou `fond`, et non sur la surface relevée sombre ; il ne neutralise pas le libellé pour le poser là. Un Menu, une Infobulle ou une Fenêtre sombres, qui flottent sur la surface relevée, n'y mettent ni texte orange ni couleur d'état en texte : un état s'y dit par son carré, son libellé à l'encre et son icône.

## À faire / À éviter

- **À faire** · Floor · test `texte-sur-orange` : poser l'encre sur l'orange, pour un bouton comme pour le chiffre décisif.
- **À éviter** · Floor · relecture `orange-en-texte` : écrire en `#E85431` sur le papier ; prendre le texte orange.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : dire un statut par un carré de couleur suivi d'un libellé coloré.
- **À faire** · Floor · relecture : écrire à l'encre sur Pierre, puces comprises.
- **À éviter** · Floor · relecture : poser un Statut, ou `texte-secondaire`, sur Pierre.
- **À éviter** · Floor · lint `orange-en-statut` : marquer un statut, une étape en cours ou « Nouveau » en orange.
- **À faire** · Reflex · relecture : choisir un rôle de la Déclinaison (`texte-secondaire`, `trait`) plutôt qu'un pas de la rampe.
- **À éviter** · Floor · lint `couleur-en-dur` : recopier un hex de cette Fiche dans un Support.

## Jetons

Les primitives de couleur vivent dans `tokens/socle.tokens.json`, sous `couleur.*`. Produit les choisit aussi par ses rôles `selection`, `focus`, `trait-flottant`, `surface-flottante`, `voile` et `trait-controle`, qui déclarent leurs paires comme les autres. `trait-controle` (`couleur.neutre.500` en clair, `couleur.neutre.400` en sombre) est le contour d'un contrôle, à 3:1 sur `fond`, `surface` et `surface-relevee` (WCAG 1.4.11) ; `trait` reste le filet décoratif ([#31](https://github.com/KatalyxOrg/katalyx-design/issues/31)). **Elles ne sortent jamais en variable** : un Support ne voit que les rôles de sa Déclinaison, `--k-<rôle>` dans `produit.css` ou `editorial.css` (`--k-fond`, `--k-texte`, `--k-accent`…), et, dans un Support Produit, leurs classes Tailwind (`bg-fond`, `text-texte-secondaire`, `border-trait`), seules couleurs que le pont définit. En sombre, `produit.css` ne réécrit que les rôles qui changent, sous `:root[data-theme="sombre"]` et sous la media query quand le choix du thème est Système ; l'impression revient au clair. Le même attribut posé sur un bloc y force son thème (un aperçu d'e-mail reste en clair dans une page sombre : voir la Fiche Choix du thème de Produit).
