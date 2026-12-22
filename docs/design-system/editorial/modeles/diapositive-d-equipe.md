---
nom: Diapositive d'équipe
statut: Prête
resume: Une diapositive qui raconte d'où vient l'équipe, sur le fond à gauche, et la montre en portraits à droite.
rendus: [diapo]
orange: —
---

# Diapositive d'équipe

## Problème et usage

Une présentation commerciale dit d'où vient Katalyx et qui répondra du travail. En photo de groupe et en Puces, le lecteur ne sait pas qui est qui. La Diapositive d'équipe met le récit sur le fond, à gauche, et les personnes à droite, chacune sous son portrait ([#137](https://github.com/KatalyxOrg/katalyx-design/issues/137)).

Une fois par présentation. Pour montrer une séance, les locaux ou le groupe entier, prendre la [Diapositive avec photo](diapositive-avec-photo.md).

## Composition

- À gauche, sur le fond : un [Surtitre](../composants/surtitre.md) facultatif, le titre (`h2`), puis le récit en deux ou trois courts paragraphes, et au besoin une [Phrase-clé](../composants/phrase-cle.md) qui le conclut, posée en bas (`k-phrase--seule`).
- À droite, une [Équipe](../composants/equipe.md) de deux à quatre personnes.
- [Pied de page](../composants/pied-de-page.md) en variante `k-pied--diapo`, **posé en dernier dans l'Équipe**, avec le logo blanc : il tombe sur l'aplat.

<!-- exemple diapositive-d-equipe:simple -->

## Disposition

- **Diapositive** : une page fixe (`.k-page`) de 960 × 540 pt, dans un document `data-k-format="presentation"`. Deux colonnes égales, ou 52 % pour un récit au titre long ; cette grille s'écrit dans le document, avec des rôles (`diapo-equipe`).
- Le récit reçoit une marge intérieure de `espace-9` en haut et en bas (`espace-8` pour un récit de trois paragraphes), de `marge-page` à gauche et de `espace-8` à droite.
- L'Équipe remplit sa colonne à fond perdu, sans marge extérieure (`margin: 0`) : les portraits partent du haut de la diapositive et prennent la hauteur que le texte leur laisse.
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
