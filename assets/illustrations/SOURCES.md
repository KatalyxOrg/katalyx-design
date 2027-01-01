# Sources des illustrations

La bibliothèque fermée d'illustrations ([ADR 0022](../../docs/adr/0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)), dessinée pour Katalyx dans la direction « Découpe ». Chaque fichier est un SVG écrit en code, forme par forme, sans image générée. La Fondation [Illustrations](../../docs/design-system/socle/fondations/illustrations.md) en fixe la grammaire, le contrat de format et la liste, avec ce que dit chaque dessin.

`pnpm design:tokens` contrôle le contrat de chaque fichier (`chaine/illustrations.ts`), puis en tire deux images dans `packages/design/illustrations/` : `<nom>.svg` sur un Disque de papier, `<nom>-pierre.svg` sur un Disque de Pierre. Ces images ne se modifient jamais à la main.

Ajouter un dessin : écrire sa source ici, l'ajouter à la liste fermée de la Fondation, à celle de la skill `katalyx-doc` et au test `chaine/illustrations.test.ts`, puis le juger sur les deux Disques, en grand, à 270 px et à 160 px. Les dessins du 1er janvier 2027 remplacent ceux de la première série, en traits de 4 px (#126).
