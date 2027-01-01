# Inventaire d'Éditorial

La liste des Composants, des Modèles et des Formes de la Déclinaison Éditorial, et leur priorité. Elle a la forme de l'inventaire de Produit, avec deux colonnes propres à Éditorial : **Rendus** (`écran`, `A4`, `diapo`, `web`) et **Orange** (`chiffre` : le chiffre décisif, le Billet et la barre décisive des Barres ; `repère` : le carré orange des Puces et du Surtitre, un numéro, la bande diagonale, le Disque et le X de la direction D, la touche Entrée du Clavier ; `—`). Décidé au ticket [Inventaire des Composants et Modèles Éditorial](https://github.com/KatalyxOrg/katalyx-design/issues/17), consigné dans l'[ADR 0016](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0016-inventaire-editorial.md).

- **Chaque Forme est un Support Éditorial** : un élément présent dans deux Formes remplit la règle du deuxième Support. katalyx.fr en est un de plus ; ce qui n'appartient qu'à lui reste dans son dépôt.
- **P1** : présente dans deux Supports, ou nécessaire à la preuve du Pilote `katalyx-doc` (un mémo réel reproduit en « Aplats »). L'ordre des P1 est celui de la migration des Formes du Pilote : le mémo d'abord, puis la proposition.
- **Le seul code partagé est celui de la plateforme `doc`** : le balisage et les classes `k-` en BEM de chaque Composant P1, livrés par le paquet avec la commande `katalyx-doc` (`packages/design/doc/`). Le site code ses Composants à partir des Fiches et des jetons.
- **Un Modèle n'a jamais de code dans le paquet** : sa Fiche, et l'exemple de Forme qui le montre (repéré par `data-k-modele`).
- **Une Forme n'a pas de Fiche** : elle vit dans le skill `katalyx-doc` (`skills/katalyx-doc/formes/<identifiant>/`), avec son document d'exemple, rendu et vérifié en CI.
- **Un Composant Éditorial se vérifie par les exemples** des Formes qui l'emploient, rendus par `katalyx-doc` : il n'a pas de Planche (ADR 0015). Chaque Composant et chaque Modèle P1 figure dans l'exemple d'au moins une Forme P1.

## P1

Dans l'ordre de la migration des Formes du Pilote : ce que la première page du mémo emploie, puis le corps du mémo, puis ce que la proposition ajoute.

| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|
| Composant | Couverture | `k-couverture` | écran, A4, diapo | P1 | — | `.hero`, `.a-top`, `.cover-title` ; en A4, un aplat devant le X, avec le sommaire, ou un bandeau pour un document court (#144) ; en diapo, un bloc de papier devant le X (#142) |
| Composant | Métadonnées | `k-meta` | écran, A4, diapo | P1 | — | `.hero__meta`, `.meta`, `.kv`, `.a-meta` (`<dl>`) |
| Composant | Mention de diffusion | `k-diffusion` | écran, A4 | P1 | repère | `.badge-internal` ; une étiquette orange sur la couverture (#144) |
| Composant | Pied de page | `k-pied` | A4, diapo | P1 | — | pieds `@page` et `::after` ; « n / N » et le titre sont écrits par la chaîne |
| Composant | Section | `k-section` | écran, A4, web | P1 | repère | `.bloc`, `BlockSection` de katalyx.fr ; un bandeau, son numéro dans un disque orange (#144) ; sur le web, un bandeau pour les sections principales, Pierre clair ou aplat (#109, #149) |
| Composant | Surtitre | `k-surtitre` | écran, A4, diapo, web | P1 | repère | `.eyebrow`, `.kicker` |
| Composant | Puces | `k-puces` | écran, A4, diapo, web | P1 | repère | `ul.sq`, `.puces` ; les puces rondes disparaissent |
| Composant | Sommaire | `k-sommaire` | écran, A4 | P1 | — | `.toc`, panneau `recap` ; cliquable, sans numéros de page |
| Composant | Chiffres clés | `k-chiffres` | écran, A4, diapo, web | P1 | chiffre | `.kpis`, `.big`, `.a-fig`, `.bandeau__chiffres`, `Facts` ; seul le décisif est orange, dans un disque en A4 (#144), dans un grand Disque coupé par le bord sur une diapositive (#143) |
| Composant | Aplat | `k-aplat` | écran, A4, diapo, web | P1 | — | `.encart`, `.box.dark`, `.banner`, `.bandeau`, `.card.dark` |
| Composant | Phrase-clé | `k-phrase` | écran, A4, diapo, web | P1 | — | callout « en une phrase », `.a-phrase`, `.bandeau__promesse` ; en A4, sur un aplat qui déborde sur la marge (#144) ; en diapo, dans un Disque orange (#142) |
| Composant | Encadré | `k-encadre` | écran, A4, web | P1 | — | `.callout.*`, `.alerte`, `.box`, `.note`, `.encadre` |
| Composant | Tableau | `k-tableau` | écran, A4, diapo, web | P1 | — | `.tableau`, `.a-tab` ; en-tête à filet épais en A4 (#144), en aplat ailleurs ; chiffres tabulaires |
| Composant | Statut | `k-statut` | écran, A4, diapo | P1 | — | `.tag g/y`, `.badge--*`, `.pastille` ; carré et libellé, jamais orange |
| Composant | Barre des statuts | `k-barre-statuts` | écran, A4, diapo | P1 | — | `.legend`, `.legende-certitude` ; calculée à partir du Tableau |
| Composant | Frise | `k-frise` | écran, A4, diapo, web | P1 | repère | `.agenda`, `.timeline`, `.creneaux`, `.phases`, `.weeks`, `.frise`, `.a-der` |
| Composant | Étapes | `k-etapes` | écran, A4, diapo, web | P1 | repère | `ol.steps`, `.steps4`, `.a-ol` ; numéros dans un disque orange (#142), sur le web aussi (#149) ; en affiche, en colonnes sous leur grand disque (#138) |
| Composant | Grille | `k-grille` | écran, A4, diapo, web | P1 | repère | `.cards`, `.grid2/3`, `.cols2/3`, `.cards3` ; sans cadre ni rayon ; en synthèse, trois offres aux lignes alignées (#135) ; en fiches numérotées sur Pierre (#142) |
| Composant | Comparaison | `k-comparaison` | écran, A4, diapo, web | P1 | repère | `.scen.pick`, `.compare`, `.axes` ; l'option recommandée en aplat, devant les autres dans un document (#143, #144) |
| Composant | Billet | `k-billet` | écran, A4, web | P1 | chiffre | `OfferTicket`, `.prices`, `.scen .price` ; uniquement pour un prix |
| Composant | Figure | `k-figure` | écran, A4, diapo, web | P1 | — | `figure.figure`, `.capture`, `.b-photo`, `Photo` et `Caption` de katalyx.fr (photo de reportage, #109) ; légende, `alt` exigé, emplacement visible si l'image manque ; une capture devant un Bandeau (#142) |
| Composant | Équipe | `k-equipe` | écran, A4, diapo | P1 | repère | `.histoire__equipe` du deck commercial, la photo de groupe et ses Puces ; deux à quatre portraits à fond perdu, le rôle, le nom et une phrase sur l'aplat (#137) ; à fond perdu sous un Bandeau (#143) |
| Composant | Bloc à copier | `k-code` | écran, A4 | P1 | repère | `.code`, `.mail`, `pre.prompt`, `.prompt` |
| Composant | Contact | `k-contact` | écran, A4, diapo, web | P1 | — | `.contact` ; en bandeau sur la dernière diapositive (#138), dans la conclusion (#143) |
| Composant | Citation | `k-citation` | écran, A4, diapo, web | P1 | — | `blockquote` des Formes ; promue pour le cahier des charges (#79) ; en affiche sur l'aplat d'une diapositive (#138), dans un Panneau (#143) |
| Composant | Références | `k-references` | écran, A4, diapo, web | P1 | — | le bandeau des logos clients de katalyx.fr et des présentations commerciales ; clients réels, accord noté (#94) |
| Composant | Schéma | `k-schema` | écran, A4, diapo | P1 | repère | `.sch-*`, les SVG des formations ; en HTML et en rôles, deux flux opposés autour d'une pyramide (#136), un axe entre deux pôles et un escalier d'offres (#135), en feuilles superposées sur une diapositive (#143) ; promu pour la présentation commerciale (#90) |
| Composant | Barres | `k-barres` | écran, A4, diapo, web | P1 | chiffre | barres horizontales des rapports, `ImpactReport` de katalyx.fr ; promu au deuxième Support (#109) |
| Composant | Étiquette | `k-etiquette` | écran, A4, diapo, web | P1 | — | `.tag` neutre, `ExampleTag` de katalyx.fr ; promue au deuxième Support (#109) |
| Composant | Motif | `k-motif` | A4, diapo, web | P1 | repère | le motif de la page 2 de la charte ; le X du symbole en pleines formes, sur les pages qui montrent, Signature du Socle (#142, ADR 0021) ; en images sur le web, dans l'Ouverture et le footer (#149, ADR 0023) |
| Composant | Disque | `k-disque` | écran, A4, diapo, web | P1 | repère | les photos en demi-cadre et le numéro nu des intercalaires ; une photo réelle, un chiffre, un numéro, une phrase ou une illustration (#142, ADR 0021) |
| Composant | Bandeau | `k-bandeau` | écran, A4, diapo, web | P1 | repère | le titre nu en haut d'une diapositive ; en diagonale, avec sa bande orange, et en conclusion (#142, ADR 0021) |
| Composant | Feuilles | `k-feuilles` | diapo, web | P1 | repère | la rangée de trois colonnes de texte ; trois feuilles superposées, numérotées, avec leur conclusion (#142, ADR 0021) ; une feuille large devant un Aplat (#143) |
| Composant | Panneau | `k-panneau` | diapo, web | P1 | repère | le CSS recopié de la Diapositive en aplat et de la Diapositive illustrée ; un bord diagonal (#142, ADR 0021) |
| Composant | Deux colonnes | `k-colonnes` | diapo | P1 | repère | le CSS recopié de la Diapositive en deux colonnes ; séparées par la diagonale (#142, ADR 0021) |
| Composant | Cartouche | `k-cartouche` | diapo | P1 | — | rien : un titre passait à côté du Motif ; le bloc opaque du titre d'une partie, devant le X (#142, ADR 0021) |
| Composant | Illustration | `k-illustration` | A4, diapo, web | P1 | repère | rien : les diapositives n'avaient aucune image ; un dessin de la bibliothèque fermée du paquet, posé par son nom, sur une diapositive (#126), la couverture d'un A4 (#144) ou l'ouverture d'une de ses parties ; en image sur le web (#147, ADR 0022) |
| Composant | Clavier | `k-clavier` | diapo | P1 | repère | les photos d'ambiance de l'ancien deck commercial ; qui fait le travail, en trois états, présentations commerciales seulement (#134, ADR 0020) |
| Modèle | Première page | — | écran, A4 | P1 | repère | Couverture, Motif, Disque, Sommaire, Diffusion |
| Modèle | Diapositive en aplat | — | diapo | P1 | repère | `.slide.title`, `.a-slide` ; un Panneau à bord diagonal, son illustration dans un Disque, la liste à côté (#142) |
| Modèle | Diapositive en une phrase | — | diapo | P1 | repère | `.slide.key` ; la phrase dans un grand Disque orange, sur le X (#142), ou en deux parties, une Citation dans un Panneau et une liste (#138, #143) |
| Modèle | Diapositive pleine largeur | — | diapo | P1 | repère | le titre dans un Bandeau, le contenu sur toute la largeur (#91, #142) |
| Modèle | Diapositive en feuilles | — | diapo | P1 | repère | trois colonnes de texte au milieu du blanc ; trois Feuilles sous un Bandeau (#142, ADR 0021) |
| Modèle | Diapositive d'ouverture | — | diapo | P1 | repère | le X en grand, une photo réelle, un chiffre ou une illustration dans son Disque, le titre sur du papier (#92, #142) |
| Modèle | Diapositive avec photo | — | diapo | P1 | — | une photo de Katalyx à fond perdu sur une moitié (#95) |
| Modèle | Diapositive d'équipe | — | diapo | P1 | repère | la photo de groupe et ses Puces ; le titre dans un Bandeau, le récit sur le fond, une Équipe en portraits à droite (#137, #143) |
| Modèle | Diapositive intercalaire | — | diapo | P1 | repère | rien : les parties d'une séance s'enchaînaient sans marque ; le numéro dans un Disque orange, au centre du X (#127, #142) |
| Modèle | Diapositive en deux colonnes | — | diapo | P1 | repère | le Tableau avant / après ; le fond contre l'encre, séparés par la diagonale (#127, #142) |
| Modèle | Diapositive illustrée | — | diapo | P1 | repère | rien : l'aplat noir et vide sous un titre ; une illustration du paquet dans un grand Disque (#127, #142) |
| Modèle | Diapositive de capture | — | diapo | P1 | repère | l'outil décrit au lieu d'être montré ; la capture devant le Bandeau, ses repères à côté (#127, #142) |
| Modèle | Diapositive de format | — | diapo | P1 | repère | la Diapositive en aplat pour chaque offre ; le Clavier dans un aplat en haut, le détail sur une feuille large devant lui (#134, #143, ADR 0020) |
| Modèle | Dernière page | — | A4, diapo | P1 | repère | dernière page des programmes, dernière diapositive d'une présentation commerciale (#93), le Contact en bandeau (#138), un Bandeau pour le titre (#143) |
| Modèle | Ouverture de page | — | web | P1 | repère | les heros de katalyx.fr (`OfferPageHero`, `*-hero-section`) ; photo et Billet d'offre devant le X, ou variante sobre (#109, #149) |
| Forme | Mémo d'analyse | `memo-d-analyse` | écran, A4 | P1 | — | la feuille à part des mémos et son thème sombre |
| Forme | Proposition | `proposition` | écran, A4 | P1 | — | `formes/proposition.html` de l'ancien skill |
| Forme | Mémoire technique | `memoire-technique` | écran, A4 | P1 | — | `formes/memoire-technique.html` de l'ancien skill |
| Forme | Rapport | `rapport` | écran, A4 | P1 | — | `formes/rapport.html` de l'ancien skill |
| Forme | Compte-rendu | `compte-rendu` | écran, A4 | P1 | — | `formes/compte-rendu.html` de l'ancien skill |
| Forme | Programme de formation | `programme-de-formation` | écran, A4 | P1 | — | les programmes des formations et du site |
| Forme | Présentation | `presentation` | diapo | P1 | — | le diaporama des formations (`katalyx-slides.css`) |
| Forme | Présentation commerciale | `presentation-commerciale` | diapo | P1 | — | le deck commercial fait à la main, hors design system (#98) |
| Forme | Cahier des charges | `cahier-des-charges` | écran, A4 | P1 | — | le cahier des charges de kstart, remis aux prospects (#79) |

## P2

Des entrées listées, sans Fiche ni code : elles en reçoivent quand un deuxième Support en a besoin. Les Formes P2 sont l'exception : comme les P1, elles vivent dans le skill `katalyx-doc`, faites avec les seuls Composants P1 et chacune avec son exemple (récit 44), sauf les six rendus des skills internes, hors de la spec #23.

| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|
| Composant | Liste de contrôle | `k-controle` | écran, A4 | P2 | — | `.check`, `.options` ; interrupteurs mémorisés à l'écran, case vide à l'impression |
| Composant | À dire | `k-a-dire` | écran, A4 | P2 | — | `.dire` de l'atelier |
| Composant | Lignes | `k-lignes` | écran, A4 | P2 | — | `.lignes` |
| Modèle | Page de prix | — | écran, A4 | P2 | — | page « Tarifs et modalités » des programmes |
| Modèle | Diapositive de consigne | — | diapo | P2 | — | diapositive d'exercice des formations |
| Forme | Atelier | `atelier` | écran, A4 | P2 | — | `formes/atelier.html` de l'ancien skill |
| Forme | Préparation | `preparation` | écran, A4 | P2 | — | `formes/preparation.html` de l'ancien skill |
| Forme | Guide d'équipe | `guide-equipe` | écran, A4 | P2 | — | `formes/guide-equipe.html` de l'ancien skill |
| Forme | Fiche | `fiche` | écran, A4 | P2 | — | `formes/fiche.html` de l'ancien skill |
| Forme | Plan formateur | `plan-formateur` | écran, A4 | P2 | — | le plan formateur des formations |
| Forme | Guide stagiaire | `guide-stagiaire` | écran, A4 | P2 | — | `guide.html` des formations |
| Forme | Évaluation | `evaluation` | écran, A4 | P2 | — | `evaluation.html` des formations |
| Forme | Aide-mémoire | `aide-memoire` | écran, A4 | P2 | — | `aide_memoire.html` des formations |
| Forme | Note de recherche | `note-de-recherche` | écran, A4 | P2 | — | rendu du skill `research` ; hors de la spec #23 |
| Forme | Revue d'architecture | `revue-architecture` | écran, A4 | P2 | — | rendu d'un skill interne ; hors de la spec #23 |
| Forme | Spec | `spec` | écran, A4 | P2 | — | rendu d'un skill interne ; hors de la spec #23 |
| Forme | Diagnostic | `diagnostic` | écran, A4 | P2 | — | rendu d'un skill interne ; hors de la spec #23 |
| Forme | Carte de route | `carte-de-route` | écran, A4 | P2 | — | rendu d'un skill interne ; hors de la spec #23 |
| Forme | Revue de code | `revue-de-code` | écran, A4 | P2 | — | rendu d'un skill interne ; hors de la spec #23 |

## P3

| Couche | Nom | Identifiant | Rendus | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|
| Composant | Photo légendée | `k-photo` | écran, A4 | P3 | — | photos légendées comme un reportage (ADR 0004), faute de vraie photo |
| Composant | Récapitulatif latéral | `k-recapitulatif` | écran | P3 | — | panneau `aside.recap` de l'ancien skill (horloge, progression) |

## Hors inventaire

- Ce qui n'existe que dans une Forme : champs des évaluations, tickets et hypothèses du skill, bande des livrables d'un appel d'offres.
- La maquette de conversation `.chat`, à émojis (ADR 0012).
- Le marqueur `[À compléter]`, qui est une vérification de la chaîne (`a-completer-restant`).
- La diapositive en aplat orange (« partage coupé »), écartée : l'orange reste dans le Disque de la phrase-clé, il ne fait pas un fond de page.
- Ce qui n'appartient qu'à katalyx.fr : mega-menu, FAQ, avis, cas clients, formulaires, cookies, écran d'agent, briques `ui/`, footer. Les places du X et du Panneau y sont fixées par les Fiches [Motif](composants/motif.md) et [Panneau](composants/panneau.md).
