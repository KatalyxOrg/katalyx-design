---
nom: Sommaire
identifiant: [k-sommaire]
statut: Prête
resume: La liste des Sections du document, et au besoin de leurs intertitres, cliquables, sans numéros de page.
rendus: [écran, A4]
orange: —
lies: [Section]
---

# Sommaire

## Usage

Donner le plan d'un document long et y mener d'un clic (récit 54) : le mémo, la proposition, le rapport. Le Sommaire liste les [Sections](section.md), dans leur ordre et avec leur numéro.

- **Sa place est la [Première page](../modeles/premiere-page.md)**, sous le titre ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) : le lecteur saisit le sujet et le plan d'un coup d'œil. Trop long pour elle, il refuse le rendu (`page-fixe-debordee`) : retirer le second niveau, ou raccourcir les intitulés.
- Un document court, à couverture en bandeau, n'en a pas besoin.
- Un document de référence, qu'on consulte plus qu'on ne le lit d'un trait (un cahier des charges), liste aussi les intertitres de ses Sections : c'est le second niveau, facultatif. Un seul niveau suffit partout ailleurs.
- Sans numéros de page : le PDF a ses signets, et un numéro de page faux est pire qu'aucun.

## Anatomie

- `k-sommaire` : le bloc, un `<nav>` nommé « Sommaire ».
- `k-sommaire__titre` : son titre, un `h2` au corps du titre de niveau 3.
- `k-sommaire__liste` : un `<ol>` sans numéros natifs, une entrée sous un filet `trait`. Sur la Première page, trois colonnes (deux pour deux ou quatre Sections), chaque entrée sous un filet de 4 px à l'encre ; il reste toujours 32 px au moins entre lui et le logo.
- `k-sommaire__lien` : le lien vers l'`id` de la Section, sur deux colonnes, haut d'au moins `cible-minimale`.
- `k-sommaire__numero` : le numéro de la Section, en grasse, `texte-secondaire`, chiffres tabulaires.
- `k-sommaire__intitule` : le titre de la Section, souligné au survol.
- `k-sommaire__sous-liste` (facultatif) : un `<ol>` imbriqué dans l'entrée d'une Section, qui liste ses intertitres (`h3`). Ses entrées ont le même lien, le même numéro et le même intitulé, alignés sur l'intitulé de la Section, sans filet entre elles ; le numéro y est en graisse normale.

## Variantes

Aucune variante de bloc. Sur la Première page, un Sommaire à deux niveaux se lit colonne par colonne, de haut en bas. Le second niveau s'ajoute entrée par entrée, en posant une `k-sommaire__sous-liste` dans les Sections qui ont des intertitres à citer ; les autres en restent au premier niveau.

<!-- exemple sommaire:simple -->

<!-- exemple sommaire:deux-niveaux -->

## Comportement

Les liens sont de simples ancres (`href="#id"`) : le Sommaire marche sans JavaScript, à l'écran comme dans le PDF, où Chrome garde les liens internes. Le focus suit les jetons de focus.

## Impression

- Le Sommaire ne se coupe pas : `break-inside: avoid`. Un Sommaire à deux niveaux plus haut qu'une page se coupe entre deux Sections, jamais entre une Section et ses intertitres.
- Les liens restent actifs dans le PDF ; aucun numéro de page n'est ajouté.

## Rédaction

- **Règle** · Reflex · relecture : chaque entrée reprend mot pour mot le titre de sa Section et son numéro.
- **Règle** · Reflex · relecture : le titre du bloc est « Sommaire », sans autre formule.
- **Règle** · Reflex · relecture : une entrée du second niveau reprend mot pour mot l'intertitre visé, et son numéro s'il en a un (« 4.1 ») ; jamais de troisième niveau.

## Accessibilité

- `<nav aria-label="Sommaire">` : un repère de navigation que le lecteur d'écran liste.
- `<ol>` : la liste annonce son nombre d'entrées ; le numéro écrit répète l'ordre pour la vue. La sous-liste, imbriquée dans l'entrée de sa Section, est annoncée comme une liste de niveau 2.
- Chaque lien fait au moins 24 px de haut (`cible-trop-petite`), et son focus est visible (`anneau-de-focus`).
- Un lien vers un `id` absent est une faute : chaque entrée vise une Section existante.

## À faire / À éviter

- **À faire** · Reflex · relecture : faire pointer chaque entrée vers l'`id` de sa Section.
- **À éviter** · Reflex · relecture : ajouter des numéros de page ou des points de conduite.
- **À faire** · Floor · relecture `anneau-de-focus` : garder l'anneau de focus des liens à l'écran.
- **À éviter** · Reflex · relecture `fleche-de-gabarit` : coller une flèche à chaque entrée.
- **À faire** · Reflex · relecture : donner un `id` à chaque intertitre cité au second niveau, cible de son entrée.
- **À éviter** · Reflex · relecture : ajouter un troisième niveau, ou un second niveau à un document qu'on lit d'un trait.

## Jetons consommés

`texte`, `texte-secondaire`, `trait`, `police-titre`, `graisse-normale`, `graisse-grasse`, `interligne-titre`, `epaisseur-trait`, `cible-minimale`, `focus`, `focus-epaisseur`, `focus-decalage`, `taille-titre-3-a4`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `espace-1`, `espace-2`, `espace-3`, `espace-6`.

## Balisage

Le titre du bloc nomme le repère de navigation par `aria-labelledby`. Le second niveau, facultatif, s'imbrique dans l'entrée de sa Section, après son lien.

```html
<nav class="k-sommaire" aria-labelledby="sommaire">
  <h2 class="k-sommaire__titre" id="sommaire">Sommaire</h2>
  <ol class="k-sommaire__liste">
    <li><a class="k-sommaire__lien" href="#contexte"><span class="k-sommaire__numero">1</span><span class="k-sommaire__intitule">Le contexte</span></a></li>
    <li><a class="k-sommaire__lien" href="#constats"><span class="k-sommaire__numero">2</span><span class="k-sommaire__intitule">Trois chaînes pour un seul métier</span></a></li>
  </ol>
</nav>

<nav class="k-sommaire" aria-labelledby="sommaire-2">
  <h2 class="k-sommaire__titre" id="sommaire-2">Sommaire</h2>
  <ol class="k-sommaire__liste">
    <li>
      <a class="k-sommaire__lien" href="#exigences"><span class="k-sommaire__numero">4</span><span class="k-sommaire__intitule">Exigences fonctionnelles</span></a>
      <ol class="k-sommaire__sous-liste">
        <li><a class="k-sommaire__lien" href="#reservation"><span class="k-sommaire__numero">4.1</span><span class="k-sommaire__intitule">Réservation des salles</span></a></li>
        <li><a class="k-sommaire__lien" href="#facturation"><span class="k-sommaire__numero">4.2</span><span class="k-sommaire__intitule">Facturation</span></a></li>
      </ol>
    </li>
  </ol>
</nav>
```
