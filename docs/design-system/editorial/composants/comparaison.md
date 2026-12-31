---
nom: Comparaison
identifiant: [k-comparaison]
statut: Prête
resume: Des options côte à côte, dont la recommandée se lit en aplat.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Grille, Aplat, Billet, Schéma]
---

# Comparaison

## Usage

Montrer deux à quatre options et celle que Katalyx recommande : deux formats de formation, deux architectures, trois scénarios. La recommandation se voit sans lire : l'option est en aplat d'encre.

- **Ici, l'aplat dit « recommandé »**, et rien d'autre. Des offres rangées de « vos équipes font » à « nous faisons » prennent l'escalier du [Schéma](schema.md), où l'aplat dit une progression.
- Sans option recommandée, prendre la [Grille](grille.md), et sa synthèse pour trois offres entre lesquelles le lecteur choisit.
- Pour comparer des options sur plusieurs critères chiffrés, prendre le [Tableau](tableau.md), et la Comparaison pour la conclusion.
- Le prix de l'option retenue va dans le [Billet](billet.md), pas dans la Comparaison.

## Anatomie

- `k-comparaison` : le conteneur, une colonne par option, entre deux filets ; à l'écran et en A4, sans filet, chaque option sur `fond-pierre-clair` ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).
- `k-comparaison__option` : une option, séparée de la précédente par un filet.
- `k-comparaison__option--recommandee` : l'option recommandée, en aplat, texte `sur-aplat`. À l'écran et en A4, elle passe devant les autres, plus haute de 12 px en haut et en bas, avec son ombre.
- `k-comparaison__mention` : une ligne courte au-dessus du titre (« Recommandée », « Pour débuter »). Celle de l'option recommandée est une étiquette orange à l'écran et en A4.
- `k-comparaison__titre` : le titre de l'option, un `h3`.

## Variantes

- `k-comparaison__option--recommandee` : une seule par Comparaison. Sans elle, la Comparaison montre des options égales.

<!-- exemple comparaison:simple -->

## Comportement

Aucune interactivité. À l'écran, les options passent les unes sous les autres quand la colonne ne laisse plus 12 rem à chacune.

## Impression

- Une Comparaison ne se coupe jamais : `break-inside: avoid` sur `k-comparaison`. Au-delà d'une demi-page A4, la raccourcir.
- L'aplat de l'option recommandée s'imprime (`print-color-adjust: exact`) et se reconnaît en noir et blanc.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Les options s'empilent dans l'ordre de la source, chacune sur toute la largeur, séparées par un filet horizontal.
- L'option recommandée garde son aplat et sa place : elle n'est pas remontée en tête, l'ordre de lecture reste celui de la source.

## Rédaction

- **Règle** · Reflex · relecture : la mention de l'option recommandée dit pourquoi elle l'est en deux ou trois mots (« Pour gagner du temps dès le lendemain »), ou simplement « Recommandée ».
- **Règle** · Reflex · relecture : chaque option répond aux mêmes questions, dans le même ordre, pour se lire en parallèle.

## Accessibilité

- La recommandation n'est pas portée par l'aplat seul : la mention la dit en texte (`sens-par-la-couleur-seule`).
- Les titres d'option sont de vrais `h3` ; l'ordre de lecture suit le DOM.
- Le texte de l'option recommandée tient le contraste `sur-aplat` sur `aplat` (paire déclarée).

## À faire / À éviter

- **À faire** · Floor · relecture `sens-par-la-couleur-seule` : écrire la mention « Recommandée » dans l'option en aplat.
- **À éviter** · Floor · test, relecture `aplat-orange-diapo` : poser l'option recommandée en aplat orange.
- **À faire** · Reflex · relecture : limiter la Comparaison à quatre options.
- **À éviter** · Reflex · relecture : recommander deux options dans la même Comparaison.
- **À éviter** · Reflex · relecture `kit-de-cartes` : faire de chaque option une carte encadrée et arrondie.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `accent`, `sur-accent`, `fond-pierre-clair`, `ombre-recouvrement`, `trait`, `texte-secondaire`, `epaisseur-trait`, `police-titre`, `graisse-grasse`, `interligne-titre`, `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-*`), `espace-2`, `espace-3`, `espace-5`.

## Balisage

Une option par enfant ; la recommandée porte le modificateur et sa mention.

```html
<div class="k-comparaison">
  <div class="k-comparaison__option">
    <p class="k-comparaison__mention">Pour débuter</p>
    <h3 class="k-comparaison__titre">Format Essentiel</h3>
    <p>Trois heures pour les bases des outils et les usages courants.</p>
  </div>
  <div class="k-comparaison__option k-comparaison__option--recommandee">
    <p class="k-comparaison__mention">Recommandée</p>
    <h3 class="k-comparaison__titre">Format Appliqué</h3>
    <p>Les bases, puis une heure et demie sur vos propres cas d'usage.</p>
  </div>
</div>
```
