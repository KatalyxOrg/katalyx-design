---
nom: Étiquette
identifiant: [k-etiquette]
statut: Prête
resume: Un libellé court dans un cadre de trait, pour qualifier un contenu (un exemple, une catégorie) sans lui donner d'état.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Statut, Encadré, Barres]
---

# Étiquette

## Usage

Qualifier un contenu d'un mot, sans le mettre en avant : signaler qu'un cas, une valeur ou une capture est illustratif (« Exemple »), ou ranger une carte dans une catégorie (« Formation », « Développement »). L'Étiquette est entrée au deuxième Support (#109) : katalyx.fr marque ses rapports de démonstration, et les documents de `katalyx-doc` leurs cas illustratifs.

- Un état (fait, en cours, bloqué) est un [Statut](statut.md), avec son carré de couleur ; l'Étiquette n'a ni couleur ni état.
- Une remarque d'une phrase est un [Encadré](encadre.md).
- Une Étiquette par contenu ; deux catégories au plus sur une carte.

## Anatomie

- `k-etiquette` : un `<span>` en ligne, sans retour à la ligne, dans un cadre de trait (`trait`, `epaisseur-trait`) sans rayon, marge intérieure `espace-1` et `espace-2`.
- Son libellé : un ou deux mots, au corps de la légende du rendu, en grasse, `texte-secondaire`.

## Variantes

Aucune. Sur une surface en aplat ([Aplat](aplat.md), [Couverture](couverture.md), [Pied de page](pied-de-page.md), option recommandée d'une [Comparaison](comparaison.md)), le cadre et le libellé passent en `sur-aplat-secondaire`.

<!-- exemple etiquette:simple -->

## Comportement

Aucune interactivité. Une Étiquette n'est jamais un lien ni un filtre : un filtre est une primitive de son Support.

## Impression

- L'Étiquette ne se coupe pas (`white-space: nowrap`) et s'imprime telle quelle.

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- Rien ne change : l'Étiquette reste en ligne et passe à la ligne avec le texte qui la porte, jamais coupée.

## Rédaction

- **Règle** · Reflex · relecture : un libellé d'un ou deux mots, sans point, avec une majuscule initiale (« Exemple », jamais « EXEMPLE »).
- **Règle** · Floor · relecture `rien-d-invente` : un contenu illustratif (un cas, un chiffre, une capture qui n'est pas réel) porte l'Étiquette « Exemple », au plus près de lui.

## Accessibilité

- Le libellé est du texte, lu à sa place dans la phrase ou le titre qui le porte.
- `texte-secondaire` sur `fond` et sur `fond-discret` tient 4,5:1 (paires déclarées) ; le cadre est décoratif.

## À faire / À éviter

- **À faire** · Floor · relecture `rien-d-invente` : marquer « Exemple » tout contenu illustratif.
- **À éviter** · Floor · lint `orange-en-statut` : cadrer ou écrire l'Étiquette en orange, ou lui donner une couleur d'état.
- **À faire** · Reflex · relecture : garder l'Étiquette neutre, et laisser l'état au [Statut](statut.md).
- **À éviter** · Floor · relecture `capitales-espacees` : écrire le libellé en capitales espacées.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir le cadre en pastille.

## Jetons consommés

`trait`, `texte-secondaire`, `sur-aplat-secondaire`, `epaisseur-trait`, `graisse-grasse`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-*`), `taille-legende-web` (sur le web), `espace-1`, `espace-2`.

## Balisage

L'Étiquette suit, dans la même ligne, le titre ou le texte qu'elle qualifie.

```html
<p class="k-encadre__titre">Une tâche traitée en séance <span class="k-etiquette">Exemple</span></p>
```
