---
nom: Mention de diffusion
identifiant: [k-diffusion]
statut: Prête
resume: À qui le document peut être remis, dans une étiquette orange sur la couverture, ailleurs dans un cadre de filet.
rendus: [écran, A4]
orange: repère
lies: [Couverture, Métadonnées]
---

# Mention de diffusion

## Usage

Dire, avant toute lecture, à qui le document peut circuler : « Interne, ne pas diffuser », « Diffusion restreinte au comité de direction ». Elle se pose sur la [Couverture](couverture.md), à droite du logo : au bas de la Première page, ou dans la ligne du haut d'une couverture en bandeau.

- Un document public n'en porte pas.
- Une seule mention par document.

## Anatomie

- `k-diffusion` : un paragraphe court, dans un cadre de filet `epaisseur-trait` de la couleur du texte, en grasse, au corps de la légende.

## Variantes

Aucune. Sur la [Couverture](couverture.md), le cadre devient une étiquette `accent`, texte `sur-accent` ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Dans un [Aplat](aplat.md), le texte et le cadre passent en `sur-aplat-secondaire`.

<!-- exemple mention-de-diffusion:simple -->

## Comportement

Aucune interactivité.

## Impression

La mention vit dans la Couverture, qui ne se coupe pas ; posée seule, elle tient sur une ligne et ne se coupe pas.

## Rédaction

- **Règle** · Reflex · relecture : la mention dit qui peut lire, en casse normale (« Interne, ne pas diffuser »), jamais tout en capitales.
- **Règle** · Reflex · relecture : la mention tient sur une ligne, en six mots au plus.

## Accessibilité

- C'est du texte, lu à sa place : sur la Première page, après le sommaire ; dans une couverture en bandeau, avant le titre.
- Le cadre est décoratif : le sens est porté par le texte seul (`sens-par-la-couleur-seule`).
- `sur-accent` tient 4,5:1 sur `accent`, `sur-aplat-secondaire` sur `aplat`, `texte` sur `fond` (paires déclarées).

## À faire / À éviter

- **À faire** · Reflex · relecture : poser la mention à droite du logo, dans la Couverture.
- **À éviter** · Floor · relecture `capitales-espacees` : écrire « CONFIDENTIEL » en capitales espacées.
- **À faire** · Reflex · relecture : reprendre la même formule dans tous les documents internes.
- **À éviter** · Floor · lint `orange-en-statut` : marquer la confidentialité en orange ou par une pastille colorée.

## Jetons consommés

`texte`, `accent`, `sur-accent`, `sur-aplat-secondaire`, `graisse-grasse`, `interligne-corps`, `epaisseur-trait`, `taille-legende-a4`, `taille-legende-ecran` (par `--k-rendu-legende`), `espace-1`, `espace-2`.

## Balisage

Un simple paragraphe : le cadre vient de la feuille.

```html
<p class="k-diffusion">Interne, ne pas diffuser</p>
```
