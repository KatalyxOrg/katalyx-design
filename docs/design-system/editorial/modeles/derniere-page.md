---
nom: Dernière page
statut: Prête
resume: La fin d'un document ou d'une présentation, qui dit la suite : un titre qui appelle, trois étapes au plus, un Contact en grand.
rendus: [A4, diapo]
orange: repère
---

# Dernière page

## Problème et usage

Un programme de formation ou une présentation commerciale qui finit sur trois étapes et un contact en petit n'appelle à rien : le lecteur referme sans savoir quoi faire. La Dernière page donne la suite : un titre qui la dit (« 30 minutes pour savoir par où commencer »), trois étapes au plus, et un [Contact](../composants/contact.md) en grand, aux liens réels (#93).

Ce n'est pas un Temps fort : celui d'une présentation commerciale est son ouverture, celui d'un programme sa Première page. La Dernière page ne porte qu'une idée, la suite, et la met en avant : un Bandeau pour le titre, un disque orange par étape, le Contact sur l'encre en bas.

## Composition

- Un [Surtitre](../composants/surtitre.md) facultatif (« Prochaine étape »), puis le titre (`h2`), qui dit la suite et ce qu'elle coûte au lecteur (une durée, un appel).
- [Étapes](../composants/etapes.md), trois au plus.
- [Contact](../composants/contact.md) en variante `k-contact--grand` : liens `mailto:` et `tel:`, et le site.
- **En bandeau**, la disposition d'une présentation commerciale ([#138](https://github.com/KatalyxOrg/katalyx-design/issues/138), #143) : le titre dans un [Bandeau](../composants/bandeau.md) ; les Étapes en affiche (`k-etapes--affiche`), chacune sous son grand disque orange ; le Contact (`k-contact--grand k-contact--bandeau`) dans la conclusion (`k-bandeau k-bandeau--conclusion`), le Pied de page à côté d'elle, sur le fond uni. Sans Motif.
- **Côte à côte**, en diapositive, le [Motif](../composants/motif.md), facultatif (`data-k-motif`) ; un texte ne passe dessus que par un bloc opaque, un [Cartouche](../composants/cartouche.md).
- [Pied de page](../composants/pied-de-page.md) : le bloc en A4, la variante `k-pied--diapo` en diapositive.

<!-- exemple derniere-page:a4 -->

<!-- exemple derniere-page:diapo -->

<!-- exemple derniere-page:bandeau -->

## Disposition

- **A4** : la dernière Section du document (`k-section k-section--saut`), qui commence une page ; le Pied de page la suit. Les Étapes et le Contact côte à côte, en deux colonnes ; cette grille s'écrit dans le document, avec des rôles.
- **Diapositive, en bandeau** : le Bandeau, les Étapes et la conclusion sont les enfants directs de la page. Le paquet place tout. Aucune règle CSS à écrire.
- **Diapositive, côte à côte** : la dernière page fixe d'une présentation, au titre dans un Bandeau, comme la [Diapositive pleine largeur](diapositive-pleine-largeur.md) ; les Étapes à gauche, le Contact à droite, lisible de loin. Avec le Motif, le Pied de page passe à gauche, sur le fond uni.

## Impression

- En A4, la Dernière page commence une page (`k-section--saut`) et le Contact ne se coupe jamais.
- En diapositive, une page du PDF de 960 × 540 pt ; son Pied de page porte le numéro « n / N ».

## Accessibilité

- Le titre est un `h2` : la Dernière page est un signet du PDF.
- Les liens du Contact sont de vrais liens, cliquables dans le PDF ; leur texte est l'adresse elle-même.

## Formes qui l'emploient

- Programme de formation : `skills/katalyx-doc/formes/programme-de-formation/exemple.html`, en A4.
- Présentation commerciale : `skills/katalyx-doc/formes/presentation-commerciale/exemple.html`, en diapositive, en bandeau.
- Dans les deux, ce qui la compose porte `data-k-modele="derniere-page"`.

## À faire / À éviter

- **À faire** · Reflex · relecture : écrire un titre qui dit la suite et ce qu'elle demande (« 30 minutes pour savoir par où commencer »).
- **À éviter** · Reflex · relecture : finir sur « Merci » ou « Des questions ? ».
- **À faire** · Reflex · relecture : mettre des liens réels dans le Contact (`mailto:`, `tel:`, le site).
- **À éviter** · Floor · relecture `temps-fort-unique` : faire de la Dernière page un second Temps fort, par un aplat plein cadre ; le Bandeau et sa conclusion n'en sont pas un. Le Motif y est permis (`motif-hors-place`), sous un bloc opaque.
- **À éviter** · Reflex · relecture : dépasser trois étapes.
