# Sources des illustrations

Les illustrations des présentations ([ADR 0019](../../docs/adr/0019-les-diapositives-portent-des-images.md), Fondation [Illustration](../../docs/design-system/editorial/fondations/illustration.md)) : une bibliothèque fermée, dessinée pour Katalyx dans la grammaire de Lucide. Chaque fichier est un SVG écrit à la main, sans outil de dessin ni image générée. Une illustration s'ajoute par PR, quand un Support en a besoin.

`pnpm design:tokens` contrôle le contrat de format de chaque fichier (`chaine/illustrations.ts`), puis les copie tels quels dans `packages/design/illustrations/`, où `katalyx-doc` les lit pour les injecter en ligne (`data-k-illustration="<nom>"`). Le test `chaine/illustrations.test.ts` garde ce contrat pour chaque fichier du dossier :

- la racine est exactement `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">`, sans `width`, `height`, `style`, `id` ni `<defs>` ;
- les formes n'ont pas d'attribut de couleur, ni de `style` ni d'`id` ; deux classes seulement : `accent` (un seul élément par illustration, rempli d'orange, sans trait) et `plein` (rempli en `currentColor`) ;
- pas de `<text>`, de dégradé, de filtre ni d'image ;
- le nom du fichier est en kebab-case : c'est le nom donné à `data-k-illustration`.

| Fichier | Origine |
|---|---|
| `branches.svg` | Provisoire : reprise de l'esquisse du prototype `prototype/diapos-illustrees`, en attendant le dessin final. |
