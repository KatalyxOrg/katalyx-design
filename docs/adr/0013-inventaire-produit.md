# L'inventaire Produit part des primitives communes, sépare le Statut de l'Étiquette et ne livre aucun Modèle en code

Le starter, kstart, parkour et katapulse partagent une lignée de primitives `ui/`. Les copies de kstart et de parkour sont celles du starter, octet pour octet ; seul katapulse a divergé, et kstart a les copies les plus avancées (onglets au clavier, jetons `*-text`). Elles ont les mêmes défauts : texte blanc sur l'orange (3,7:1), erreurs de champ non reliées, `id` tiré du libellé, tri de la Table inaccessible au clavier, menu sans flèches, focus jamais rendu à la fermeture d'une Fenêtre, et l'orange employé comme couleur de statut.

**L'inventaire de Produit (`docs/design-system/produit/inventaire.md`) reprend la forme de celui de Kather** : P1 (la Fiche passe Spécifiée avec la spec), P2 (listée sans Fiche), P3 (candidate). Les colonnes sont Couche, Nom, Identifiant, Plateformes, Priorité, Orange (`action`, `sélection`, `focus` ou `—`) et Remplace. Une entrée est P1 si elle existe déjà dans au moins deux Supports, ou si la migration d'un écran de parkour ne peut pas démarrer sans elle. L'ordre des P1 est celui des Fiches et de la migration de parkour.

Décidé au ticket [Inventaire des Composants et Modèles Produit](https://github.com/KatalyxOrg/katalyx-design/issues/20), où se trouve la liste complète.

## Ce qui en découle

- **La règle du deuxième Support s'applique strictement** (ADR 0003 et 0008). Ce qui ne sert qu'à parkour reste dans parkour : barre d'appel, qualification, multi-dial, kanban, chaîne d'e-mails ; la frise, le lecteur audio et la barre d'actions groupées sont seulement candidats (P3). Le starter, deuxième Pilote, ne compte pas comme deuxième Support s'il n'a pas l'écran. Seule exception : le Choix du thème (ADR 0011).
- **Un Modèle n'a jamais de code dans le paquet.** C'est une Fiche avec un exemple, assemblée dans le Support avec les Composants de `@katalyx/design/react`. Sa Fiche naît au deuxième Support de Produit, comme celle d'un Composant. Les trois Modèles P1 sont l'Enveloppe, la Liste et sa fiche, et l'Écran d'accès. La fiche toujours ouverte pour le travail à la chaîne est une variante décrite dans la Fiche de la Liste et sa fiche, codée dans parkour.
- **Le Statut et l'Étiquette remplacent le Badge.** Le Statut est un carré de couleur suivi d'un libellé coloré, sans fond, sur des tons fermés, jamais orange : un test Floor le vérifie. L'Étiquette est une marque neutre. Le paquet n'exporte aucun `Badge`. Le carré vient de la variante « Pupitre » du prototype, la variante « Registre » ayant dessiné une pilule : c'est un emprunt, comme la fiche toujours ouverte (précision de l'ADR 0005).
- **Un seul Panneau, modal ou non.** `Panel` remplace `Sheet` : en `modal`, un `<dialog>` avec `showModal()` ; sinon, un `<aside>` étiqueté sans voile, pour la fiche toujours ouverte et la prise de rendez-vous. Il partage avec la Fenêtre les corrections du focus.
- **La Carte devient un conteneur seul** (bord, rayon de 4 px, `padding`), sans `CardHeader`, `CardTitle` ni `CardFooter` : le titre est un vrai titre choisi par l'appelant. La carte KPI recodée dans trois Supports devient le Chiffre clé (P2), sans icône sur pastille orange clair.
- **`FilterBar` se partage** entre les Compteurs de statut (compteur et filtre à la fois) et le Choix segmenté, base du Choix du thème. `InfoBlock` devient la Liste de définitions, `StatusMessage` l'Avis, `DropdownMenu` le Menu sur Base UI.
- **Toutes les primitives reprises** passent au rayon de 4 px, au `focus-visible` et à `useId`. Le Bouton perd `outline`, `link` et `lg` : un lien n'est pas un bouton (Lien, P2), et la direction « Registre » est dense.

## Pistes écartées

- **Garder le Badge pour tout** : il mêle le statut, qui porte une règle Floor, et l'étiquette neutre ; c'est lui qui a laissé l'orange devenir une couleur de statut.
- **Garder la Carte complète** : son en-tête bordé et son `h3` imposé produisent la grille de cartes que la direction « Registre » remplace par l'Aplat et la Table.
- **Une Feuille modale et un panneau non modal distincts** : deux Composants pour un même panneau, et « Feuille » se confond avec la Fiche.
- **Livrer les Modèles en code** (une page de liste prête à l'emploi) : chaque Support a ses données et ses actions ; le paquet deviendrait un framework de pages.
- **Faire entrer les besoins de parkour par son statut de Pilote** : une promotion impose une montée de version à tous les Supports (ADR 0003), pour un code qu'un seul utilise.

## Conséquences

- Les Supports perdent `Badge`, `Sheet`, `FilterBar`, `InfoBlock`, `StatusMessage` et `DropdownMenu` à la migration, et leurs statuts orange.
- Le starter et kstart passent de la barre d'en-tête à la Barre latérale de l'Enveloppe.
- Le tic « icône sur pastille orange clair » est porté au ticket [Garde-fous dans les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/15).
