# La direction D sur le web : les mêmes formes, un dosage à lui

Les documents et les présentations ont pris la direction D en 3.0.0 ([ADR 0021](0021-la-direction-d-contraste-des-documents.md)). katalyx.fr gardait l'ancien rendu, et un prospect qui passait d'une proposition au site ne voyait plus la même identité. Le site ne pouvait pas combler l'écart seul : les rôles de Pierre et l'ombre ne sortaient que dans la feuille des documents, le X n'existait que dans `katalyx-doc`, et quatre règles interdisaient encore ces moyens sur le `web`.

**Le rendu `web` prend la direction D, avec un dosage à lui.** Le papier reste le fond d'une page web. Les formes fortes sont peu nombreuses, et à des places nommées. Un document se feuillette page par page, et chaque page peut montrer ; une page web défile d'un trait, et les mêmes formes répétées y fatiguent.

Un prototype des pages d'accueil, d'offre et de lecture de katalyx.fr, sur ordinateur et sur téléphone, a tranché entre cinq variantes. Le prototype et ses captures restent dans le dépôt du site, sur une branche jetable : ils contiennent des photos et des avis de clients.

Décidé à la spec [La direction D sur le web](https://github.com/KatalyxOrg/katalyx-design/issues/149). Elle paraît en **3.2.0** : rien n'est renommé ni retiré ([ADR 0006](0006-distribution-publique-et-version-unique.md)).

## Le dosage

| Élément | Permis | Interdit |
|---|---|---|
| **X en pleines formes** | l'Ouverture de page, derrière la photo ou le bloc de droite ; le footer, derrière sa photo | toute autre section ; sous un texte sans bloc opaque |
| **Pierre en fond entier** | sous des Feuilles superposées, une section par page | l'Ouverture de page, deux sections de suite |
| **Pierre clair** | un bloc discret, une section secondaire | le fond général de la page |
| **Orange en grand** | un seul par page : le Billet, sinon le chiffre décisif en Disque | fond de section, Bandeau, Aplat |
| **Orange en petit** | numéros et étapes en Disque, bande diagonale, repères, barre décisive | statut, étape en cours, état |
| **Ombre** | un bloc qui en recouvre un autre | bloc posé seul sur le fond, texte, forme décorative |
| **Bandeau** | le titre d'une section principale, jamais deux sections de suite | chaque titre de la page |
| **Rond** | le Disque | tout coin arrondi |
| **Illustration** | une par page, à côté de la section qu'elle explique | un décor, une rangée |

- **L'orange reste sous 5 %** de la surface d'une page web. Le prototype retenu en couvre de 0,9 à 1,9 %.
- **Deux Temps forts par page web** : l'Ouverture et le footer, les deux places du X.
- **Le halo et le grain du footer disparaissent** au profit du X. `degrade-ou-halo` perd sa seule exception : un site qui monte de version retire son halo dans la même PR.
- **Une photo générée ou de banque d'images n'entre jamais dans un Disque.** `photo-hors-katalyx` ne change pas.
- **Le X passe toujours sous un bloc opaque.** Sur le prototype, il est passé deux fois sous des liens ou sous une ligne de texte : la règle est rappelée dans chaque Fiche concernée.

## Ce que le paquet livre

- **Les rôles** `fond-pierre`, `fond-pierre-clair`, `sur-pierre-secondaire` et `ombre-recouvrement` sortent aussi dans la feuille web et dans le pont, aux valeurs des documents. Le fond discret garde la sienne.
- **La pente du X devient un rôle**, `pente`, commun aux documents et au web : 32,2°, un retrait de 0,63 fois la hauteur. Toutes les diagonales d'une page web la prennent, le Panneau compris, qui est plus raide sur une diapositive. Un Panneau web a donc sa propre hauteur, et non celle du contenu à côté de lui : à cette pente, une diagonale aussi haute qu'une longue FAQ traverserait la page.
- **Le X en deux images**, `motif/x-sur-clair.svg` et `motif/x-sur-encre.svg`. La chaîne en lit les tracés dans le symbole du logo, et les couleurs dans les rôles.
- **Ni Composant React, ni feuille `k-`** pour le web : l'[ADR 0017](0017-editorial-sur-le-web.md) tient. Les exemples web du Site de documentation sont écrits en classes du pont, comme un site les écrirait.

## Pistes écartées

- **« Mesurée », sans X** : elle gardait l'air d'avant la direction D.
- **« Franche » telle quelle** : trop de gris en fond, un Bandeau sur chaque titre, deux grands orange sur une page d'offre. La variante retenue en part, avec moins de tout.
- **« Affiche »** : elle fatiguait sur une page longue, et ses disques orange concurrençaient le prix et les boutons.
- **Reprendre le tableau des documents** : il nomme des pages qui montrent et des pages qui se lisent, et une page web est les deux à la fois.
- **Foncer le fond discret** : les classes actuelles du pont auraient changé de valeur sans prévenir. Un site passe à Pierre clair de lui-même.
- **L'Encadré « attention » sur Pierre clair** : la couleur d'attention n'y tient que 4,44:1. Il reste sur le fond discret.

## Conséquences

- Les ADR 0001, 0017, 0018 et 0021 sont amendés, chacun en fin de fichier. Les ADR 0004 et 0016 citent encore le halo du footer comme son Temps fort : c'est maintenant le X.
- Les documents, les présentations, Produit et les e-mails ne changent pas de rendu.
- La migration de katalyx.fr a sa propre spec, dans le dépôt du site.
