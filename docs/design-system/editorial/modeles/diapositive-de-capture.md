---
nom: Diapositive de capture
statut: Prête
resume: Une diapositive qui montre la capture du vrai outil, posée devant le Bandeau, et ses repères en Puces à côté.
rendus: [diapo]
orange: repère
---

# Diapositive de capture

## Problème et usage

Une formation à un outil qui le décrit au lieu de le montrer laisse la salle chercher, le lendemain, où se trouve ce dont on a parlé (« montrer, ne pas décrire »). La Diapositive de capture montre le vrai écran, en grand, qui recouvre le Bandeau et s'en détache par son ombre, et à côté ce qu'il faut y voir ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).

Pour chaque écran que l'on manipule en séance : une page GitHub, un réglage de confidentialité, une page du site. Une illustration ne remplace jamais cette capture.

## Composition

- Un [Bandeau](../composants/bandeau.md) : un [Surtitre](../composants/surtitre.md) et le titre (`h2`), deux lignes au plus.
- Une [Figure](../composants/figure.md) en variante `k-figure--devant` : la capture, en data URI, avec un `alt` qui dit ce qu'elle montre.
- Ses repères en [Puces](../composants/puces.md), quatre au plus : ce qu'il faut y voir, dans l'ordre de l'écran.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, logo tout encre sur Pierre.

<!-- exemple diapositive-de-capture:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`, de Pierre de préférence. Le paquet passe le Bandeau à 230 px, pose la capture dessus, sur 720 px de large, et les Puces à côté, sous le Bandeau. Aucune règle CSS à écrire.
- La capture garde ses proportions, jusqu'à 450 px de haut ; plus haute, elle se recadre sur la partie utile avant d'entrer dans le document.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- La capture est en data URI (`document-non-autonome`) : la compresser avant, et la prendre assez large pour rester nette, assez serrée pour que son texte se lise de la salle.

## Accessibilité

- La capture a un `alt` qui dit ce qu'elle montre (quel écran, dans quel état) ; ses repères sont écrits dans les Puces, pas seulement visibles dans l'image.
- Le titre est un `h2` ; l'ordre de lecture suit le DOM : la capture, puis ses repères.

## Formes qui l'emploient

- Présentation : `skills/katalyx-doc/formes/presentation/exemple.html`, où la page fixe porte `data-k-modele="diapositive-de-capture"` : la page publique de la formation, sur katalyx.fr.

## À faire / À éviter

- **À faire** · Floor · relecture `rien-d-invente` : montrer la capture du vrai outil, telle qu'il s'affiche, sans retouche.
- **À éviter** · Reflex · relecture : dessiner l'interface, ou la remplacer par une illustration.
- **À faire** · Reflex · relecture : écrire à côté ce qu'il faut voir sur la capture, quatre repères au plus.
- **À éviter** · Reflex · relecture : réduire la capture jusqu'à ce qu'elle ne se lise plus de la salle.
