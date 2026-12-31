---
nom: Bloc à copier
identifiant: [k-code]
statut: Prête
resume: Un code, une commande ou un message prêt à copier, avec un bouton « Copier » à l'écran que l'impression retire.
rendus: [écran, A4]
orange: repère
lies: [Encadré]
---

# Bloc à copier

## Usage

Donner au lecteur un texte à reprendre tel quel : une commande, un extrait de code, une demande à coller dans un outil d'IA, un e-mail prêt à envoyer. À l'écran, un bouton le copie ; sur le papier, le bloc reste lisible.

- Un code, une commande, un identifiant : le bloc de base, en JetBrains Mono.
- Un message en français (un e-mail, une réponse, une demande en langue naturelle) : la variante `k-code--texte`, en Schibsted Grotesk, car JetBrains Mono ne sert qu'au code (`mono-decorative`).
- Un mot de code dans une phrase reste un `<code>` dans le texte.

## Anatomie

- `k-code` : le bloc. Un en-tête à l'encre et un contenu sur Pierre clair le distinguent d'une explication ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).
- `k-code__entete` : la ligne du haut, en `aplat`, qui porte le titre et, à l'écran, le bouton.
- `k-code__titre` : ce que le bloc contient (« La commande », « Message proposé »), au corps du texte et en grasse, en `sur-aplat`, après un carré orange.
- `k-code__contenu` : le texte à copier, sur `fond-pierre-clair`, un `<pre><code>` pour du code, un `<div>` pour un message en français ; les retours à la ligne sont gardés.
- `k-code__copier` : le bouton « Copier », ajouté par le JavaScript du paquet, jamais écrit dans le document.

## Variantes

- `k-code--texte` : un message en français, en police du texte.

<!-- exemple bloc-a-copier:commande -->

<!-- exemple bloc-a-copier:texte -->

## Comportement

À l'écran, le JavaScript du paquet (injecté par `katalyx-doc` dans `<script data-katalyx>`, sans réseau) ajoute dans l'en-tête un bouton « Copier », nommé « Copier : <titre> » pour le lecteur d'écran. Il copie le texte du contenu tel quel, puis affiche « Copié » deux secondes, après la réponse du presse-papiers seulement (`envoi-simule`). Sans JavaScript, le bloc reste lisible et se sélectionne à la main.

## Impression

- Le bouton est retiré (`display: none` en `@media print`) : l'impression se dégrade sans rien perdre du contenu.
- Le bloc peut se couper entre deux pages, avec au moins trois lignes d'un paragraphe de chaque côté (`orphans`, `widows`) ; il garde ses marges intérieures des deux côtés (`box-decoration-break: clone`). Il ne laisse donc plus un grand blanc en bas de page (#41). Son en-tête ne se sépare pas du contenu. Un code plus long qu'une demi-page A4 va en annexe.
- Les lignes longues passent à la ligne (`white-space: pre-wrap`), rien n'est coupé au bord de la page.

## Rédaction

- **Règle** · Reflex · relecture : le titre dit ce qu'on copie et où on le colle (« Demande à coller dans l'outil d'IA »).
- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : un message en français, dans `k-code--texte`, suit la typographie française ; un code, dans `<pre><code>`, en est exempt.

## Accessibilité

- Le bouton est un vrai `<button type="button">`, au clavier, d'au moins 24 × 24 px (`cible-minimale`), avec un focus visible au rôle `focus`.
- Son nom accessible reprend le titre du bloc : plusieurs boutons « Copier » d'une page se distinguent.
- Le contenu est du texte : le lecteur d'écran le lit sans le bouton.

## À faire / À éviter

- **À faire** · Floor · relecture `mono-decorative` : mettre un message en français dans `k-code--texte`, en police du texte.
- **À éviter** · Floor · relecture `contenu-cache-sans-js` : replier le contenu derrière le bouton ou le charger par le JavaScript.
- **À faire** · Reflex · relecture : donner un titre à chaque bloc, qui nomme le bouton.
- **À éviter** · Reflex · relecture : écrire soi-même un bouton « Copier » dans le document : le paquet l'ajoute, et l'impression le retire.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le bloc ou son bouton.

## Jetons consommés

`aplat`, `sur-aplat`, `accent`, `fond-pierre-clair`, `texte`, `focus`, `focus-epaisseur`, `focus-decalage`, `cible-minimale`, `rayon`, `police-code`, `police-texte`, `graisse-grasse`, `interligne-corps`, `taille-cellule-a4`, `taille-cellule-ecran`, `taille-texte-a4`, `taille-texte-ecran`, `taille-legende-ecran` (par `--k-rendu-*`), `espace-2`, `espace-3`, `espace-4`, `espace-5`.

## Balisage

Le bouton n'est pas écrit : le JavaScript du paquet l'ajoute dans l'en-tête, à l'écran.

```html
<div class="k-code">
  <div class="k-code__entete"><p class="k-code__titre">La commande</p></div>
  <pre class="k-code__contenu"><code>pnpm katalyx-doc memo.html</code></pre>
</div>

<div class="k-code k-code--texte">
  <div class="k-code__entete"><p class="k-code__titre">Message proposé</p></div>
  <div class="k-code__contenu">Bonjour,
Vous trouverez ci-joint notre proposition.</div>
</div>

<!-- À l'écran, après le JavaScript du paquet : -->
<button type="button" class="k-code__copier" aria-label="Copier : La commande">Copier</button>
```
