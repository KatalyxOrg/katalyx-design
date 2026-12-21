# Les illustrations des présentations

La bibliothèque fermée d'illustrations des présentations (ADR 0019, #126). Elles ne servent qu'en présentation, une par diapositive au plus, pour dire une idée de son texte.

Leur grammaire : un viewBox carré de 200, les formes de Lucide (rectangles, cercles, arcs, lignes droites, bulles, documents, flèches simples) assemblées en une petite scène d'objets, sans personnage, sans visage, sans interface dessinée. Le trait passe par `currentColor` (4 px à la taille d'affichage, `vector-effect: non-scaling-stroke`), extrémités et jointures arrondies. Les formes ne portent aucune couleur : la classe `accent` marque l'unique disque ou carré orange, posé sur le point qui porte l'idée, et la classe `plein` les petits points pleins. Le dessin remplit son carré, à environ 12 unités des bords, et se lit de 190 à 320 px.

Première série : le diaporama de la séance 1 « Développer avec l'IA, avancé » et les aplats de la présentation commerciale.

| Nom | Idée | Ce que montre le dessin | Accent |
|---|---|---|---|
| `conversation-saturee` | Une conversation trop longue : l'agent perd le fil | Un contexte plein à ras bord de messages, et la première consigne qui déborde | La consigne qui déborde |
| `besoin-flou` | Un besoin jamais écrit, précisé à coups de corrections | Un chemin qui tourne autour du but et se reprend à chaque angle avant de l'atteindre | Le but, au centre |
| `sans-filet` | Ni versions ni tests : la casse se voit trop tard | Un fil entre deux mâts, aucun filet dessous, et un bloc qui tombe dans le vide | Le bloc qui tombe |
| `branches` | Une branche part de la version principale et y revient | Une ligne principale, une branche en arche qui s'en détache et la rejoint | Le commit de fusion |
| `trois-conversations` | Trois conversations séparées, chacune son rôle | Trois bulles distinctes : cadrer, livrer, corriger | Ce que la première cadre |
| `tests` | Les tests comme boussole | Une liste de vérifications : deux cochées, la suivante à cocher | La case qui reste à cocher |
| `glossaire` | Un vocabulaire partagé, écrit dans le projet | Un livre ouvert de termes et de définitions, un terme repéré | Le terme repéré |
| `chef-de-produit` | Vous décidez, l'agent exécute | Un drapeau planté au bout d'un chemin parcouru pas à pas | Le pied du drapeau, le but fixé |
| `tranche-verticale` | Chaque ticket livre un morceau utilisable de bout en bout | Un bloc de trois couches, et une tranche qui les traverse toutes, sortie du bloc | Le morceau livré |
| `industrie-et-code` | Des industriels et des développeurs | Une usine dont la façade porte le chevron du code | La fumée de la cheminée |
| `taches-automatisees` | L'IA prend ce qui ne demande pas un humain | Un tapis qui emporte une relance, un compte rendu et une recherche | Le rouleau moteur du tapis |
| `autonomie` | Ensuite, vous poursuivez seuls | Trois marches gravies, puis une flèche qui part plus loin | Le bloc arrivé en haut |
| `engagements` | Trois engagements, à chaque projet | Un document de trois points, scellé | Le sceau |
