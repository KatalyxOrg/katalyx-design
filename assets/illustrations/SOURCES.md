# Sources des illustrations

Les illustrations des présentations ([ADR 0019](../../docs/adr/0019-les-diapositives-portent-des-images.md), Fondation [Illustrations](../../docs/design-system/editorial/fondations/illustrations.md)) : une bibliothèque fermée, dessinée pour Katalyx dans la grammaire de Lucide. Chaque fichier est un SVG écrit en code, forme par forme, sans image générée. Une illustration s'ajoute par PR, quand un Support en a besoin.

`pnpm design:tokens` contrôle le contrat de format de chaque fichier (`chaine/illustrations.ts`), puis les copie tels quels dans `packages/design/illustrations/`, où `katalyx-doc` les lit pour les injecter en ligne (`data-k-illustration="<nom>"`). Le test `chaine/illustrations.test.ts` garde ce contrat pour chaque fichier du dossier :

- la racine est exactement `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">`, sans `width`, `height`, `style`, `id` ni `<defs>` ;
- les formes n'ont pas d'attribut de couleur, ni de `style` ni d'`id` ; deux classes seulement : `accent` (un seul élément par illustration, rempli d'orange, sans trait) et `plein` (rempli en `currentColor`) ;
- pas de `<text>`, de dégradé, de filtre ni d'image ;
- le nom du fichier est en kebab-case : c'est le nom donné à `data-k-illustration`.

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
