---
nom: Citation
identifiant: [k-citation]
statut: Prête
resume: Les mots d'un autre, rapportés tels quels entre guillemets, en retrait sous un filet, avec leur source.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Phrase-clé, Encadré, Aplat, Feuilles]
---

# Citation

## Usage

Rapporter les mots exacts d'un autre, quand leur formulation compte autant que leur sens : un article de loi, une clause d'un contrat, la phrase d'un utilisateur entendu en entretien, l'énoncé d'une norme. Un cahier des charges cite ses sources, un rapport cite les personnes interrogées.

- La conclusion du document, dans les mots de Katalyx, est une [Phrase-clé](phrase-cle.md), pas une Citation.
- Une remarque, une nuance ou un avertissement est un [Encadré](encadre.md).
- Quelques mots cités dans une phrase restent dans la phrase, entre guillemets « » : la Citation est pour un passage qu'on détache.

## Anatomie

- `k-citation` : le bloc, une `<figure>`, en retrait de `espace-5` derrière un filet `trait` de l'épaisseur `epaisseur-trait`.
- `k-citation__texte` : le passage cité, un `<blockquote>`, au corps du chapo ; en Bricolage Grotesque grasse à l'écran et en A4, interligne `ample` ailleurs, en un ou plusieurs paragraphes.
- `k-citation__source` : qui l'a dit ou écrit, et où, une `<figcaption>` au corps de la légende, `texte-secondaire`.

## Variantes

- `k-citation--affiche` : la phrase au corps du titre de niveau 2 du rendu (52 px en diapositive), en Bricolage Grotesque grasse, sans filet ni retrait, centrée dans la hauteur de son [Aplat](aplat.md) ; la source en bas, en grasse. Pour la [Diapositive en une phrase](../modeles/diapositive-en-une-phrase.md) en deux parties ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)). La phrase d'une personne de Katalyx y a sa place : elle est signée, comme celle d'un client.
- Dans un Aplat, la source passe en `sur-aplat-secondaire`.
- **Dans un [Panneau](panneau.md)**, sur une diapositive : la Citation en affiche prend le cadre d'encre, élargi à 740 px, la phrase au milieu et la source en bas. L'orange n'y est que la bande diagonale : la phrase dans un Disque orange est celle de la [Phrase-clé](phrase-cle.md).
- **Sur le web, en [Feuilles](feuilles.md)** : deux ou trois citations (des avis) sur du papier, sans filet ni numéro, chacune devant la précédente, avec l'ombre de celle qui recouvre ; la première, qui ne recouvre rien, n'en a pas, dans une section sur l'encre ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Une seule citation reste simple.
- **Sur Pierre**, la source et le filet passent en `sur-pierre-secondaire`.

<!-- exemple citation:simple -->

<!-- exemple citation:affiche -->

<!-- exemple citation:panneau -->

<!-- exemple citation:web -->

## Comportement

Aucune interactivité. Un passage dans une autre langue porte sa `lang` : la Citation garde alors la typographie de sa langue, que la vérification `typographie-francaise` ne juge pas.

## Impression

- La Citation ne se coupe pas : `break-inside: avoid`. Un passage plus long qu'un tiers de page se résume, ou se cite en annexe.
- Le filet et le retrait s'impriment tels quels, sans fond.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- La Citation prend toute la largeur ; son retrait derrière le filet passe à `espace-4`.
- Des citations en Feuilles s'empilent sans se recouvrir, et sans ombre.
- Le texte cité prend `taille-chapo-web`, qui descend à 16 px.

## Rédaction

- **Règle** · Floor · relecture `rien-d-invente` : le passage est cité mot pour mot, depuis sa source ; une coupure s'écrit « […] ».
- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : le passage s'ouvre et se ferme par des guillemets « » avec insécables, écrits dans le texte.
- **Règle** · Floor · lint, katalyx-doc `mots-creux` : le passage ne se corrige ni dans ses mots ni dans ses signes (un avis client garde son « ! », un mot creux de son auteur reste) ; seule sa typographie se corrige. `katalyx-doc` ne juge pas les mots ni le point médian de `k-citation__texte` ; sur le web, le passage passe par une fonction de citation (voir la Fondation [Rédaction](../../socle/fondations/redaction.md#citer)).
- **Règle** · Reflex · relecture : la source nomme l'auteur ou le texte, puis le lieu ou la date (« Règlement (UE) 2016/679, article 5 ») ; une personne interrogée est nommée par son rôle, jamais sans son accord.

## Accessibilité

- `<blockquote>` dit au lecteur d'écran qu'il s'agit d'une citation ; la `<figcaption>` est lue après le passage, comme sa source.
- Un passage dans une autre langue porte `lang` (`lang-manquante`), pour être lu avec la bonne prononciation.
- `texte-secondaire` tient 4,5:1 sur `fond`, `sur-aplat` et `sur-aplat-secondaire` sur `aplat` (paires déclarées) ; le filet est décoratif.

## À faire / À éviter

- **À faire** · Reflex · relecture : nommer la source de chaque Citation, sous le passage.
- **À éviter** · Floor · test, relecture `filet-gauche-pastel` : colorer le filet ou poser un fond pastel sous la Citation.
- **À faire** · Reflex · relecture : couper un long passage par « […] » plutôt que d'en citer une page.
- **À éviter** · Reflex · relecture : mettre en gras ou en couleur un mot du passage : la Citation rapporte, elle ne commente pas.
- **À éviter** · Reflex · relecture : poser un grand guillemet décoratif au-dessus du passage.

## Jetons consommés

`texte-secondaire`, `marge-page`, `crenage-document`, `graisse-extra-grasse`, `sur-pierre-secondaire`, `sur-aplat-secondaire`, `trait`, `epaisseur-trait`, `police-titre`, `graisse-grasse`, `crenage-affiche`, `interligne-titre`, `interligne-ample`, `taille-titre-2-a4`, `taille-titre-2-ecran`, `taille-titre-2-diapo` (par `--k-rendu-titre-2`), `taille-chapo-a4`, `taille-chapo-ecran`, `taille-chapo-diapo`, `taille-chapo-diapo-lecture`, `taille-legende-a4` (par `--k-rendu-*`), `espace-3`, `espace-5` ; en Feuilles sur le web, `fond`, `aplat` et `ombre-recouvrement`.

## Balisage

Les guillemets sont écrits dans le texte ; la source suit le passage dans le DOM.

```html
<figure class="k-citation">
  <blockquote class="k-citation__texte">
    <p>« Adéquates, pertinentes et limitées à ce qui est nécessaire au regard des finalités pour lesquelles elles sont traitées. »</p>
  </blockquote>
  <figcaption class="k-citation__source">Règlement (UE) 2016/679, article 5, paragraphe 1, point c</figcaption>
</figure>
```

En affiche, dans un Aplat qui prend toute la hauteur de la diapositive :

```html
<div class="k-aplat">
  <figure class="k-citation k-citation--affiche">
    <blockquote class="k-citation__texte"><p>« Le rôle d'un cabinet, ce n'est pas de rendre votre entreprise plus complexe. C'est de la rendre plus libre. »</p></blockquote>
    <figcaption class="k-citation__source">Enguerrand Boulnois, fondateur</figcaption>
  </figure>
</div>
```
