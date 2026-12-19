# PROTOTYPE jetable : le site humain du design system

**Question** : à quoi ressemblent les trois pages types du site humain (l'Accueil, une Fondation, un
Composant), avant d'industrialiser la génération de toutes les Fiches ?

Lancer : `pnpm install && pnpm prototype:site`, puis <http://localhost:4321>. Les variantes se
changent par `?variant=A|B|C`, par la barre bleue en bas ou par les flèches ← et →.

| Variante | Forme | Ce qu'elle met à l'épreuve |
|---|---|---|
| A, Référence | Material : arbre à gauche, Fiche au centre, « Sur cette page » à droite | la Fiche dans son ordre, toutes les Fiches à un clic |
| B, Aplats | magazine : Ouverture de page, l'essentiel des règles Floor dans un Aplat, rubriques en chapitres numérotés | une page qui se lit comme un document Katalyx |
| C, Atelier | outil : recherche en tête, accueil par tâche, établi manipulable à droite, règles filtrables | un site qu'on utilise en codant |

Pages à comparer : `/`, `/socle/couleur`, `/produit/bouton`. Toute autre Fiche s'ouvre aussi
(`/editorial/aplat`…), sans exemple.

Ce qui est vrai dans les trois : le texte vient des Fiches de `docs/design-system/`, lues au rendu ;
les niveaux deviennent des pastilles (Bloquant, Par défaut, Soin) ; « Tranché » est masqué ; les
exemples Produit sont les vrais Composants React, dans un iframe monté avec `tailwind.css` ; le
nuancier et les paires de contraste sont tirés des tableaux de jetons de la Fiche Couleur.

Ce qui est simulé : les balises d'exemple (Q12) sont écrites en dur dans `lib/exemples.ts` ;
seuls le Bouton et la Couleur ont des illustrations.

## Verdict

Aucune variante seule ; on assemble :

- **Habillage** : la barre claire de A, avec la recherche de C (Pagefind en vrai). Pas d'Aplat en tête
  de chaque page : un Aplat se réserve à ce qu'on doit voir d'abord.
- **Navigation d'une Fiche** : A, l'arbre de toutes les Fiches à gauche et « Sur cette page » à droite.
- **Accueil** : l'Ouverture de A, les tâches de C (qui deviennent « Bien démarrer »), les trois
  Déclinaisons avec l'index de B (Éditorial seul en Aplat), puis les Nouveautés.
- **Règles** : à leur place dans la Fiche (A), et les Floor résumées dans l'Aplat de B en haut de page,
  seul Aplat de la page. Pas de filtre par niveau.
- **Niveaux** : Floor, Reflex, Finish gardent leur nom du glossaire ; définition au survol.
- **Composant** : l'aperçu de tête devient le bac à sable de C (props et code), sans panneau collant ;
  les exemples fixes restent après leur rubrique.
- **Fondation** : nuancier, paires de contraste et vérificateur de contraste (C) ; un outil par
  Fondation.
- **Rubriques** : ouvertes, une colonne de lecture (A), avec les grands numéros de B.
