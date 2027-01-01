# Personnalité et Signatures du Socle

Katalyx n'a aujourd'hui qu'un point commun visible, l'orange, et quatre identités qui ne se reconnaissent pas entre elles. Le Socle fixe donc **une seule personnalité pour les deux Déclinaisons**, avec trois adjectifs : **concret, net, proche**. Il fixe aussi cinq **Signatures** (la liste a changé depuis, voir les amendements des ADR 0019 et 0021) : le logo et ses règles, l'orange comme signal, le noir en aplats entiers, une seule famille de polices pour tous les Supports (voir l'amendement plus bas), et la liste des tics interdits.

L'ensemble des Signatures doit faire reconnaître Katalyx **sans l'orange**, y compris sur un document imprimé en noir et blanc. Changer une Signature demande un nouvel ADR, ou un amendement de celui-ci. Une Déclinaison n'a pas de Signature propre. Les valeurs (quelle police, quelle nuance d'orange) ne sont pas fixées ici.

Deux interdits découlent de la personnalité. Ils surprendront chez une entreprise qui vend de l'IA :

- **Aucune imagerie de l'IA** : ni cerveaux, ni robots, ni étincelles, ni néons, ni dégradés violet-cyan. L'IA se montre par ses résultats.
- **Rien d'inventé** dans un Support publié ou remis à un client, y compris les photos de personnes générées par IA.

Décidé au ticket [Personnalité et principes de Katalyx](https://github.com/KatalyxOrg/katalyx-design/issues/6).

## Pistes écartées

- **« premium, affirmé, cinématographique »** : c'est la variante Signal du site, écartée parce qu'elle fait « généré ».
- **« innovant, futuriste, disruptif »** : le registre IA à néons.
- **« ludique »**.
- **Une personnalité par Déclinaison** : on reconduirait l'éclatement actuel.
- **Les images générées tolérées en production comme illustration** : incompatible avec « concret ».

## Conséquences

- Le brief de refonte de katalyx.fr autorise des photos générées comme provisoires jusqu'à la Bascule. Avec cette décision, elles doivent être remplacées avant toute publication.
- Les néons de katamdiag sortent.
- Le halo et le grain du footer du site restent possibles, comme **Temps fort** de la Déclinaison Éditorial. C'est une exception nommée au tic des halos, et non une Signature.
- Le noir en aplats sera vérifié côté Produit, en thème sombre, par la direction visuelle Produit. Le remettre en cause demanderait un amendement.

## Amendement : ce que veut dire « une seule famille de polices »

La Signature désigne **un seul couple typographique**, le même pour tous les Supports, Produit compris : une police de titre et une police de texte, plus une mono réservée au code et aux chiffres. Produit peut se contenter de la police de texte. Il ne s'agit donc pas d'une famille de fontes unique, et la Signature reste cohérente avec le principe « deux familles au plus ». Les polices retenues sont fixées par l'[ADR 0002](0002-sources-de-verite-de-l-identite.md).

Décidé au ticket [Sources de vérité de l'identité](https://github.com/KatalyxOrg/katalyx-design/issues/7).

## Précision : l'aplat noir en thème sombre

En thème sombre, côté Produit, l'**aplat** prend l'encre la plus profonde de la rampe (`#161110`). Il est donc plus sombre que le fond, et non clair (aplat inversé) ou gris (aplat relevé). Son contraste avec le fond sombre n'est que de 1,15:1 : en sombre, la Signature se lit surtout par la structure (une barre latérale pleine, des blocs entiers, aucun filet) et moins par la couleur. On l'accepte. La Signature reste inchangée, et cette précision dit seulement ce qu'elle devient en sombre.

Décidé au ticket [Direction visuelle Produit](https://github.com/KatalyxOrg/katalyx-design/issues/10), après comparaison des trois réponses sur prototype.

## Précision : les polices dans les e-mails

Les e-mails utilisent la pile de polices du système. Gmail et Outlook ignorent les polices web. C'est une exception nommée à la Signature « un seul couple typographique », qui ne vaut que pour les e-mails. Le logo, l'orange du bouton et la sobriété du gabarit y portent la reconnaissance.

Décidé au ticket [Questions transverses du Socle : icônes, Rédaction, e-mails, accessibilité](https://github.com/KatalyxOrg/katalyx-design/issues/22) (ADR 0012).

## Amendement : une sixième Signature, le motif du symbole

Le motif du symbole devient la sixième Signature : les diagonales du X, à la pente du symbole, avec au plus un disque orange, reprises de la charte. Comme le logo, il appartient au Socle et non à une Déclinaison. La Fiche du Motif fixe où il paraît : aujourd'hui, seulement dans les présentations, sur l'ouverture, l'intercalaire, la phrase-clé et la dernière page. Ses valeurs (épaisseurs, opacités, taille du disque) ne sont pas fixées ici.

Décidé à la spec [Des diapositives qui portent des images](https://github.com/KatalyxOrg/katalyx-design/issues/124) (ADR 0019).

## Amendement : cinq Signatures, et un test de lisibilité

- **La liste des tics interdits n'est plus une Signature.** Une liste d'interdits ne fait reconnaître personne. Elle reste un ensemble de règles, chacune à son niveau. Les Signatures sont donc cinq : le logo et ses règles, l'orange, le noir en aplats, le couple typographique et le X du symbole.
- **« Faire reconnaître Katalyx sans l'orange » devient un test de lisibilité** : un document en noir et blanc reste lisible. L'orange compte à nouveau dans la reconnaissance.
- **Le X se pose en pleines formes**, à l'encre et à l'orange, et non plus en diagonales légères. Il paraît aussi sur la couverture d'un document A4.
- **Le Temps fort n'est plus unique dans une présentation** : le X peut revenir à chaque partie. Un document A4 et une page web en gardent un au plus, Produit aucun.

Décidé à la spec [La direction D](https://github.com/KatalyxOrg/katalyx-design/issues/140) ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)).

## Amendement : le footer du site perd son halo

Le halo et le grain du footer de katalyx.fr ne sont plus une exception au tic des halos : le X prend leur place. Une page web a deux Temps forts, son Ouverture et son footer.

Décidé à la spec [La direction D sur le web](https://github.com/KatalyxOrg/katalyx-design/issues/149) ([ADR 0023](0023-la-direction-d-sur-le-web.md)).
