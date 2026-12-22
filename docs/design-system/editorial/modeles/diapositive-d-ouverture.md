---
nom: Diapositive d'ouverture
statut: Prête
resume: La première diapositive d'une présentation, la Couverture en rendu diapositive, Temps fort de la présentation.
rendus: [diapo]
orange: —
---

# Diapositive d'ouverture

## Problème et usage

Une présentation qui s'ouvre sur une diapositive ordinaire n'a pas de Temps fort, et la première impression est la plus faible du deck. Celle-ci reprend la [Couverture](../composants/couverture.md) en rendu diapositive : l'aplat d'encre, le X géant, le logo blanc, le titre au corps du titre de niveau 1 (56 px), et une photo réelle, l'équipe ou une séance (#92). C'est le Temps fort de la présentation : une seule par présentation, en première diapositive.

Elle ouvre la présentation commerciale ; une séance de formation peut s'en passer.

## Composition

- [Couverture](../composants/couverture.md), toute la page fixe : en haut, le logo blanc (`k-couverture__haut`, `data-k-logo="logo-blanc"`) ; en bas, un [Surtitre](../composants/surtitre.md), le titre (`h1`, `k-couverture__titre`) et au besoin le chapo.
- Une photo réelle, facultative, dans une [Figure](../composants/figure.md) à fond perdu (`k-figure--fond-perdu`) qui est aussi `k-couverture__photo` : elle prend les 52 % de droite, toute la hauteur ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138)).
- Ou, sans photo, le [Motif](../composants/motif.md) (`data-k-motif`), posé en premier dans la Couverture : il prend la moitié droite et la place du X géant, qu'il reprend ([ADR 0019](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0019-les-diapositives-portent-des-images.md)). Jamais la photo et le Motif ensemble : une seule image par diapositive.
- Pas de Pied de page : la Couverture porte déjà le logo, et la première diapositive n'a pas de numéro.

<!-- exemple diapositive-d-ouverture:simple -->

<!-- exemple diapositive-d-ouverture:motif -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`, que la Couverture remplit entièrement. Le texte garde la gauche ; avec une photo, le X géant passe derrière le titre, qui reste à côté d'elle : à 56 px, une ligne y tient environ dix-huit signes. Avec le Motif, le texte garde la moitié gauche (une marge droite de la moitié de la page et `espace-8`, écrite dans le document) : le Motif ne passe jamais derrière lui.
- La photo est recadrée par son point focal (`--k-point-focal` sur la Figure), pour ne couper aucun visage.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`), première du PDF.
- Rien ne déborde (`page-fixe-debordee`) : un titre trop long se raccourcit, il ne passe jamais sous 56 px.

## Accessibilité

- Le titre est le `h1` de la présentation, premier signet du PDF.
- La photo a un `alt` qui dit qui elle montre et où ; le texte sur l'aplat tient le contraste `sur-aplat` sur `aplat` (paire déclarée), jamais posé sur la photo.

## Formes qui l'emploient

- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, où la page fixe porte `data-k-modele="diapositive-d-ouverture"`.

## À faire / À éviter

- **À faire** · Floor · relecture `temps-fort-unique` : garder la Diapositive d'ouverture comme le seul Temps fort de la présentation, en première diapositive.
- **À éviter** · Floor · relecture `temps-fort-unique` : clore la présentation sur un second Temps fort (X géant, aplat plein cadre) ; la dernière diapositive reste sobre.
- **À faire** · Floor · relecture `photo-hors-katalyx` : ouvrir sur une photo réelle de Katalyx, l'équipe ou une séance, avec l'accord des personnes, ou sur le Motif.
- **À éviter** · Reflex · relecture `motif-hors-place` : poser le Motif à côté de la photo, ou derrière le titre.
- **À éviter** · Floor · lint `degrade-ou-halo` : poser un halo ou un dégradé sur la photo ou sous le titre.
- **À éviter** · Floor · relecture `rien-d-invente` : ouvrir sur une image générée ou une photo de banque d'images.
