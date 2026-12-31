# L'inventaire Éditorial compte chaque Forme comme un Support, et son seul code partagé est celui de `katalyx-doc`

Trois feuilles de style Éditoriales cohabitent sans lien : celle du skill `katalyx-doc` (14 Formes), celle des mémos d'analyse, écrite à part et hors du skill, et celle des formations (Archivo, Inter, `#E8553A`). Le bloc en aplat noir, le repère à carré orange, les chiffres clés et la frise se retrouvent partout, la frise en huit variantes au moins. À l'inverse, le carré noir numéroté et le X géant de couverture n'existent que dans le prototype « Aplats ».

**L'inventaire d'Éditorial (`docs/design-system/editorial/inventaire.md`) a la même forme que celui de Produit** (ADR 0013) : P1, P2, P3. Deux colonnes changent. **Rendus** remplace Plateformes (`écran`, `A4`, `diapo`). **Orange** prend les valeurs d'Éditorial : `chiffre` (le chiffre décisif, le billet), `repère` (le carré orange des puces et des surtitres) ou `—`. L'inventaire nomme aussi les Formes, chacune avec son document d'exemple rendu en CI (ADR 0010).

**Chaque Forme est un Support Éditorial.** Un élément présent dans le mémo et dans la proposition remplit donc la règle du deuxième Support (ADR 0003). katalyx.fr est un Support de plus ; ce qui n'appartient qu'à lui reste dans son dépôt. Une entrée est P1 si elle existe déjà dans deux Supports, ou si la preuve du Pilote `katalyx-doc` (un mémo réel reproduit en « Aplats », ADR 0007) ne peut pas se faire sans elle. L'ordre des P1 est celui de la migration des Formes du Pilote : le mémo d'abord, puis la proposition.

**Le seul code partagé est celui de la plateforme `doc`** : le balisage et les classes `k-…` (notation BEM) de chaque Composant, livrés par le paquet avec la commande `katalyx-doc`. Le site, seul Support de sa plateforme, code ses Composants à partir des Fiches et des jetons ; la Fiche reste commune. `editorial.css` garde son périmètre (variables et polices, ADR 0009).

Décidé au ticket [Inventaire des Composants et Modèles Éditorial](https://github.com/KatalyxOrg/katalyx-design/issues/17), où se trouve la liste complète.

## Ce qui en découle

- **Le mémo d'analyse devient une Forme de `katalyx-doc`** et abandonne sa feuille à part (et son thème sombre, ADR 0002). Le diaporama des formations devient la Forme présentation.
- **Un seul Encadré**, sur fond de neutre, sans filet gauche ni pastel ; une variante « attention » porte un carré et un libellé dans la couleur d'état. Les cinq callouts colorés des mémos disparaissent.
- **Une seule Frise**, proportionnelle aux durées, en deux échelles : minutée (séance) et par phases (semaines, mois, Gantt). L'étape en cours est marquée en aplat, jamais en orange.
- **Le Statut d'Éditorial est celui de Produit** : un carré et un libellé, jamais orange.
- **L'interactivité est permise à l'écran si l'impression se dégrade** (Floor) : détails dépliés, boutons retirés, case vide. Le JavaScript est livré par le paquet, inclus dans le fichier, sans réseau. Frise en direct, Liste de contrôle mémorisée et Bloc à copier sont des variantes, pas des Composants à part.
- **Le pied des documents est sobre** : logo et mention, en aplat. Le halo, le grain et le grand « Katalyx. » restent au footer du site ; le Temps fort d'un document est le X géant de sa couverture, ou sa dernière diapositive.
- **La diapositive en aplat orange (« partage coupé ») est écartée** : un aplat orange fait de l'orange un fond, et non un signal.

## Pistes écartées

- **Compter le deuxième Support par chaîne** (`katalyx-doc` d'un côté, le site de l'autre) : presque rien ne serait Composant avant la migration du site, après la v1, alors que les Formes partagent déjà leurs éléments.
- **Des Composants React Éditoriaux dans le paquet** : le site serait seul à les consommer, ce que la règle du deuxième Support d'une plateforme exclut.
- **Les classes de composants dans `editorial.css`** : l'ADR 0009 en a fait une feuille de variables et de polices, autonome ; la mise en page appartient à `katalyx-doc`.
- **Garder les callouts colorés et les variantes de frise** : c'est le kit générique que la direction « Aplats » remplace.

## Conséquences

- Les Formes, le site et les formations perdent leurs anciennes classes (`.hero`, `.kpis`, `.bloc`, `.callout`, `.agenda`…) à la migration.
- **Un Composant Éditorial se vérifie par les documents d'exemple** des Formes qui l'emploient, rendus et vérifiés par la CI (ADR 0010 et 0015) : il n'a pas de Planche. Chaque Composant et chaque Modèle P1 figure donc dans le document d'exemple d'au moins une Forme P1, et l'exemple d'une Forme à l'interactivité montre aussi son rendu A4 dégradé.
- Les puces rondes, le filet gauche pastel et l'aplat orange de diapositive deviennent des règles d'`editorial/regles.md`, écrites avec les Fiches ; le halo est déjà Floor (ADR 0015).

## Amendement : les emplois de l'orange

Dans un document (`écran`, `A4`, `diapo`), une liste fermée remplace « le chiffre décisif et le repère » :

- **en grande surface**, à trois endroits : le disque de l'intercalaire, celui de la phrase-clé et celui du chiffre décisif ;
- **en petit** : les numéros, la bande diagonale, l'étiquette, les repères, le Billet et la barre décisive.

L'orange n'est toujours ni un fond de page, ni un bandeau, ni un aplat, ni un Encadré, et ne marque toujours ni statut, ni étape en cours. La diapositive en aplat orange reste donc écartée. L'Encadré passe du fond discret à Pierre, et sa variante « attention » à l'Aplat. Une dernière page peut porter le X.

Décidé à la spec [La direction D](https://github.com/KatalyxOrg/katalyx-design/issues/140) ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)).
