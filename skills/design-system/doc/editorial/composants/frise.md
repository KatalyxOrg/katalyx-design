---
nom: Frise
identifiant: [k-frise]
statut: Prête
resume: Un déroulé, une ligne par étape, chacune avec une barre proportionnelle à sa durée ; minutée ou par phases.
rendus: [écran, A4, diapo, web]
orange: repère
lies: [Étapes, Disque, Tableau, Puces]
---

# Frise

## Usage

Montrer un déroulé dans le temps, et le poids de chaque étape : le programme d'une séance, les phases d'un projet. Empruntée à la direction « Fiches » (ADR 0004) : on voit la durée plutôt qu'on ne la lit. Il n'y a qu'une Frise (ADR 0016), en deux échelles, avec le même balisage :

- **minutée** : une séance, en minutes, avec ses heures (« 9 h 00 ») ;
- **par phases** : un projet, en semaines ou en mois, chaque phase à son début (un Gantt simple).

Une suite d'actions sans durée est une liste d'[Étapes](etapes.md) ; un planning qui demande plusieurs colonnes de données est un [Tableau](tableau.md).

## Anatomie

- `k-frise` : la liste ordonnée (`<ol>`), qui porte `data-total`, la durée totale dans l'unité choisie.
- `k-frise__etape` : une étape (`<li>`), avec `data-debut` (son début depuis le départ) et `data-duree` (sa durée), dans la même unité.
- `k-frise__quand` : l'heure ou la période, en Bricolage Grotesque extra-grasse et en chiffres tabulaires . Sur le `web`, un moment court (« Jour 1 », « J+30 ») se pose dans un [Disque](disque.md) orange de 80 px ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)) ; une période plus longue reste en `texte-secondaire`.
- `k-frise__contenu` : ce qui s'y fait ; `k-frise__intitule` en grasse pour son nom. Il peut porter des [Puces](puces.md), sous l'intitulé, pour le détail d'une phase : il s'écrit alors en `<div>`, et la barre reste en face de l'intitulé.
- La barre : dans la troisième colonne, une piste `fond-pierre-clair` et, par-dessus, une barre épaisse à l'encre qui commence à `data-debut / data-total` et dure `data-duree / data-total` de la piste. Elle est dessinée par la feuille (`attr()` typé), sans JavaScript. Sur le `web`, elle a les mêmes rôles, et le site la dessine.

## Variantes

- `k-frise__etape--pause` : une pause, en `texte-secondaire`, barre en `fond-pierre`.
- `k-frise__etape--en-cours` : l'étape en cours, écrite dans la source ; la ligne passe en aplat, barre `sur-aplat`. Jamais en orange.
- `k-frise--direct` : la Frise en direct d'une séance. Chaque étape porte son heure de début (`data-heure="09:20"`) ; à l'écran, l'étape dont l'heure encadre l'heure du poste passe en aplat.

<!-- exemple frise:direct -->

<!-- exemple frise:phases -->

<!-- exemple frise:web -->

## Comportement

- La Frise en direct est calculée par le JavaScript que `katalyx-doc` inclut dans le document, à l'ouverture, puis au retour sur la page (`visibilitychange`) : jamais pendant la lecture, rien ne change seul sous les yeux du lecteur. L'étape marquée reçoit `aria-current="step"`.
- À l'impression, la marque en direct disparaît (elle n'existe que sous `@media screen`) : le PDF ne dépend pas de l'heure du rendu. Une étape `--en-cours` écrite dans la source reste marquée.
- Sous 40 rem de large à l'écran, la barre passe sous l'étape.
- Sur le web, ce script n'est pas livré : un Support qui emploie `k-frise--direct` calcule lui-même l'étape en cours, aux mêmes moments, et pose `aria-current="step"`.

## Impression

- Une étape ne se coupe jamais : `break-inside: avoid` sur `k-frise__etape`.
- La Frise, elle, peut se couper entre deux étapes ; une Frise courte se garde d'un bloc en la plaçant en début de page.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Une étape par ligne, comme au-dessus du seuil ; la barre quitte sa troisième colonne et passe sous le contenu, sur toute la largeur de l'étape.
- `k-frise__quand` reste au-dessus de l'intitulé, au corps de la légende, ou dans son Disque, qui garde sa taille.
- La page ne défile jamais à l'horizontale : aucune largeur fixe de colonne.

## Rédaction

- **Règle** · Reflex · relecture : l'heure ou la période est écrite en clair dans `k-frise__quand` (« 9 h 00 », « Semaines 1 à 3 ») ; les attributs ne servent qu'à la barre.
- **Règle** · Reflex · relecture : l'intitulé d'une étape dit ce qui s'y fait, d'un verbe ou d'un nom (« Panorama des outils »), suivi au besoin d'une phrase.
- **Règle** · Reflex · relecture `fleche-de-gabarit` : un passage d'une étape à l'autre peut s'écrire avec la flèche de suite, précédée d'une espace insécable (« Jour 1 → Jour 2 ») ; jamais une flèche collée à un lien.
- **Règle** · Reflex · relecture `frise-disproportionnee` : les durées des attributs sont les vraies durées, et leur somme tient dans `data-total`.

## Accessibilité

- Une liste ordonnée : le lecteur d'écran annonce le nombre d'étapes et leur ordre.
- La barre est un pseudo-élément, décoratif : la durée est dite par le texte de `k-frise__quand` ou du contenu.
- L'étape en cours ne repose pas sur la couleur seule : la Frise en direct pose `aria-current="step"` ; une étape `--en-cours` écrite dans la source le dit aussi dans son texte (« en cours »).

## À faire / À éviter

- **À faire** · Reflex · relecture `frise-disproportionnee` : donner à chaque étape sa vraie durée, pour que la barre la montre.
- **À éviter** · Floor · lint `orange-en-statut` : marquer l'étape en cours en orange ; elle passe en aplat. Sur le web, tous les moments ont leur Disque, ou aucun.
- **À faire** · Reflex · relecture : choisir une seule unité par Frise (minutes, semaines ou mois) et la dire dans `k-frise__quand`.
- **À éviter** · Floor · relecture `defilement-automatique` : faire avancer la Frise en direct pendant la lecture, avec une minuterie.
- **À éviter** · Floor · relecture `mono-decorative` : écrire les heures en JetBrains Mono.

## Jetons consommés

`aplat`, `sur-aplat`, `sur-aplat-secondaire`, `texte-secondaire`, `trait`, `accent`, `sur-accent`, `fond-pierre`, `fond-pierre-clair`, `police-titre`, `taille-chapo-diapo`, `taille-chapo-diapo-lecture` (par `--k-rendu-chapo`), `graisse-grasse`, `graisse-extra-grasse`, `epaisseur-trait`, `espace-2`, `espace-3`, `espace-4`, `espace-5`.

## Balisage

Une Frise minutée en direct ; une Frise par phases a le même balisage, en semaines, sans `--direct` ni `data-heure`.

```html
<ol class="k-frise k-frise--direct" data-total="180">
  <li class="k-frise__etape" data-heure="09:00" data-debut="0" data-duree="20">
    <span class="k-frise__quand">9 h 00</span>
    <span class="k-frise__contenu"><strong class="k-frise__intitule">Acculturation.</strong> L'IA sans jargon.</span>
  </li>
  <li class="k-frise__etape k-frise__etape--pause" data-heure="10:30" data-debut="90" data-duree="10">
    <span class="k-frise__quand">10 h 30</span>
    <span class="k-frise__contenu"><strong class="k-frise__intitule">Pause</strong></span>
  </li>
</ol>

<ol class="k-frise" data-total="12">
  <li class="k-frise__etape k-frise__etape--en-cours" data-debut="0" data-duree="3">
    <span class="k-frise__quand">Semaines 1 à 3</span>
    <span class="k-frise__contenu"><strong class="k-frise__intitule">Cadrage</strong>, en cours</span>
  </li>
</ol>
```
