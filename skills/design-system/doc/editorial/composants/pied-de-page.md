---
nom: Pied de page
identifiant: [k-pied]
statut: Prête
resume: La fin sobre d'un document ou d'une diapositive, le logo et une mention, en aplat.
rendus: [A4, diapo]
orange: —
lies: [Contact, Couverture]
---

# Pied de page

## Usage

Clore un document par un bloc sobre : le logo et une mention (raison sociale, adresse, site). Sur une diapositive, une ligne en bas à droite. Le pied ne fait pas « plaquette » (récit 56) : le halo, le grain et le grand « Katalyx. » restent au footer du site.

- Le pied courant de chaque page intérieure d'un A4 est écrit par katalyx-doc dans le `@page` : « n / N » dans la marge Pierre, le titre du document à côté ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)) ; le numéro « n / N » de chaque diapositive, dans son `k-pied--diapo`. L'auteur n'écrit jamais l'un ni l'autre.
- Un appel à écrire (adresse, téléphone) se pose dans un [Contact](contact.md) au-dessus du pied, pas dans la mention.

## Anatomie

- `k-pied` : le bloc, un `<footer>` en `aplat`, texte en `sur-aplat-secondaire` au corps de la légende, logo et mention de part et d'autre. En A4, il est à fond perdu, d'un bord à l'autre de la page.
- `k-pied__logo` : le logotype blanc, 140 px de large (`logo-largeur`) ; sur une diapositive, celui de son fond.
- `k-pied__mention` : un paragraphe court, 42 em au plus.

## Variantes

- `k-pied--diapo` : une ligne posée en bas à droite d'une diapositive (position absolue dans la `.k-page`), **toujours sur un fond uni**, jamais sur une bande ni une forme ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)). Le texte suit le fond ; l'auteur choisit le logo : `logo-noir` sur le papier, `logo-blanc` sur l'encre, `logo-encre` sur Pierre et sur l'orange. Sur une diapositive qui porte le [Motif](motif.md), il passe à gauche. Après un [Contact](contact.md) en bandeau, il se range à droite du bandeau, centré dans sa hauteur. À gauche du logo, katalyx-doc écrit le numéro « n / N » de la diapositive, en chiffres tabulaires, sur toutes sauf la première (#88) : N est le nombre de diapositives affichées, compté au rendu. Une diapositive est un enfant direct de `<body>` : une page fixe enveloppée ou masquée n'est ni numérotée ni comptée.

<!-- exemple pied-de-page:a4 -->

<!-- exemple pied-de-page:diapo -->

## Comportement

Aucune interactivité.

## Impression

- Le pied ne se coupe jamais : `break-inside: avoid`. Il suit le dernier bloc du document, dont il ne se sépare pas : il ne passe pas seul à la page suivante.
- Le pied courant de chaque page A4 est écrit par katalyx-doc : « n / N » en Bricolage Grotesque extra-grasse, 11 pt, à l'encre sur Pierre, puis le titre en Schibsted 400, 8 pt, `texte-secondaire` ; les pages fixes A4 (`.k-page`) n'en ont pas.
- Sur une diapositive, le numéro « n / N » est un compteur CSS posé par katalyx-doc : il se lit à l'écran comme dans le PDF, dans l'ordre du document. La première diapositive n'en porte pas.
- `k-pied--diapo` vit dans la page fixe de la diapositive, que katalyx-doc refuse de voir déborder.

## Rédaction

- **Règle** · Reflex · relecture : la mention donne la raison sociale, l'adresse et le site, sans slogan.
- **Règle** · Floor · relecture `rien-d-invente` : la mention ne porte que des faits publics de Katalyx (adresse, SIRET, site).

## Accessibilité

- `<footer>` : le lecteur d'écran l'annonce comme pied du document, lu en dernier.
- Le logo porte `alt="Katalyx"`.
- `sur-aplat-secondaire` tient 4,5:1 sur `aplat`, `texte-secondaire` sur `fond`, `sur-pierre-secondaire` sur `fond-pierre`, `sur-accent` sur `accent` (paires déclarées).

## À faire / À éviter

- **À faire** · Floor · relecture `logo-trop-petit` : poser le logotype à 140 px de large au moins.
- **À éviter** · Floor · lint `degrade-ou-halo` : reprendre le halo et le grain du footer du site dans un document.
- **À faire** · Reflex · relecture : laisser katalyx-doc écrire le pied courant (« n / N » et le titre) et le numéro des diapositives.
- **À éviter** · Floor · relecture `temps-fort-unique` : faire du pied un second Temps fort (grand « Katalyx. », X géant).
- **À faire** · Floor · relecture `logo-deforme` : sur Pierre et sur l'orange, prendre le logo tout encre du paquet (`logo-encre`).
- **À éviter** · Floor · relecture `logo-sans-zone` : coller la mention au logo, dans sa zone de protection.

## Jetons consommés

`aplat`, `fond-pierre`, `texte`, `sur-aplat-secondaire`, `texte-secondaire`, `sur-pierre-secondaire`, `sur-accent`, `logo-largeur`, `marge-page`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture` (par `--k-rendu-legende`), `espace-5`, `espace-6`, `espace-8`.

## Balisage

En A4, le pied clôt le document ; sur une diapositive, il est posé dans la page fixe.

```html
<footer class="k-pied">
  <img class="k-pied__logo" data-k-logo="logo-blanc" alt="Katalyx">
  <p class="k-pied__mention">Katalyx, 67 cours Mirabeau, 13100 Aix-en-Provence. katalyx.fr</p>
</footer>

<section class="k-page">
  …
  <footer class="k-pied k-pied--diapo">
    <img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx">
  </footer>
</section>
```
