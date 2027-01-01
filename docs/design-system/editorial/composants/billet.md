---
nom: Billet
identifiant: [k-billet]
statut: Prête
resume: Le prix que Katalyx propose, en aplat orange, pour le trouver sans chercher ; en offre, avec sa durée, son groupe et l'action qui l'accepte.
rendus: [écran, A4, web]
orange: chiffre
lies: [Chiffres clés, Comparaison]
---

# Billet

## Usage

Donner le prix que Katalyx propose, une fois par document (récit 53) : celui d'une proposition, d'un devis, ou de la mission que recommande un mémo d'avant-vente (#40). Un document qui affiche plusieurs prix les met dans un [Tableau](tableau.md). Avec le chiffre décisif des [Chiffres clés](chiffres-cles.md), c'est un des rares endroits où l'orange est un fond (`aplat-orange-diapo`) : il signale ce que le lecteur cherche en premier.

- Le Billet ne porte qu'un prix : une durée, un nombre de participants ou une échéance vont dans les Chiffres clés. Seul le **Billet d'offre** fait exception : il présente une offre qu'on peut accepter tout de suite (la page d'une offre de katalyx.fr, une proposition commerciale), et y joint la durée et le groupe que le prix paie, puis l'action (#109).
- **Sur une page web**, c'est le seul grand orange de la page ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Dans une [Ouverture de page](../modeles/ouverture-de-page.md), il chevauche la photo, avec l'ombre `ombre-recouvrement` ; posé seul, il n'en a pas.
- Le détail du prix (lignes, quantités, total) va dans un [Tableau](tableau.md), dont le Billet reprend le total.

## Anatomie

- `k-billet` : l'aplat orange, texte `sur-accent` (l'encre), sans rayon ni encoche.
- `k-billet__corps` : la partie principale.
- `k-billet__libelle` : ce que le prix paie (« Forfait pour le groupe »), en grasse.
- `k-billet__prix` : le prix, en extra-grasse, au corps du titre de niveau 1 à l'écran et en A4, du chiffre clé sur le `web`.
- `k-billet__note` : la précision qui l'accompagne (« hors taxes », « par personne »).
- `k-billet__talon` : une partie à droite, séparée par un filet pointillé à l'encre, pour une seconde donnée sur le même prix (validité, échéance de paiement).
- `k-billet__valeur` : la donnée du talon, au corps du titre de niveau 3.
- `k-billet__donnees` (Billet d'offre) : un `<dl>` sous le prix, séparé de lui par un filet pointillé à l'encre ; chaque `<dt>` (« Durée », « Groupe ») en grasse, son `<dd>` à côté, au corps de la légende.
- `k-billet__action` (Billet d'offre) : un lien `<a>` en dernier, pleine largeur, en aplat d'encre (`aplat`, texte `sur-aplat`, en grasse), d'au moins `cible-minimale` de haut.

## Variantes

- Sans `k-billet__talon` : le Billet n'a que son corps.
- `k-billet--offre` : le Billet d'offre. Le corps porte le libellé, le prix et sa note, puis `k-billet__donnees` (la durée et le groupe, rien d'autre) et `k-billet__action`. Il n'a pas de talon : un prix par personne va dans la note. Il garde l'aplat orange et l'encre : le noir du billet de l'ancien site disparaît.

<!-- exemple billet:simple -->

<!-- exemple billet:offre -->

## Comportement

Aucune interactivité.

## Impression

- Le Billet ne se coupe jamais : `break-inside: avoid`.
- L'aplat orange s'imprime (`print-color-adjust: exact`) ; en noir et blanc, il reste un aplat gris, le prix à l'encre.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le Billet prend toute la largeur de la colonne.
- Le talon passe sous le corps, séparé par un filet pointillé horizontal à l'encre au lieu du filet vertical.
- Le Billet d'offre (`k-billet--offre`) garde son ordre : prix, données une par ligne, action en dernier, pleine largeur, d'au moins `cible-minimale` de haut.
- Le prix prend `taille-chiffre-web`, qui descend à 32 px.

## Rédaction

- **Règle** · Reflex · relecture : l'action du Billet d'offre dit le geste, à l'infinitif, sans flèche : « Réserver une session », « Accepter la proposition ». Imprimée, elle reste lisible seule : une proposition donne aussi le moyen d'accepter dans son [Contact](contact.md).
- **Règle** · Reflex · relecture : le prix s'écrit avec son unité et sa base (« 1 750 € HT »), avec une espace insécable entre le nombre et l'unité et entre les milliers.
- **Règle** · Floor · relecture `rien-d-invente` : le prix est celui que Katalyx propose, calculé et vérifiable dans le Tableau qui le détaille ; jamais une valeur plausible.

## Accessibilité

- Le texte du Billet est l'encre sur l'orange (`sur-accent` sur `accent`, 5,1:1, paire déclarée), jamais le blanc.
- Le prix est du texte, pas une image ; le libellé le précède dans l'ordre de lecture.
- Le filet du talon est décoratif ; la séparation est portée par le libellé du talon.
- L'action du Billet d'offre est un lien, jamais un `<button>` : elle mène quelque part. Son focus est un contour à l'encre (`sur-accent`), décalé de `focus-decalage` : le contour orange du focus ne se verrait pas sur l'orange.

## À faire / À éviter

- **À faire** · Floor · relecture `billet-hors-prix` : réserver le Billet au prix que Katalyx propose, une fois par document ou par page ; en offre, n'y joindre que la durée et le groupe.
- **À éviter** · Floor · relecture `billet-hors-prix` : mettre en Billet un gain, un budget estimé, ou une durée hors des données d'un Billet d'offre.
- **À faire** · Reflex · relecture : reprendre dans le Billet le total du Tableau qui détaille le prix.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le Billet ou y découper des encoches de ticket.
- **À éviter** · Floor · test `texte-sur-orange` : poser un texte blanc sur l’orange du Billet.

## Jetons consommés

`accent`, `sur-accent`, `aplat`, `sur-aplat`, `epaisseur-trait`, `cible-minimale`, `focus-epaisseur`, `focus-decalage`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-serre`, `interligne-titre`, `crenage-titre`, `taille-chiffre-a4`, `taille-chiffre-ecran`, `taille-titre-3-a4`, `taille-titre-3-ecran`, `taille-legende-a4`, `taille-legende-ecran` (par `--k-rendu-*`), `taille-chiffre-web`, `taille-titre-3-web`, `taille-legende-web` (sur le web), `espace-1`, `espace-3`, `espace-4`, `espace-5`, `espace-6`.

## Balisage

Le corps porte le prix ; le talon, facultatif, une seconde donnée sur ce prix.

```html
<div class="k-billet">
  <div class="k-billet__corps">
    <p class="k-billet__libelle">Forfait pour le groupe</p>
    <p class="k-billet__prix">1 750 € HT</p>
    <p class="k-billet__note">Cinq dirigeants, 350 € HT par personne</p>
  </div>
  <div class="k-billet__talon">
    <p class="k-billet__libelle">Par personne</p>
    <p class="k-billet__valeur">350 € HT</p>
  </div>
</div>
```

Le Billet d'offre :

```html
<div class="k-billet k-billet--offre">
  <div class="k-billet__corps">
    <p class="k-billet__libelle">Formation IA Dirigeants, Format Appliqué</p>
    <p class="k-billet__prix">1 750 € HT</p>
    <p class="k-billet__note">pour le groupe, soit 350 € HT par personne</p>
    <dl class="k-billet__donnees">
      <dt>Durée</dt><dd>Deux demi-journées</dd>
      <dt>Groupe</dt><dd>Cinq dirigeants au plus</dd>
    </dl>
    <a class="k-billet__action" href="https://katalyx.fr/contact">Réserver une session</a>
  </div>
</div>
```
