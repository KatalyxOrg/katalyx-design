---
nom: Puces
identifiant: [k-puces]
statut: Prête
resume: Une liste sans ordre, dont la seule puce est un carré, orange, ou à l'encre sur Pierre.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Étapes, Surtitre]
---

# Puces

## Usage

Énumérer des éléments sans ordre : des arguments, des livrables, des conditions. Le carré orange est le seul signe de liste d'Éditorial (ADR 0004, 0012) : ni rond, ni tiret, ni icône.

- Une liste ordonnée, ou une suite d'actions, prend les [Étapes](etapes.md).
- Trois à sept éléments ; au-delà, regrouper ou passer à un [Tableau](tableau.md).

## Anatomie

- `k-puces` : la liste, un `<ul>` sans puce native.
- `li` : un élément, en retrait de 1,3 em.
- `li::before` : le carré orange (`accent`) de 0,5 em, centré sur la première ligne, posé par la feuille.
- Une liste imbriquée reprend `k-puces`, avec un écart `espace-2` au-dessus.

## Variantes

Aucune. Sur un [Aplat](aplat.md), le carré reste orange et le texte passe en `sur-aplat`. Sur Pierre, le carré passe à l'encre ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

<!-- exemple puces:simple -->

## Comportement

Aucune interactivité.

## Impression

Un élément de liste se coupe comme un paragraphe ; les veuves et orphelines suivent la base du document (trois lignes).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Rien ne change, sauf la taille, qui suit le texte courant web.
- Le retrait de 1,3 em et le carré orange suivent la taille du texte.

## Rédaction

- **Règle** · Reflex · relecture : les éléments d'une liste ont la même forme (tous des phrases, ou tous des groupes nominaux).
- **Règle** · Reflex · relecture : un élément commence par ce qui compte ; le gras n'y marque que le premier mot-clé, une fois.

## Accessibilité

- `<ul>` et `<li>` : le lecteur d'écran annonce une liste et son nombre d'éléments.
- Le carré est un pseudo-élément décoratif, non lu.
- Le carré orange est un élément non textuel posé sur `fond` : `accent` sur `fond` n'est pas une paire de texte, il ne porte aucun sens à lui seul (`sens-par-la-couleur-seule`).

## À faire / À éviter

- **À faire** · Floor · test, relecture `puces-rondes` : prendre `k-puces` pour toute liste sans ordre.
- **À éviter** · Floor · test, relecture `puces-rondes` : garder la puce ronde du navigateur ou dessiner une pastille.
- **À éviter** · Reflex · relecture `fleche-de-gabarit` : écrire des puces en « → » à la main.
- **À faire** · Reflex · relecture : passer aux Étapes dès que l'ordre compte.
- **À éviter** · Floor · lint `emoji-comme-icone` : remplacer le carré par un émoji ou une icône.

## Jetons consommés

`accent`, `texte`, `espace-2`, `espace-4`.

## Balisage

Une liste ordinaire avec la classe `k-puces` ; le carré vient de la feuille.

```html
<ul class="k-puces">
  <li><strong>Une source</strong> : le HTML du document, et rien d'autre.</li>
  <li>Un rendu vérifié : treize vérifications avant d'écrire le PDF.</li>
  <li>Aucune police chargée depuis le réseau.</li>
</ul>
```
