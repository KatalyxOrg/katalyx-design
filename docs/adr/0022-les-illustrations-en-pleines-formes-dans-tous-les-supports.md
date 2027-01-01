# Les illustrations en pleines formes, dans tous les Supports

Les 13 illustrations de la bibliothèque étaient des traits fins de 4 px, dans la grammaire de Lucide ([ADR 0019](0019-les-diapositives-portent-des-images.md)). Dessinées avant la direction D, elles paraissaient maigres devant le X en pleines formes et n'occupaient que les trois cinquièmes de leur Disque. Leurs règles étaient aussi trop étroites : réservées aux présentations et à la couverture d'un A4, elles manquaient au guide public « Développer avec l'IA », qui a reçu un dessin fait à la main, hors bibliothèque.

**La bibliothèque prend la direction « Découpe »**, choisie sur prototype parmi quatre : de grandes masses aux angles vifs, souvent coupées à la pente du X, qui remplissent le Disque et que le Disque coupe. Elles parlent la même langue que le X : mêmes masses, même encre, même orange. Les 13 dessins sont remplacés d'un coup, sous les mêmes noms, et un quatorzième entre, `demande-verifiee`.

![Les quatre directions du prototype et la bibliothèque d'avant, sur les mêmes sujets](../research/illustrations/directions.png)

![La bibliothèque, sur ses deux Disques](../research/illustrations/bibliotheque.png)

La [planche de validation](../research/illustrations/planche-de-validation.png) montre chaque dessin en grand, à 270 px et à 160 px, sur les deux Disques.

- **Quatre couleurs**, l'encre, le papier, le Pierre et l'orange, et plus de quota d'orange. L'accent unique, un disque ou un carré, disparaît.
- **Une main est permise** quand l'idée est un geste de la personne : une seule, sans visage ni corps, jamais un poing levé. L'ADR 0019 écartait les scènes à personnages ; c'est la seule exception.
- **Une page abstraite est permise** pour dire « un résultat ». L'interdit tient pour tout ce qui imite un vrai outil, et une illustration ne remplace toujours pas une capture.
- **Toujours un Disque, en deux versions**, papier et Pierre, et aucune version inversée. Le dessin le remplit.
- **Tous les Supports y ont droit, chacun à des places nommées.** La liste fermée des places remplace la liste des Supports interdits : ce qui menaçait la bibliothèque n'était pas le Support, mais le décor.
- **Le paquet livre des images finies.** Chaque source nomme des rôles, jamais des couleurs, et l'usine en tire deux SVG, Disque et couleurs compris. Un site les pose sans feuille de style. Les fichiers ne suivent plus `currentColor`.

Les règles, le contrat de format et la liste sont dans la Fondation [Illustrations](../design-system/socle/fondations/illustrations.md), qui passe au Socle puisqu'elle vaut pour les deux Déclinaisons.

Décidé à la spec [Des illustrations en pleines formes, dans tous les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/147). Le prototype est conservé sur la branche `proto/illustrations`.

## Pistes écartées

- **« Signe »**, des formes de grille presque abstraites : net, mais froid, et `branches` ne s'y comprenait pas sans son titre.
- **« Volume »**, des blocs isométriques : les détails se perdaient en petit, et le volume ne parle pas la langue du X, qui est plat.
- **« Mains »** pour toute la bibliothèque : la plus mémorable, mais le poing fermé évoquait l'affiche militante, et treize mains se seraient répétées. On n'en garde que l'exception ci-dessus.
- **Garder les deux styles pendant une transition** : ils se seraient vus côte à côte dans un même diaporama.
- **Inverser les couleurs sur l'encre** : inutile dès que le dessin a toujours son Disque.
- **Une version 4.0.0** : les noms et le balisage ne changent pas, et la bibliothèque est la suite logique de la direction D. La **3.1.0** signale dans ses notes que les SVG portent désormais leurs couleurs.

## Conséquences

- Les ADR 0019 et 0021 sont amendés, chacun en fin de fichier.
- Dans un A4, `katalyx-doc` accepte une illustration sur la couverture et à l'ouverture d'une Section, et la refuse ailleurs.
- Le Composant de Produit et les PNG des e-mails naîtront au premier besoin, à des places déjà fixées.
- katalyx.fr ne change pas d'aspect : il peut poser les images, sans recevoir les rôles du Pierre.
- Les documents livrés gardent la version qu'ils épinglent.
