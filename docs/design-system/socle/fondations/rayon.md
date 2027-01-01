---
nom: Rayon
statut: Prête
resume: L'échelle des rayons du Socle, où chaque Déclinaison choisit le sien.
---

# Rayon

## Rôle

Le Rayon fixe l'échelle des arrondis de Katalyx. C'est un **trait de Déclinaison**, choisi dans une échelle du Socle (ADR 0002) : Éditorial prend **0**, parce qu'un aplat arrondi se lit comme une carte (ADR 0004) ; Produit prend **4 px**, pour ses contrôles, ses champs et ses conteneurs (ADR 0005). Les aplats eux-mêmes, la barre latérale et les bandeaux de Produit compris, n'ont jamais de rayon.

- Elle ne fixe pas : l'épaisseur des traits ([Élévation](elevation.md)), ni la forme des icônes, prises telles quelles dans Lucide ([Icônes](icones.md)).

Les deux valeurs sont fixées par les ADR 0004 et 0005 ; l'échelle n'a rien à arbitrer.

## Règles

- **Règle** · Reflex · lint `rayon-en-dur` : un rayon prend le rôle `rayon` de la Déclinaison, jamais une valeur littérale ni une classe de rayon hors du pont.
- **Règle** · Floor · test, relecture `rayon-editorial` : dans Éditorial, aucun rayon, ni sur un aplat, ni sur un tableau, ni sur un encadré, ni sur un bouton du site ; le Disque est une forme ronde entière, la seule (ADR 0021) ; sur le web, il prend `rounded-full` (ADR 0023).
- **Règle** · Reflex · relecture : dans Produit, le rayon va aux contrôles, aux champs et aux conteneurs (Carte, table, Fenêtre) ; jamais à un aplat.
- **Règle** · Reflex · relecture : le Statut est un carré, sans rayon, dans les deux Déclinaisons ; ni pastille ronde ni pilule.
- **Règle** · Reflex · relecture : dans Produit, une forme réellement ronde prend `rounded-full` : le Portrait, un point (indicateur de présence), le rond et le point d'un bouton radio (le Choix unique), la piste et la jauge d'une barre de progression, la pastille d'un compteur. `rayon-en-dur` la laisse passer ; le relecteur juge si la forme est vraiment ronde, et refuse un bouton, un champ ou une étiquette en pilule.

## Échelle ou valeurs

<!-- jetons:debut rayon -->
| Jeton | Valeur | Choisi par | Provenance |
|---|---|---|---|
| `dimension.rayon-aucun` | 0 px | Éditorial, les aplats de Produit, le bouton des e-mails | ED:l.65 à 145 (aucun `border-radius` dans la direction « Aplats ») ; ADR 0004, 0012 |
| `dimension.rayon-petit` | 4 px | Produit : contrôles, champs, conteneurs | PR:l.88 (`--r: 4px`, direction « Registre ») ; ADR 0005 |
<!-- jetons:fin -->

### Ce qui a été comparé et écarté

Ces valeurs ont été essayées sur les prototypes, puis écartées : elles n'entrent pas dans l'échelle, qui ne garde que ce qu'une Déclinaison choisit.

| Valeur | Où | Provenance | Pourquoi écartée |
|---|---|---|---|
| 2 px | Produit, direction « Dossier » | PR:l.230 | comparé sur le prototype (ADR 0005) |
| 6 px | Produit, direction « Pupitre » | PR:l.167 | comparé sur le prototype (ADR 0005) |
| 4 px | Éditorial, direction « Lettre » | ED:l.151 et suivantes | un aplat arrondi se lit comme une carte (ADR 0004) |
| 10 px | Éditorial, direction « Fiches » ; katalyx.fr aujourd'hui | ED:l.243 et suivantes | idem ; katalyx.fr passe à 0 à sa migration |
| 50 % et 999 px | pastilles et pilules | PR:l.138 ; ED:l.261 | le Statut est un carré (ADR 0005, 0013) |

## Accessibilité

Le rayon ne porte aucun sens. L'anneau de focus suit la forme du contrôle qu'il entoure (`outline` suit le `border-radius` dans les navigateurs actuels) et reste visible sur un contrôle sans rayon (WCAG 2.4.7).

## À faire / À éviter

- **À faire** · Reflex · lint `rayon-en-dur` : prendre `rounded-k` (le rôle `rayon`) dans un Support Produit.
- **À éviter** · Reflex · lint `rayon-en-dur` : écrire `rounded-lg`, `rounded-xl` ou `border-radius: 10px`.
- **À faire** · Reflex · relecture : un Portrait ou un point de présence en `rounded-full`.
- **À éviter** · Reflex · relecture : un bouton ou une étiquette en pilule avec `rounded-full`.
- **À faire** · Reflex · relecture : garder l'aplat de la barre latérale à angles vifs, même dans Produit.
- **À éviter** · Floor · test, relecture `rayon-editorial` : arrondir un encadré ou un tableau dans un document Éditorial.

## Jetons

Les primitives vivent dans `tokens/socle.tokens.json` (`dimension.rayon-aucun`, `dimension.rayon-petit`). Chaque Déclinaison les choisit par son rôle `rayon` : `--k-rayon` vaut `0` dans `editorial.css` et `4px` dans `produit.css`. Le pont Tailwind vide le namespace `radius` et n'expose que `--radius-k` (classe `rounded-k`) ; `rounded-full`, qui n'est pas un jeton, reste réservé aux formes rondes.
