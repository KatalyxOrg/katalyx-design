# Produit se structure en registre dense, et l'orange n'y marque jamais un statut

Trois directions de la Déclinaison Produit ont été prototypées sur l'écran le plus dense des SaaS, la liste de leads de parkour et la fiche d'un lead, en clair, en sombre et en noir et blanc : « Registre », « Pupitre » et « Dossier ». On retient **Registre**. Le Support a une barre latérale en aplat d'encre, une table pleine largeur avec des compteurs par statut, et la fiche s'ouvre en panneau latéral. C'est la plus dense, et la plus proche des SaaS actuels, donc la moins coûteuse à migrer.

Les traits de Produit qui en découlent :

- **Rayon de 4 px**, pris dans l'échelle du Socle. Les aplats eux-mêmes (barre latérale, bandeaux) n'ont pas de rayon : seuls les contrôles, les champs et les conteneurs en ont un.
- **Le statut est un carré de couleur suivi d'un libellé coloré**, et non une pastille. Le carré fait écho au carré du logo, et le libellé suffit en noir et blanc.
- **L'orange est réservé à l'action principale, à la sélection et au focus.** Il ne sert jamais de couleur de statut : dans une liste, il dépasserait vite les 5 % de surface. Un statut « à faire » prend un neutre fort.
- **Les chiffres sont en Schibsted Grotesk tabulaire**, dans les cellules de chiffres seulement : le réglage tabulaire élargit aussi la virgule, et il ne s'applique donc pas aux phrases. JetBrains Mono reste réservée aux identifiants et au code.

Décidé au ticket [Direction visuelle Produit](https://github.com/KatalyxOrg/katalyx-design/issues/10). Prototype : branche `proto/direction-produit`, supprimée depuis ; sa feuille de style est gardée dans [`docs/research/prototypes/direction-produit.html`](../research/prototypes/direction-produit.html).

## Emprunt

- **De « Pupitre »** : une fiche toujours ouverte à côté d'une liste compacte, pour les écrans où l'on traite les fiches à la chaîne (la file du cold caller).

## Pistes écartées

- **« Pupitre » comme base** : moins dense, et plus éloignée des SaaS actuels. En sombre, son aplat inversé devient un bandeau clair qui éblouit.
- **« Dossier » comme base** : même reproche sur la densité. En sombre, son aplat gris n'est plus du noir.
- **Les chiffres en JetBrains Mono** : ce serait de la mono décorative, puisque Schibsted a des chiffres tabulaires.
- **Un rayon de 2 ou de 6 px**, comparés sur le prototype.

## Conséquences

- La lisibilité de Schibsted en petite taille et ses chiffres tabulaires sont vérifiés : le choix des polices de l'ADR 0002 n'est pas rouvert.
- Les SaaS issus du starter perdent le texte blanc sur l'orange (texte `#161110`), la pastille de statut et l'orange de « Nouveau ».
