---
nom: Encadré
identifiant: [k-encadre]
statut: Prête
resume: Une remarque à part, sur Pierre dans un document et sur Pierre clair sur le web, sans filet ni pastel ; repliable à l'écran, toujours dépliée à l'impression.
rendus: [écran, A4, web]
orange: —
lies: [Aplat, Statut]
---

# Encadré

## Usage

Mettre à part ce qui n'est pas le fil du texte : une précision, une méthode, une collecte prévue, un avertissement. Il remplace les cinq encadrés colorés à filet gauche pastel des anciens mémos (ADR 0016) : il n'y a plus qu'un Encadré. Dans un document, il se pose sur Pierre, et sa variante « attention » sur l'aplat, pour ne plus les manquer ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Sur le `web`, il se pose sur Pierre clair, et non sur Pierre : la page reste claire ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)).

- Un point qui doit dominer la page est un [Aplat](aplat.md), pas un Encadré.
- Un risque ou une condition prend la variante « attention ».
- Un contenu long et secondaire (une méthode détaillée, une annexe courte) peut être repliable à l'écran.

## Anatomie

- `k-encadre` : le bloc, un `<aside>` (ou un `<details>` pour la variante repliable), fond `fond-pierre`, marge intérieure de 20 sur 22 px ; sur le `web`, fond `fond-pierre-clair`, marge `espace-5`.
- `k-encadre__titre` : son titre, un paragraphe en Bricolage Grotesque au corps du titre de niveau 3 (un `<summary>` dans la variante repliable).
- Son contenu : des paragraphes, des [Puces](puces.md). Le dernier enfant perd sa marge basse.

## Variantes

- `k-encadre--attention` : le titre est précédé d'un carré, et le bloc passe en `aplat`, texte `sur-aplat`, carré et titre en `sur-aplat-attention`, jamais en orange. Sur le `web`, elle reste sur `fond-discret`, carré et titre en `attention`, qui ne tient pas 4,5:1 sur Pierre clair : jamais un fond coloré.
- `k-encadre--repliable` : un `<details>` dont le titre est le `<summary>`, avec un « + » ou un « − » à droite.

<!-- exemple encadre:simple -->

<!-- exemple encadre:attention -->

<!-- exemple encadre:repliable -->

<!-- exemple encadre:web -->

## Comportement

- La variante repliable s'ouvre et se ferme au clic ou au clavier (natif de `<details>`), sans JavaScript ; sa cible fait au moins `cible-minimale` de haut.
- À l'impression, elle est toujours dépliée : la feuille rend son contenu visible (`::details-content`), et le JavaScript du paquet ouvre les détails fermés avant l'impression puis les referme. Le « + » disparaît.

## Impression

- Un Encadré peut se couper entre deux pages, avec au moins trois lignes d'un paragraphe de chaque côté (`orphans`, `widows`) ; il garde ses marges intérieures des deux côtés (`box-decoration-break: clone`). Il ne laisse donc plus un grand blanc en bas de page (#41). Son titre ne se sépare pas de la suite, ni son dernier bloc de ce qui le précède.
- Un Encadré plus haut qu'une demi-page A4 passe au texte courant.
- Replié à l'écran, déplié sur le papier.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- L'Encadré prend toute la largeur de la colonne ; sa marge intérieure passe de `espace-5` à `espace-4`.
- Le « + » de la variante repliable reste à droite du titre, dans une cible d'au moins `cible-minimale`.

## Rédaction

- **Règle** · Reflex · relecture : le titre dit ce que l'Encadré apporte (« Collecte prévue pendant la formation »), pas « Note » ni « Info ».
- **Règle** · Reflex · relecture : la variante « attention » dit le risque et ce qu'il faut faire, en une ou deux phrases.

## Accessibilité

- `<aside>` signale un contenu à part ; son titre n'entre pas au plan du document, sauf à l'écrire en `h3`. Une page web qui a plusieurs Encadrés nomme chacun par son titre (`aria-labelledby`).
- La variante « attention » ne repose pas sur la couleur seule : le carré et le libellé du titre portent le sens.
- Le `<summary>` est un contrôle natif, au focus visible : anneau à l'encre sur Pierre, où l'orange de `focus` ne tient pas 3:1, `focus` ailleurs ; son état ouvert ou fermé est annoncé par le lecteur d'écran.
- `texte` tient 4,5:1 sur `fond-pierre`, sur `fond-pierre-clair` et sur `fond-discret`, `sur-aplat-attention` sur `aplat`, `attention` sur `fond-discret` (paires déclarées). Un [Statut](statut.md) ne se pose ni sur Pierre ni sur Pierre clair, donc pas dans un Encadré.

## À faire / À éviter

- **À faire** · Reflex · relecture : un seul Encadré par sujet, avec un titre qui en dit l'apport.
- **À éviter** · Floor · test, relecture `filet-gauche-pastel` : signaler une remarque par un filet gauche coloré ou un fond pastel.
- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : doubler la couleur d'état de la variante « attention » par le carré et le libellé.
- **À éviter** · Floor · lint `orange-en-statut` : marquer un avertissement en orange.
- **À éviter** · Floor · relecture `contenu-cache-sans-js` : cacher un contenu qui manquerait à l'impression ; un détail replié s'imprime déplié.

## Jetons consommés

`fond-pierre`, `fond-pierre-clair` (web), `aplat`, `sur-aplat`, `sur-aplat-attention`, `fond-discret` (web, variante « attention »), `texte`, `attention`, `police-titre`, `police-texte`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-titre`, `taille-titre-3-a4`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `cible-minimale`, `focus`, `espace-2`, `espace-5`.

## Balisage

Trois formes : l'Encadré simple, sa variante « attention », et sa variante repliable.

```html
<aside class="k-encadre">
  <p class="k-encadre__titre">Ce que la chaîne ne vérifie pas</p>
  <p>Le sens du texte reste l'affaire de la relecture.</p>
</aside>

<aside class="k-encadre k-encadre--attention">
  <p class="k-encadre__titre">À vérifier avant l'envoi</p>
  <p>Le prix suppose cinq participants au plus.</p>
</aside>

<details class="k-encadre k-encadre--repliable">
  <summary class="k-encadre__titre">La méthode en détail</summary>
  <p>Déplié à l'impression.</p>
</details>
```
