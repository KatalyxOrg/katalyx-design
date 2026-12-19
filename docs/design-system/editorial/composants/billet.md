---
nom: Billet
identifiant: [k-billet]
statut: Prête
resume: Le prix que Katalyx propose, en aplat orange, pour le trouver sans chercher.
rendus: [écran, A4, web]
orange: chiffre
lies: [Chiffres clés, Comparaison]
---

# Billet

## Usage

Donner le prix que Katalyx propose, une fois par document (récit 53) : celui d'une proposition, d'un devis, ou de la mission que recommande un mémo d'avant-vente (#40). Un document qui affiche plusieurs prix les met dans un [Tableau](tableau.md). Le Billet est l'un des deux seuls endroits où l'orange est un fond, avec le chiffre décisif des [Chiffres clés](chiffres-cles.md) : il signale ce que le lecteur cherche en premier.

- Le Billet ne porte qu'un prix : une durée, un nombre de participants ou une échéance vont dans les Chiffres clés.
- Le détail du prix (lignes, quantités, total) va dans un [Tableau](tableau.md), dont le Billet reprend le total.

## Anatomie

- `k-billet` : l'aplat orange, texte `sur-accent` (l'encre), sans rayon ni encoche.
- `k-billet__corps` : la partie principale.
- `k-billet__libelle` : ce que le prix paie (« Forfait pour le groupe »), en grasse.
- `k-billet__prix` : le prix, au corps du chiffre clé du rendu, en extra-grasse.
- `k-billet__note` : la précision qui l'accompagne (« hors taxes », « par personne »).
- `k-billet__talon` : une partie à droite, séparée par un filet pointillé à l'encre, pour une seconde donnée sur le même prix (validité, échéance de paiement).
- `k-billet__valeur` : la donnée du talon, au corps du titre de niveau 3.

## Variantes

- Sans `k-billet__talon` : le Billet n'a que son corps.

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

- **Règle** · Reflex · relecture : le prix s'écrit avec son unité et sa base (« 1 750 € HT »), avec une espace insécable entre le nombre et l'unité et entre les milliers.
- **Règle** · Floor · relecture `rien-d-invente` : le prix est celui que Katalyx propose, calculé et vérifiable dans le Tableau qui le détaille ; jamais une valeur plausible.

## Accessibilité

- Le texte du Billet est l'encre sur l'orange (`sur-accent` sur `accent`, 5,1:1, paire déclarée), jamais le blanc.
- Le prix est du texte, pas une image ; le libellé le précède dans l'ordre de lecture.
- Le filet du talon est décoratif ; la séparation est portée par le libellé du talon.

## À faire / À éviter

- **À faire** · Floor · relecture `billet-hors-prix` : réserver le Billet au prix que Katalyx propose, une fois par document.
- **À éviter** · Floor · relecture `billet-hors-prix` : mettre en Billet une durée, un nombre de jours, un gain ou un budget estimé.
- **À faire** · Reflex · relecture : reprendre dans le Billet le total du Tableau qui détaille le prix.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le Billet ou y découper des encoches de ticket.
- **À éviter** · Floor · test `texte-sur-orange` : poser un texte blanc sur l’orange du Billet.

## Jetons consommés

`accent`, `sur-accent`, `epaisseur-trait`, `police-titre`, `graisse-grasse`, `graisse-extra-grasse`, `interligne-serre`, `interligne-titre`, `crenage-titre`, `taille-chiffre-a4`, `taille-chiffre-ecran`, `taille-titre-3-a4`, `taille-titre-3-ecran`, `taille-legende-a4`, `taille-legende-ecran` (par `--k-rendu-*`), `espace-1`, `espace-5`, `espace-6`.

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
