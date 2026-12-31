---
nom: Contact
identifiant: [k-contact]
statut: Prête
resume: À qui écrire, et comment, à la fin d'un document ou d'une diapositive.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Pied de page, Aplat]
---

# Contact

## Usage

Dire au lecteur à qui s'adresser pour la suite : la personne qui porte la proposition, l'adresse de Katalyx. Il se pose en fin de document, dans une Section ou un [Aplat](aplat.md), ou sur la dernière diapositive.

- Le [Pied de page](pied-de-page.md) porte la mention de Katalyx (logo, adresse légale) ; le Contact porte une personne et ses coordonnées.
- Un seul Contact par document, sauf quand deux personnes ont deux rôles distincts.

## Anatomie

- `k-contact` : un `<address>`, en colonne, sans italique.
- `k-contact__nom` : le nom de la personne, en grasse.
- `k-contact__role` : son rôle (« CTO, Katalyx »), en `texte-secondaire` (ou `sur-aplat-secondaire` sur l'aplat).
- Les coordonnées : des liens `mailto:` et `tel:`, et l'adresse postale en paragraphe.

## Variantes

- Sur l'aplat (dans un `k-aplat` ou un `k-pied`) : le rôle et les liens prennent les couleurs `sur-aplat`.
- `k-contact--grand` : les coordonnées au corps du titre de niveau 3 du rendu, en Bricolage Grotesque grasse, lisibles de loin ; pour la [Dernière page](../modeles/derniere-page.md), en A4 comme en diapositive (#93). Le rôle garde sa taille.
- `k-contact--bandeau` : en deux colonnes, dans la conclusion d'un [Bandeau](bandeau.md) (`k-bandeau--conclusion`) au bas de la Dernière page d'une présentation, avec `k-contact--grand`. Le [Pied de page](pied-de-page.md) reste à côté, sur le fond uni. L'e-mail et le téléphone en haut, le nom et l'adresse dessous. Il tient aussi dans un [Aplat](aplat.md) sur toute la largeur ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)) : le Pied de page, logo blanc, s'y range à droite après lui, et le titre `h2` de la diapositive passe à 62 px.

<!-- exemple contact:simple -->

<!-- exemple contact:grand -->

<!-- exemple contact:bandeau -->

## Comportement

Aucune interactivité, sinon les liens : à l'écran, `mailto:` ouvre la messagerie, `tel:` le téléphone.

## Impression

- Le Contact ne se coupe jamais : `break-inside: avoid`.
- Les liens restent cliquables dans le PDF ; leur texte est l'adresse elle-même, lisible sur le papier.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Le bandeau passe à une colonne. Ailleurs, rien ne change : les coordonnées s'empilent déjà en colonne ; chaque lien `mailto:` et `tel:` garde une cible d'au moins `cible-minimale` de haut.

## Rédaction

- **Règle** · Floor · relecture `rien-d-invente` : les coordonnées sont réelles et publiques (celles de katalyx.fr) ; jamais une adresse plausible.
- **Règle** · Reflex · relecture : le texte du lien est l'adresse ou le numéro lui-même, jamais « Cliquez ici » ni « Écrivez-nous ».

## Accessibilité

- `<address>` dit au lecteur d'écran qu'il s'agit des coordonnées de l'auteur du document.
- Les liens ont un nom qui dit où ils mènent : l'adresse elle-même.
- Sur l'aplat, le texte tient le contraste `sur-aplat` sur `aplat` (paire déclarée).

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire le nom, le rôle, l'e-mail et le téléphone, dans cet ordre ; en bandeau, l'e-mail et le téléphone d'abord, puis le nom et l'adresse.
- **À éviter** · Reflex · relecture `fleche-de-gabarit` : chaîner les coordonnées par des séparateurs (« e-mail / téléphone / site ») ou une flèche.
- **À faire** · Floor · relecture `rien-d-invente` : reprendre les coordonnées publiques de Katalyx.
- **À éviter** · Floor · lint `emoji-comme-icone` : précéder l'e-mail ou le téléphone d'un émoji.

## Jetons consommés

`texte-secondaire`, `sur-pierre-secondaire`, `sur-aplat`, `sur-aplat-secondaire`, `accent-texte`, `police-titre`, `graisse-grasse`, `interligne-titre`, `taille-titre-3-a4`, `taille-titre-3-diapo`, `taille-titre-3-diapo-lecture`, `taille-titre-3-ecran` (par `--k-rendu-titre-3`), `taille-titre-1-diapo` (par `--k-rendu-titre-1`), `crenage-affiche`, `marge-page`, `espace-1`, `espace-2`, `espace-5`, `espace-6`, `espace-7`.

## Balisage

Une personne, son rôle, puis ses coordonnées, chacune sur sa ligne.

```html
<address class="k-contact">
  <p class="k-contact__nom">Katalyx</p>
  <p class="k-contact__role">Formations IA et agents sur mesure</p>
  <p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p>
  <p><a href="tel:+33484496980">04 84 49 69 80</a></p>
  <p>67 cours Mirabeau, 13100 Aix-en-Provence</p>
</address>

<address class="k-contact k-contact--grand">
  <p class="k-contact__role">Écrivez-nous ou appelez-nous</p>
  <p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p>
  <p><a href="tel:+33484496980">04 84 49 69 80</a></p>
  <p><a href="https://katalyx.fr">katalyx.fr</a></p>
</address>
```

En bandeau, le Contact est dans la conclusion, et le Pied de page à côté d'elle, sur la diapositive :

```html
<div class="k-bandeau k-bandeau--conclusion">
  <address class="k-contact k-contact--grand k-contact--bandeau">
    <p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p>
    <p><a href="tel:+33484496980">04 84 49 69 80</a></p>
    <p class="k-contact__role">Enguerrand Boulnois, fondateur</p>
    <p class="k-contact__role">67 cours Mirabeau, 13100 Aix-en-Provence</p>
  </address>
</div>
<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer>
```
