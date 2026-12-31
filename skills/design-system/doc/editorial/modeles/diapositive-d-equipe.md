---
nom: Diapositive d'équipe
statut: Prête
resume: Une diapositive qui raconte d'où vient l'équipe, sur le fond à gauche, et la montre en portraits à droite, sous un Bandeau.
rendus: [diapo]
orange: repère
---

# Diapositive d'équipe

## Problème et usage

Une présentation commerciale dit d'où vient Katalyx et qui répondra du travail. En photo de groupe et en Puces, le lecteur ne sait pas qui est qui. La Diapositive d'équipe met son titre dans un Bandeau, le récit sur le fond, à gauche, et les personnes à droite, chacune sous son portrait ([#137](https://github.com/KatalyxOrg/katalyx-design/issues/137)).

Une fois par présentation. Pour montrer une séance, les locaux ou le groupe entier, prendre la [Diapositive avec photo](diapositive-avec-photo.md).

## Composition

- Un [Bandeau](../composants/bandeau.md) : un [Surtitre](../composants/surtitre.md) facultatif et le titre (`h2`), deux lignes au plus.
- À gauche, sur le fond, dans un `<div>` : le récit en deux ou trois courts paragraphes, et au besoin une [Phrase-clé](../composants/phrase-cle.md) qui le conclut, posée en bas (`k-phrase--seule`).
- À droite, une [Équipe](../composants/equipe.md) de deux à quatre personnes.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, **posé en dernier dans l'Équipe**, avec le logo blanc : il tombe sur l'aplat.

<!-- exemple diapositive-d-equipe:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Le Bandeau, le récit et l'Équipe sont ses enfants directs. Le paquet place tout. Aucune règle CSS à écrire.
- L'Équipe fait 640 px de large, à fond perdu à droite et en bas : les portraits partent du Bandeau et prennent la hauteur que le texte leur laisse. Rien ne les recouvre, ni forme, ni ombre, ni diagonale.
- Le récit prend la hauteur qui reste, et sa Phrase-clé en tient le bas.
- Le Modèle sert surtout en densité lecture, où le récit a la place de se dire. En projection, le récit tient en une ou deux phrases, et l'Équipe en trois personnes : à quatre, le texte passe à 20 px et la limite de 50 mots est vite atteinte.

## Impression

- Une page du PDF de 960 × 540 pt (`pdf-format`) ; son Pied de page porte le numéro « n / N ».
- Un texte trop long pousse l'Équipe hors de la page une fois les portraits à leur hauteur minimale de 240 px : `page-fixe-debordee` bloque alors le rendu. Raccourcir la phrase, pas le portrait.

## Accessibilité

- Le titre est un `h2`, chaque nom un `h3` ; l'ordre de lecture suit le DOM : le récit, puis les personnes, puis le Pied de page.
- Chaque portrait a un `alt` qui nomme la personne.

## Formes qui l'emploient

- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, où la page fixe porte `data-k-modele="diapositive-d-equipe"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : raconter un parcours qui se vérifie (un métier, une date, un produit livré), et laisser les portraits présenter les personnes.
- **À éviter** · Reflex · relecture : redire dans le récit les noms et les rôles écrits sous les portraits.
- **À faire** · Floor · relecture `photo-hors-katalyx` : montrer les vraies personnes, avec leur accord.
- **À éviter** · Reflex · katalyx-doc `diapo-dense` : écrire plus de 50 mots, phrases des personnes comprises, ou plus de 150 en densité lecture.
- **À éviter** · Floor · katalyx-doc `titre-diapo-long` : écrire un titre de plus de douze mots.
