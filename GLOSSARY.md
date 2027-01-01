# katalyx-design

Le design system de Katalyx : ce qui fait qu'un document, une page ou un écran se reconnaît comme Katalyx, et comment cela s'applique à chaque support.

## Structure

**Design system Katalyx**:
L'unique design system de la marque Katalyx, fait d'un Socle et de deux Déclinaisons. On dit « le design system ». C'est la seule source de vérité de l'identité : il remplace la charte graphique PDF.
_Avoid_: charte (l'ancien document qu'il remplace), les design systems (au pluriel)

**Socle**:
Ce qui vaut pour tout Support Katalyx, quelle que soit la Déclinaison : identité, logo, jetons primitifs, icônes, rédaction, e-mails, accessibilité, règles. Il n'a aucun Composant, mais il a des Fondations.
_Avoid_: base, noyau, core, fondation commune

**Déclinaison**:
L'application du Socle à une famille de Supports qui partagent un usage. Une Déclinaison ne crée aucune valeur : elle choisit parmi celles du Socle et leur donne un rôle. Il y en a exactement deux, Éditorial et Produit : un nouveau Support entre dans l'une des deux, et en ajouter une troisième se décide par un ADR. Leurs noms s'écrivent toujours avec une majuscule et restent invariables, comme des noms propres (« la Déclinaison Éditorial », « côté Produit »).
_Avoid_: thème, variante, sous-design-system, direction

**Éditorial**:
La Déclinaison des Supports qu'on lit, qu'on imprime ou qu'on présente : katalyx.fr, mémos d'analyse, programmes de formation, propositions et devis, présentations.
_Avoid_: Éditoriale (accordé), public, marketing, contenu

**Produit**:
La Déclinaison des Supports qu'on utilise pour travailler : les SaaS internes (kstart, parkour, katapulse…) et les apps Flutter de Katalyx.
_Avoid_: SaaS, app, interne ; le mot courant « produit » dans une phrase qui nomme la Déclinaison (reformuler)

**Signature**:
Un trait du Socle qui fait reconnaître Katalyx au premier coup d'œil, sur tout Support. Il y en a cinq : le logo et ses règles, l'orange, le noir en aplats entiers, un seul couple typographique et le X du symbole. En changer une se décide par un ADR. Une Déclinaison n'a pas de Signature propre : un trait qui ne vaut que pour elle est un trait de Déclinaison.
_Avoid_: marque de fabrique, ADN, élément signature ; « Signature » pour la liste des tics interdits, qui est un ensemble de règles

**Temps fort**:
Un passage d'un Support Éditorial où un effet visuel spectaculaire est permis : le X en pleines formes, sur une page qui montre, ou dans l'Ouverture et le footer d'une page web. Un document A4 en a un au plus, une page web deux ; dans une présentation, le X peut revenir à chaque partie. Jamais dans Produit.
_Avoid_: moment signature, effet waouh

**Aplat**:
Une surface pleine de l'encre de la rampe, sans filet ni dégradé, qui porte la hiérarchie : une couverture, un titre, une barre latérale. C'est le « noir en aplats » des Signatures. Il n'est pas la seule masse d'Éditorial : Pierre et le Disque orange en sont d'autres, qui ne s'appellent pas des aplats. En thème sombre, l'aplat reste l'encre la plus profonde, plus sombre que le fond.
_Avoid_: bloc noir, fond noir, encadré ; « aplat orange », « aplat Pierre »

**Motif**:
Le X du symbole en pleines formes, à sa pente, qui porte la cinquième Signature dans Éditorial : ses diagonales à l'encre et à l'orange, à fond perdu, avec au plus un Disque. Décoratif, il ne paraît que sur une page qui montre (l'ouverture, l'intercalaire, la phrase-clé, la dernière page, la couverture d'un A4) ou, sur une page web, derrière la photo de l'Ouverture et du footer ; jamais sur une page ou une section qui se lit, et un texte ne passe dessus que par un bloc opaque.
_Avoid_: pattern, trame, décor, fond de diapositive ; « motif » pour une illustration

**Pierre**:
Le gris du Socle, entre le papier et l'encre, qui sert de fond dans Éditorial. Il a une teinte claire, « Pierre clair ». Sur le web, où le papier domine, il ne porte qu'une section de Feuilles, et Pierre clair un bloc discret. Sur Pierre, tout ce qui se lit est à l'encre ou au gris foncé, jamais à l'orange ni dans une couleur d'état.
_Avoid_: beige, gris moyen, sable ; « fond discret », qui est un autre rôle

**Bandeau**:
Le bloc de titre d'une page de contenu ou d'une section, dans un document comme sur une page web, coupé en diagonale à la pente du X et longé d'une bande orange. Le Bandeau lui-même n'est jamais orange.
_Avoid_: bannière, ruban, barre de titre

**Feuille**:
Un bloc posé devant un autre, qu'il recouvre en partie, avec une ombre douce qui dit lequel est devant. Trois idées, ou trois choix sur une page web, se présentent en trois Feuilles superposées.
_Avoid_: carte, panneau, vignette ; « feuille » seule quand on parle d'une feuille de style (dire « feuille de style »)

**Disque**:
La seule forme ronde d'Éditorial, document ou page web. Il cadre une vraie photo, un chiffre, un numéro ou une illustration ; orange et en grand, il marque l'intercalaire, la phrase-clé ou le chiffre décisif ; sur une page web, le chiffre décisif seulement. Une illustration est toujours dans un Disque, sur tout Support, et le remplit.
_Avoid_: rond, cercle, pastille, bulle

**Illustration**:
Un dessin de la bibliothèque fermée du paquet, en pleines formes, posé dans un Disque pour dire une idée du texte voisin. Elle vaut pour tout Support, à des places nommées ; ce n'est ni une icône, ni une capture, ni une photo.
_Avoid_: pictogramme, icône, visuel, image d'ambiance, décor

**Registre**:
Le choix entre vouvoyer et tutoyer le lecteur. Le vouvoiement vaut partout ; le tutoiement est réservé aux documents internes. Katalyx parle en « nous », jamais en « je ».
_Avoid_: ton (qui désigne la manière, pas le pronom), tutoiement ou vouvoiement employés seuls pour la règle ; « Registre » pour la direction visuelle de Produit, qui reste un nom de prototype (écrire la direction « Registre »)

**Thème**:
Le rendu clair ou sombre d'un Support Produit. Tout Support Produit a les deux ; Éditorial n'a que le clair. Le choix du thème est la préférence de la personne : Système (par défaut), Clair ou Sombre. Il ne vaut que pour l'écran : ce qui sort du Support (impression, PDF, e-mail) reste clair.
_Avoid_: mode, apparence, skin ; « thème » pour parler d'une Déclinaison

## La doc du design system

**Fondation**:
Une famille de valeurs du design system (couleur, typographie, espacement, logo…), décrite par une Fiche et portée par des jetons. Les Fondations primitives sont du Socle, les jetons de rôle sont de chaque Déclinaison.
_Avoid_: base, variables, style

**Composant**:
Un élément d'interface ou de document, avec sa Fiche, qui sert dans au moins deux Supports d'une même Déclinaison. Le Socle n'en a aucun : un élément présent dans les deux Déclinaisons a une Fiche dans chacune. Sa Fiche naît au deuxième Support de sa Déclinaison ; son implémentation sur une plateforme (React, Flutter) naît au deuxième Support de cette plateforme.
_Avoid_: widget, bloc, élément partagé

**Modèle**:
Une composition récurrente de Composants dans une Déclinaison (une première page de mémo, une liste avec sa fiche dans un SaaS). Un Modèle est une Fiche et un exemple, sans code à lui dans le paquet : il s'assemble dans le Support, mais la géométrie et la place des formes d'un document viennent des Composants, que le paquet livre (ADR 0021). Comme celle d'un Composant, sa Fiche naît au deuxième Support de sa Déclinaison.
_Avoid_: template, gabarit (réservé au patron d'une Fiche), pattern

**Forme**:
Un type de document Éditorial (mémo d'analyse, programme de formation, proposition, présentation…), avec son format de page et son document d'exemple. Une Forme assemble des Modèles et des Composants. Chaque Forme est un Support Éditorial : un élément présent dans deux Formes remplit la règle du deuxième Support.
_Avoid_: template, type de document, gabarit

**Rendu**:
L'une des surfaces où s'affiche un élément Éditorial : `écran` (un document de `katalyx-doc` lu à l'écran), `A4`, `diapo` et `web` (une page d'un site, katalyx.fr). Chaque rendu choisit ses tailles dans l'échelle unique ; celles du web sont fluides.
_Avoid_: média, format (réservé au format de page d'une Forme), breakpoint

**Densité**:
La quantité de texte qu'une présentation admet, et l'échelle de tailles qui va avec. Sans rien déclarer, une présentation est faite pour la projection ; la densité « lecture » est celle d'une présentation envoyée en PDF et lue seule. Elle vaut pour tout le document, jamais pour une seule diapositive. Ce n'est pas un Rendu : les deux densités sont du rendu `diapo`.
_Avoid_: mode lecture, version PDF, compact ; « densité » pour l'interface de Produit, qui n'en a qu'une

**Écran étroit**:
Le seul seuil du rendu web : sous 48 rem de large. La rubrique « Écran étroit » d'une Fiche au rendu `web` dit ce qui change en dessous.
_Avoid_: mobile, responsive, breakpoint

**Fiche**:
La page de doc d'une Fondation, d'un Composant ou d'un Modèle, écrite depuis un gabarit et portant un statut : Brouillon, Spécifiée, Prête ou Dépréciée.
_Avoid_: page, spec, documentation du composant

**Site de documentation**:
Le site qui montre le design system à une personne, sur `design.katalyx.fr`, Fiche par Fiche. Il est généré depuis la doc du même commit : il ajoute la mise en scène (exemples, visuels, navigation), jamais un second texte. C'est un Support Éditorial web.
_Avoid_: portail, storybook, doc en ligne

**Balise d'exemple**:
Le commentaire `<!-- exemple <composant>:<scène> -->` qu'une Fiche pose dans la rubrique qu'il illustre : le Site de documentation y monte la Scène (Produit) ou le Fragment (Éditorial), vivant, avec son code. GitHub et l'Agent ne la voient pas. Une Fiche Prête de Composant ou de Modèle en porte au moins une.
_Avoid_: shortcode, story, démo

**Floor**:
Le niveau des règles qui bloquent toujours, sans Levée possible : accessibilité, honnêteté, Signatures, emploi d'un élément Déprécié, et les règles de style qui n'ont aucune exception légitime.
_Avoid_: règle critique, obligatoire

**Reflex**:
Le niveau des règles qui sont un bon défaut avec de vraies exceptions : elles bloquent, sauf Levée.
_Avoid_: recommandation, convention

**Finish**:
Le niveau des règles de soin, jamais bloquantes.
_Avoid_: bonus, nice-to-have

**Levée**:
L'exception écrite et justifiée à une règle Reflex, à côté de ce qu'elle excepte. Une règle Floor n'en admet jamais.
_Avoid_: dérogation, ignore, exception

**Garde-fou**:
Une vérification automatique, livrée par le design system, qui juge le travail fait dans un Support avant qu'il soit livré. Ce qu'aucun garde-fou ne détecte reste à la relecture.
_Avoid_: linter (qui n'en est qu'un), contrôle qualité, check

**Cliquet**:
Le compte des infractions déjà présentes dans un Support qui migre. Il ne peut que baisser : aucune infraction n'y entre après la migration. C'est une dette, pas une Levée.
_Avoid_: baseline, liste d'exceptions, tolérance

**Planche**:
Le rendu d'un Composant dans tous ses états, en clair et en sombre, qui sert de capture de référence dans le dépôt du design system. Un Support n'en a aucune.
_Avoid_: story, démo, exemple (réservé au document d'exemple d'une Forme)

**Scène**:
Un exemple nommé qu'une Planche (ou l'exemple d'un Modèle) exporte : le vrai Composant, sans état forcé, écrit pour être lu. Les captures et le Site de documentation montent les mêmes Scènes ; le site en montre le code tel qu'il est écrit.
_Avoid_: story, variante (réservé aux props d'un Composant), fixture

**Fragment**:
Le pendant Éditorial d'une Scène : un balisage nommé, rangé avec les autres fragments de sa Fiche. Le Site de documentation rend un balisage `k-` avec la feuille de `katalyx-doc`, dans chaque rendu de document que la Fiche déclare, et un Fragment du rendu `web`, écrit en classes du pont comme un site l'écrirait, avec la feuille d'un Support Éditorial web ; il en montre le balisage tel qu'il est écrit.
_Avoid_: snippet, gabarit, exemple (réservé au document d'exemple d'une Forme)

## Ce qui consomme le design system

**Support**:
Un type de livrable ou une application qui porte l'identité Katalyx et applique le design system (un mémo d'analyse, katalyx.fr, parkour…).
_Avoid_: consommateur, projet, média

**Pilote**:
Un Support qui éprouve une Déclinaison sur les préversions du design system, avant la v1 (ou, pour Flutter, avant le premier paquet Dart). Ses manques deviennent des corrections du design system, et non des contournements dans le Support.
_Avoid_: bêta-testeur, early adopter, Support test
