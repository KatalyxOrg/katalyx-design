---
nom: Sommaire
identifiant: [k-sommaire]
statut: Spécifiée
resume: La liste des Sections du document, cliquables, sans numéros de page.
rendus: [écran, A4]
orange: —
lies: [Section]
---

# Sommaire

## Usage

Donner le plan d'un document long et y mener d'un clic (récit 54) : le mémo, la proposition, le rapport. Le Sommaire liste les [Sections](section.md), dans leur ordre et avec leur numéro.

- Un document de moins de quatre Sections n'en a pas besoin.
- Sans numéros de page : le PDF a ses signets, et un numéro de page faux est pire qu'aucun.

## Anatomie

- `k-sommaire` : le bloc, un `<nav>` nommé « Sommaire ».
- `k-sommaire__titre` : son titre, un `h2` au corps du titre de niveau 3.
- `k-sommaire__liste` : un `<ol>` sans numéros natifs, une entrée sous un filet `trait`.
- `k-sommaire__lien` : le lien vers l'`id` de la Section, sur deux colonnes, haut d'au moins `cible-minimale`.
- `k-sommaire__numero` : le numéro de la Section, en grasse, `texte-secondaire`, chiffres tabulaires.
- `k-sommaire__intitule` : le titre de la Section, souligné au survol.

## Variantes

Aucune.

## Comportement

Les liens sont de simples ancres (`href="#id"`) : le Sommaire marche sans JavaScript, à l'écran comme dans le PDF, où Chrome garde les liens internes. Le focus suit les jetons de focus.

## Impression

- Le Sommaire ne se coupe pas : `break-inside: avoid`.
- Les liens restent actifs dans le PDF ; aucun numéro de page n'est ajouté.

## Rédaction

- **Règle** · Reflex · relecture : chaque entrée reprend mot pour mot le titre de sa Section et son numéro.
- **Règle** · Reflex · relecture : le titre du bloc est « Sommaire », sans autre formule.

## Accessibilité

- `<nav aria-label="Sommaire">` : un repère de navigation que le lecteur d'écran liste.
- `<ol>` : la liste annonce son nombre d'entrées ; le numéro écrit répète l'ordre pour la vue.
- Chaque lien fait au moins 24 px de haut (`cible-trop-petite`), et son focus est visible (`anneau-de-focus`).
- Un lien vers un `id` absent est une faute : chaque entrée vise une Section existante.

## À faire / À éviter

- **À faire** · Reflex · relecture : faire pointer chaque entrée vers l'`id` de sa Section.
- **À éviter** · Reflex · relecture : ajouter des numéros de page ou des points de conduite.
- **À faire** · Floor · relecture `anneau-de-focus` : garder l'anneau de focus des liens à l'écran.
- **À éviter** · Floor · relecture `fleche-de-gabarit` : coller une flèche à chaque entrée.

## Jetons consommés

`texte`, `texte-secondaire`, `trait`, `police-titre`, `graisse-grasse`, `interligne-titre`, `epaisseur-trait`, `cible-minimale`, `focus`, `focus-epaisseur`, `focus-decalage`, `taille-titre-3-a4`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-2`, `espace-3`, `espace-6`.

## Balisage

Le titre du bloc nomme le repère de navigation par `aria-labelledby`.

```html
<nav class="k-sommaire" aria-labelledby="sommaire">
  <h2 class="k-sommaire__titre" id="sommaire">Sommaire</h2>
  <ol class="k-sommaire__liste">
    <li><a class="k-sommaire__lien" href="#contexte"><span class="k-sommaire__numero">01</span><span class="k-sommaire__intitule">Le contexte</span></a></li>
    <li><a class="k-sommaire__lien" href="#constats"><span class="k-sommaire__numero">02</span><span class="k-sommaire__intitule">Trois chaînes pour un seul métier</span></a></li>
  </ol>
</nav>
```
