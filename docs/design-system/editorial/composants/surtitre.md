---
nom: Surtitre
identifiant: [k-surtitre]
statut: Prête
resume: Ce qui précède un titre et le situe, en casse normale, après un carré orange, ou à l'encre sur Pierre.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Puces, Section]
---

# Surtitre

## Usage

Situer un titre quand le titre seul ne suffit pas : la séquence d'une diapositive (« Séance 1, 9 h 50 »), la Forme et la date d'un document. Le carré orange est un repère, l'un des deux usages de l'orange dans Éditorial avec le chiffre décisif.

- Le test du Surtitre : supprimer la ligne. Si l'on n'a perdu que le nom de la suite (« Introduction », « Partie 2 »), elle n'avait pas lieu d'être.
- Un Surtitre par titre au plus, et pas devant chaque titre de Section : le numéro de Section suffit.

## Anatomie

- `k-surtitre` : un paragraphe court, au corps de la légende, en grasse, `texte-secondaire`.
- `k-surtitre::before` : le carré, `accent`, ou `texte` sur Pierre et sur un Disque orange, de 0,6 em de côté, posé par la feuille dans le retrait du Surtitre et centré sur sa première ligne.
- Le texte s'écoule comme celui d'un paragraphe : un passage balisé (`<span lang="en">`, `<strong>`, un lien) garde ses espaces ordinaires, sans enveloppe.

## Variantes

Aucune. Dans la [Couverture](couverture.md), un [Aplat](aplat.md) ou l'option recommandée d'une [Comparaison](comparaison.md), le texte passe en `sur-aplat-secondaire` ; le carré reste orange. Sur Pierre, le texte passe en `sur-pierre-secondaire` et le carré à l'encre, où l'orange ne tient pas 3:1 ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

<!-- exemple surtitre:simple -->

## Comportement

Aucune interactivité.

## Impression

Le Surtitre tient sur une ligne ; il précède son titre, qui ne reste pas seul en bas de page (`break-after: avoid` sur les titres).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Rien ne change : le Surtitre passe à la ligne comme un paragraphe, sans troncature ni points de suspension.

## Rédaction

- **Règle** · Floor · relecture `capitales-espacees` : le Surtitre s'écrit en casse normale, jamais en capitales espacées ni en petites capitales.
- **Règle** · Reflex · relecture : le Surtitre apporte une information que le titre n'a pas (une date, une séquence, une Forme).

## Accessibilité

- C'est un paragraphe placé avant le titre : il est lu avant lui, à sa place dans l'ordre du DOM.
- Le carré est un pseudo-élément décoratif : il n'est pas lu.
- `texte-secondaire` tient 4,5:1 sur `fond`, `sur-aplat-secondaire` sur `aplat`, `sur-pierre-secondaire` sur `fond-pierre` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire « Proposition, décembre 2026 », en casse normale.
- **À éviter** · Floor · relecture `capitales-espacees` : écrire « PROPOSITION » en capitales espacées.
- **À faire** · Reflex · relecture : supprimer un Surtitre qui ne dit que le nom de la suite.
- **À éviter** · Floor · relecture `mono-decorative` : écrire le Surtitre en JetBrains Mono.

## Jetons consommés

`accent`, `texte`, `texte-secondaire`, `sur-aplat-secondaire`, `sur-pierre-secondaire`, `sur-accent`, `graisse-grasse`, `interligne-corps`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `espace-2`.

## Balisage

Le carré vient de la feuille : l'auteur n'écrit que le texte, balisé comme il le serait ailleurs.

```html
<p class="k-surtitre">Proposition, décembre 2026</p>
<h1>Formation IA Dirigeants pour un comité de direction</h1>

<p class="k-surtitre">Format 1, <span lang="en">do it yourself</span></p>
```
