# D'où vient la sobriété de Katalyx, et ce qu'on peut rouvrir (31 décembre 2026)

Question : Victor trouve le design system trop sobre, plat et peu contrasté, surtout dans les présentations et les documents, un peu sur katalyx.fr. Son hypothèse : on a été trop strict sur les règles venues de [hallmark](https://github.com/Nutlope/hallmark). Cette note vérifie l'hypothèse, mesure l'existant et tire les leçons des refontes de Balade EcoLogique et de Webisport. Elle propose un tri. **Elle ne tranche rien** : l'entretien de décision et les prototypes viennent après.

**Lire cette note.** « Vérifié » : lu à la source ou calculé ici. « Interprétation » : ma lecture, à contester. Les chemins sans dépôt sont ceux de katalyx-design. `hm/` désigne `skills/hallmark/references/` au commit [`04977e1`](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92). C'est encore la tête de `main` au 31/12/2026 : l'état relu en décembre et l'état actuel sont identiques.

## En bref

- **L'hypothèse est à moitié juste.** hallmark a fourni la liste des interdits et le plafond de 5 % d'orange. Mais les choix qui pèsent le plus sur le rendu sont **à nous** : le noir pour seule masse, l'orange limité à trois emplois, la palette réduite à une teinte, l'obligation de tenir sans l'orange, aucune ombre en Éditorial.
- **Nous avons durci hallmark.** Six tics qu'il laisse lever, en tout ou partie, ou qu'il signale sans bloquer, sont chez nous en Floor, sans Levée possible.
- **Nous n'avons repris que sa posture la plus sage.** hallmark a quatre postures de couleur. Son plafond de 5 % ne vaut que pour « Restrained » ; 32 de ses 50 thèmes en ont une autre. Notre note de décembre cite les quatre, mais aucun ADR ne dit pourquoi on n'en garde qu'une.
- **hallmark refuse lui-même notre défaut** : « a pale ground with one timid accent » est dans sa liste des choses « refused on sight » (`hm/direction.md:28`).
- **Le plafond de 5 % n'est pas ce qui bride l'orange.** Dans le diaporama S1, l'orange couvre 0,2 % en moyenne et 0,8 % au plus. Relever le plafond seul ne changerait rien : ce sont les emplois permis qui comptent.
- **Le noir et le blanc s'opposent déjà à 18,3:1. Il manque l'entre-deux** : le fond discret est à 1,14:1 du papier, et aucune couleur ne porte de surface.
- **Les deux refontes ont suivi le même chemin** : direction d'abord, sur de vrais contenus, puis règles rejugées sur les écrans retenus. Accessibilité et honnêteté n'ont pas bougé.

## 1. D'où vient la sobriété

### 1.1 Ce que hallmark autorise et que nous n'avons pas repris (vérifié)
- **Quatre postures** (`hm/craft.md:26`). Restrained : accent sous 5 %. Committed : une couleur porte 30 à 60 % de la surface. Full palette : trois ou quatre rôles nommés. Drenched : la surface est la couleur. « A declared surface colour is not accent footprint. »
- **La porte 23** est un Reflex. Elle vise un accent au-delà de 5 % « without a declared posture », et le contrôle au rendu n'échoue qu'à 8 % (`hm/gates.md:62`). Déclarer une posture en sort.
- **Les thèmes** (`hm/themes/index.json`) : 18 Restrained, 21 Committed, 8 Full palette, 3 Drenched.
- **Un `design.md` maison prime sur tout le reste** (`SKILL.md:56`). hallmark n'a jamais prétendu commander une marque existante.
- **La taille** : titre de héros à 84 px, titre de section à 52 px, corps à 16 px (`hm/layout.md`, § 2). « One thing strong enough to be its reason » sur chaque écran (`hm/direction.md:12`).
- **Ce qui ne plaide pas contre nous** : la moitié de ses thèmes a un rayon de carte nul (25 sur 50) et 26 n'ont aucune ombre de carte. L'angle droit et l'absence d'ombre ne rendent donc pas plat à eux seuls.

La note de décembre avait vu les postures (`docs/research/hallmark.md:87`), mais n'a proposé de transposer que le plafond (`:179`). Le mot « posture », dans ce sens, n'apparaît dans aucun ADR ni aucune Fiche.

### 1.2 Où nous sommes plus stricts, et où nous sommes plus souples (vérifié)
Sur nos onze tics de Floor (`docs/design-system/socle/regles.md:87-97`) :

| Niveau chez hallmark | Nombre | Lesquels |
|---|---|---|
| Floor aussi | 3 | `capitales-espacees` (67), `emoji-comme-icone` (30a), `fleche-de-gabarit` (63) |
| Partagé entre Floor et Reflex | 3 | `degrade-ou-halo` (2a Floor ; 2b et 29 Reflex), `kit-de-cartes` (4 Floor ; 3 Reflex), `titre-colore` (38i Floor pour l'italique ; 38iii Reflex) |
| Reflex | 2 | `mono-decorative` (64), `look-creme-serif-orange` (65) |
| Finish, jamais bloquant | 1 | `icone-sur-pastille` (F5) |
| Aucune porte équivalente | 2 | `imagerie-ia`, `fondu-d-apparition` (hallmark permet une apparition par page, `hm/craft.md:54`) |

- **Plus souples** : le surtitre est permis chez nous, interdit chez lui (54, Floor). Les budgets de 80 mots par écran et de 450 par page ne sont pas repris.
- **Deux renvois à corriger** : `fondu-d-apparition` cite « hallmark 12 », qui est le rebond ; `transition-hors-liste` cite « hallmark 2 », alors que la porte est 10a. Le fichier annonce les numéros de `gates.md` mais emploie parfois ceux du résumé de `SKILL.md`.

### 1.3 Ce qui vient de nous (vérifié)
| Choix | Où | Origine |
|---|---|---|
| Reconnaître Katalyx **sans l'orange**, y compris en noir et blanc | ADR 0001:5 | grilling #6 |
| Le noir en aplats entiers, seule masse d'Éditorial | ADR 0001 ; ADR 0004:3 | brief du site (« noir en aplats entiers (jamais en filets) »), puis prototype #9 |
| Rayon 0 en Éditorial | ADR 0004:3 et :17 | prototype #9 : « un aplat arrondi se lit comme une carte » |
| Aucune ombre en Éditorial | `editorial/regles.md:13` | spec #23, récit 25 ; aucun prototype ne l'a comparée |
| L'orange réservé au chiffre décisif, au Billet et aux repères | ADR 0004:3 ; ADR 0016:21 | prototype #9 et grilling #17 |
| Pas de couleurs secondaires | ADR 0002:23 | grilling #7, avec un argument hallmark (« le beige frôle le crème ») |
| Éditorial en thème clair seulement | ADR 0002:16 | grilling #7 |
| Un seul Temps fort par Support | ADR 0001 ; ADR 0016:20 | brief du site : « un seul effet spectaculaire par page » |
| Motif à 7 et 9 % d'opacité, quatre diapositives seulement | `motif.md:25` ; ADR 0019 | spec #124 |
| Une illustration au plus, au trait, présentations seulement | ADR 0019 | porte 80 assumée, bornes maison |
| Un seul Encadré, gris | ADR 0016:16 | grilling #17, avec un argument hallmark (3) |

La direction « premium, affirmé, cinématographique » a été écartée parce qu'elle fait « généré » (ADR 0001:16). Le site l'avait déjà écartée en octobre pour cette raison (`katalyx-site/docs/design-brief.md`, critère 2 du verdict).

### 1.4 Comment ces choix ont été validés
- **Vérifié** : la personnalité, les valeurs et la direction Éditoriale ont été tranchées le même jour, le 13/12/2026. Victor a accepté les recommandations en bloc, après **un seul tour** de prototype.
- **Vérifié** : les trois directions (« Aplats », « Lettre », « Fiches ») respectaient déjà les contraintes posées avant elles : papier quasi neutre, une seule teinte, tenir sans l'orange (commentaires du #9).
- **Interprétation** : le prototype a comparé trois mises en page sobres, jamais trois degrés de couleur. Victor n'a donc pas choisi la sobriété contre autre chose.

### 1.5 Quatre signaux déjà donnés
1. **17/12, [#85](https://github.com/KatalyxOrg/katalyx-design/issues/85)** : face au deck fait à la main, « l'original vend mieux » ; la version du design system est « monotone et petite ». La conclusion d'alors : « L'essentiel des pertes ne vient pas des règles Floor mais de manques de Modèles et de Composants en rendu diapo. »
2. **21/12, Victor** : le diaporama de séance lui paraît trop vide et peu varié. Réponse : ADR 0019, texte plus grand, illustrations, Motif.
3. **21/12, Victor, sur les entorses à hallmark** : les assumer ou les corriger. Il garde la bibliothèque de dessins, dont l'interdit vise des sites simples et non un design system complet, et accepte de remplacer le trio illustré. Il lisait donc déjà hallmark comme un outil fait pour des sites simples.
4. **22/12, [#131](https://github.com/KatalyxOrg/katalyx-design/issues/131)** : la 2.0.0 reste « nettement moins dense et moins marquant » que l'original. Réponse : ADR 0020 et deux exceptions, dont un bloc orange à 12 %.

**Interprétation** : trois lots en une semaine ont ajouté des moyens ou des exceptions sans toucher au cadre. L'ADR 0020 le dit lui-même : « une exception qui revient à chaque document est une règle mal écrite ».

## 2. Mesures

### 2.1 Contraste entre surfaces voisines
Rapports WCAG 2 calculés sur les hex de `tokens/socle.tokens.json`.

| Surfaces | Rapport | Lecture |
|---|---|---|
| papier `#fdfcfc` et encre `#161110` | 18,28:1 | le maximum, ou presque |
| papier et fond discret `#f0edec` | **1,14:1** | l'Encadré, le demi-cadre illustré |
| papier et fond de Produit `#f8f5f4` | **1,06:1** | une Carte sur son fond, en clair |
| fond sombre et aplat (Produit) | 1,15:1 | accepté par l'ADR 0001 |
| papier et orange `#e85431` | 3,57:1 | le seul ton moyen de la palette |
| encre et orange | 5,12:1 | l'orange sur l'aplat |
| *Balade* : fond clair `#EDF6F0` et menthe `#5BBA84` | 2,16:1 | une vraie surface moyenne |

- **La chroma** des douze neutres va de 0,001 à 0,010 en OKLCH ; celle de l'orange est de 0,190. Il n'y a rien entre les deux, sauf le fond de sélection de Produit. La menthe de Balade est à 0,121, sa vanille à 0,075.
- **Un gris moyen en fond** a déjà été refusé : il met les puces orange à 2,16:1 (#131).

### 2.2 Part réelle de chaque couleur
Pages rendues par `katalyx-doc` depuis les exemples du dépôt, puis le PDF livré du S1. Pixels comptés à 72 ppp, à 6 niveaux près par canal. Moyenne des pages, en pourcentage de la surface.

| Document | Papier | Fond discret | Encre | Orange, moyenne | Orange, page la plus forte |
|---|---|---|---|---|---|
| Présentation commerciale (12) | 53,6 | 1,6 | 29,9 | 0,8 | 9,1 (le chiffre décisif) |
| Présentation (13) | 56,4 | 7,1 | 31,4 | 0,4 | 0,8 |
| **Diaporama S1 (22)** | 58,7 | 3,3 | 30,3 | **0,2** | **0,8** |
| Mémo d'analyse (4) | 68,2 | 4,7 | 17,9 | 0,6 | 2,3 |
| Proposition (4) | 73,4 | 2,3 | 13,0 | 3,1 | 9,8 (le Billet) |
| Rapport (5) | 75,7 | 1,9 | 14,3 | 0,4 | 2,1 |
| Programme de formation (9) | 85,3 | 1,5 | 6,4 | 0,3 | 2,8 |

- **11 diapositives commerciales sur 12, et les 22 du S1, ont moins de 1 % d'orange.**
- **Après la couverture, un A4 redevient blanc** : l'encre passe d'environ 38 % en page 1 à moins de 10 % sur la plupart des suivantes.
- **Le Billet dépasse le plafond** : 9,8 % de la page 3 de la proposition, alors que `orange-plafond` n'excepte que le chiffre décisif d'une diapositive. La contradiction corrigée par l'ADR 0020 pour les Chiffres clés demeure pour lui.
- **La page 2 de la charte** porte 2,8 % d'orange, plus que toute diapositive du S1, avec un X noir plein et des disques coupés par le bord.
- **Limites** : les exemples ne sont pas les documents des clients ; les bords lissés et les photos ne sont pas attribués ; katalyx.fr n'a pas été mesuré.

### 2.3 Échelle typographique
Rapport entre la taille et le corps du même rendu (`typographie.md`, « Les rôles par rendu »).

| Rendu | Corps | Titre 2 | Titre 1 | Couverture, chiffre ou affiche |
|---|---|---|---|---|
| A4 | 13 px | 28 (2,2) | 44 (3,4) | couverture 56 (4,3) |
| Diapositive | 24 px | 44 (1,8) | 56 (**2,3**) | chiffre 44 (1,8) |
| Diapositive, lecture | 18 px | 44 (2,4) | 56 (3,1) | affiche 88 (4,9) |
| Web, écran large | 16 px | 44 (2,8) | 56 (3,5) | chiffre 56 (3,5) |
| *hallmark* | 16 px | 52 (3,3) | 84 (**5,3**) | 112 pour un seul mot (7) |

**Interprétation** : en passant le corps de 16 à 24 px sans toucher aux titres (ADR 0019), on a gagné en lisibilité et perdu en écart. La diapositive projetée, faite pour être vue de loin, a aujourd'hui la hiérarchie la plus tassée. Le numéro géant de l'intercalaire est la seule exception, et c'est l'une des diapositives qui arrêtent le regard.

## 3. Balade EcoLogique : de « sobre » à Menthe et Vanille

**Ce qui était trop sage** (vérifié, `design/docs/adr/0005`:5) : « Le design system tenait la sobriété, mais il n'arrêtait pas le regard : des affiches blanches qui se ressemblaient, des photos trop petites, et un vert foncé là où le public connaît le vert menthe de la vitrine. »

**Ce que Victor avait posé dès le départ**, le 28/12 : hallmark a de bonnes idées, mais toutes ne sont pas pertinentes, et cela avait déjà bloqué Webisport sur les ombres et les couleurs. Il a retenu la direction d'abord, les règles ensuite.

| Moment | Ce qui est montré | Verdict de Victor |
|---|---|---|
| 28/12, tour 1 | trois directions et l'app actuelle | aucune ne convient : trop de filets, il demande plus de liberté |
| 28/12, tour 2 | quatre mises en page libres | deux affiches très réussies ; le site est jugé illisible et peu structuré ; il suggère deux directions |
| 28/12, tour 3 | une marque, deux registres | accord (ADR 0002) |
| 30/12 | cinq palettes, cinq mises en page | la sobriété ne doit pas empêcher d'attirer le regard, surtout dans « Montrer » |
| 30/12 | version « Sobre » contre « Vive » | la vive |
| 30/12 | neuf secondes couleurs, puis trois crèmes | un crème moins pâle ; la vanille est retenue |
| 30/12 | trois dosages sur sept vrais écrans | Paysage, une fois l'information hiérarchisée |

Sources : tickets [#8](https://github.com/Feldrise/design-balades/issues/8), [#12](https://github.com/Feldrise/design-balades/issues/12), [#20](https://github.com/Feldrise/design-balades/issues/20) ; PR #19, puis #25 à #28. Les numéros 20 à 24 sont des tickets, pas des PR.

- **Assoupli** : le fond blanc obligatoire disparaît, deux couleurs portent de grands aplats, une mise en page devient cinq. Les boutons jaunes passent de « un seul par écran » au « moins possible », en Conseil. Victor préfère viser un minimum plutôt qu'une règle stricte.
- **Retiré** : le rose et le bleu, sauf dans le logo. La palette est plus vive **et plus courte**.
- **Gardé** : accessibilité, honnêteté, sécurité, sens du jaune, polices, Personnages. « Là où l'on travaille, rien ne crie » (ADR 0005:14).
- **Redéfini** : « La sobriété veut dire "une seule idée par image", pas "du blanc" » (ADR 0005:12).
- **Deux niveaux de règle** (ADR 0003) : Bloquant pour l'accessibilité, l'honnêteté, la sécurité et l'identité ; Conseil pour tout le style. L'ADR nomme la cause : « Chez Webisport, ces interdits rendus bloquants ont donné un rendu plat, qu'il a fallu rejuger. »
- **Le coût** : l'encre des affiches courantes passe de 62 % à 98 à 137 % (#12, PR #25), et aucune épreuve papier n'a été faite.
- **Avant cela**, le prototype de charte de l'app (`balade-proto-charte`, commits `2a2ec59` à `484ea88`) procédait déjà par variantes à bascule. Je ne l'ai pas étudié plus loin.

## 4. Webisport : de « Programme » à « Club-house »

**Le même point de départ que Katalyx** : le crible a été repris de notre note sans nouvelle recherche (`docs/design-system/socle/regles.md:6`), avec une direction « dense, filets, aucune ombre floue » (ADR 0005).

**Le verdict de Victor au Pilote**, le 21/12 : le design system ne correspond pas aux attentes. Le tableau de bord d'origine fait de l'effet en démonstration, le nouveau est trop plat, sans couleur et trop serré. Il craignait ce résultat dès le 15/12.

**La méthode** (tickets #57 à #63) :
1. **Capturer** ce qui marche, écran par écran, avec la règle que chaque procédé enfreint (#58).
2. **Trier** chaque procédé en « wow », « dérive » ou « à rejuger » (#59). Victor note que des défauts se sont accumulés avec l'usage intensif de l'IA.
3. **Prototyper** trois variantes sur quatre vrais écrans (#60). Aucune ne suffit ; il demande une variante D, plus proche de l'existant et plus varié en couleurs. Le choix final, F, assemble D et des morceaux de B et C.
4. **Fixer** les rôles de couleur (#61), puis le crible **règle par règle** (#62), puis les valeurs (#63).

**Le résultat** (ADR 0015 et 0016) :
- « Une règle de style n'est plus Floor par défaut » (0016:5). Elle l'est seulement si le tri l'a classée en dérive, si aucun écran retenu n'en a besoin et si elle n'a pas d'exception légitime (0016:62).
- **Sept règles passent de Floor à Reflex** : ombre dure, kit de cartes, icône sur pastille, bandes, fondu à l'entrée, flèche de gabarit, mot coloré dans un titre.
- **Restent en Floor** : dégradés et halos, capitales espacées, émojis, polices et couleurs hors système, tout l'accessible et l'honnête.
- **Une règle neuve remplace l'interdit de couleur** : « une couleur, un sujet », en Floor. C'est elle qui permet la diversité sans arc-en-ciel.
- **« Les tics interdits ne sont plus une Signature : une liste d'interdits ne fait reconnaître personne »** (0016:41). Chez nous, cette liste est encore la cinquième Signature (ADR 0001).
- « Dense et calme » devient « Clair et vivant ». Victor cadre la limite : assouplir en gardant le minimum qui évite les abus.

**Ce qui a dû être repris** : les tickets #66 et suivants ont livré la règle, puis l'app a montré qu'appliquée telle quelle elle lui retirait du volume et des repères de couleur (#99). L'ombre dure réservée au score, choisie sur planche, a été rouverte « au vu des écrans entiers » (0016:50). **Leçon : juger sur des documents entiers, pas sur des planches de valeurs.**

## 5. Ce qui se transpose à Katalyx

### 5.1 Se transpose
- **La direction avant les règles**, sur de vrais contenus : une présentation commerciale, un diaporama de séance, un mémo de plusieurs pages, un programme, puis l'accueil de katalyx.fr.
- **Le tri « wow, dérive, à rejuger »** du deck interne d'origine, jugé plus vendeur deux fois (#85, #131).
- **Des degrés d'intensité à comparer**, sobre compris, plutôt que des mises en page également sobres.
- **Le critère du Floor de Webisport**, qui garde nos trois niveaux et notre outillage. Les deux niveaux de Balade sont faits pour une équipe de quatre personnes sans lint.
- **Deux registres** : Balade sépare « Montrer » et « Se repérer ». Chez nous, couverture, ouverture, intercalaire et phrase-clé montrent ; un tableau de mémo se lit. La frontière passerait donc **à l'intérieur d'Éditorial**.
- **Remplacer un interdit par un sens** : dire ce que chaque couleur veut dire, au lieu de dire qu'il n'y en a qu'une.

### 5.2 Ne se transpose pas
- **La palette « nature », la Colline, les Personnages** : ils viennent du sujet de Balade. Il faut trouver notre équivalent dans le X.
- **Les couleurs de sujet de Webisport** : elles servent un tableau de bord. Produit a déjà ses statuts, et la plainte porte sur Éditorial.
- **Les ombres douces et l'encre des affiches** : nos A4 s'impriment au bureau. L'ombre y sert peu, et un aplat orange sur chaque page a un coût.
- **Le ton festif** : Katalyx vend à des dirigeants de PME. « Net » reste juste, mais ne veut pas dire « pâle ».

### 5.3 Matière de marque inexploitée (vérifié)
- **La page 2 de la charte** : le X en noir plein, à fond perdu, avec sa diagonale orange et trois disques coupés par le bord. Nous en avons gardé des diagonales à 7 ou 9 % d'opacité et un seul disque d'environ 70 pt. Le X de couverture est à 7,5 %.
- **Les autres pièces du symbole** : la diagonale fine orange, les quatre petits disques, le cœur central. La charte leur donne un sens : convergence, connexions, impact.
- **Les couleurs secondaires** : beige `#F4E3D7`, bleu nuit `#0D1B2A`, un rouge et un rose. Victor a accepté d'abandonner les quatre.
  - Le bleu nuit tient 17:1 sur le papier et 4,8:1 avec l'orange, mais 1,08:1 seulement avec l'encre : il la remplacerait, il ne s'y ajouterait pas.
  - Le beige est à 1,22:1 du papier, et l'orange posé dessus à 2,93:1, sous les 3:1 d'un repère.
  - Le rouge et le rose sont incohérents dans le PDF : le code écrit `#E2194C`, la pastille montre `#A23223` ; le rose « #FF99B » est affiché en gris. La charte ne peut donc pas servir de source telle quelle.
- **La charte n'est pas un appel à la couleur** : sa palette est « volontairement peu variée » et l'emploi des secondaires « doit être limité ». Son énergie vient de l'**échelle** et de l'orange en **formes pleines**.
- **Les photos réelles** : la photo d'équipe fait la diapositive la plus forte de la présentation commerciale. Le brief du site en fait la base d'« Atelier », et l'ADR 0004:23 laisse ce trait en suspens, « faute de vraie photo ».
- **Le footer de katalyx.fr** (halo, grain, mot-symbole géant), que le brief voulait comme « l'aboutissement du design ». À noter : hallmark cite « a dark footer under a huge wordmark » parmi les réflexes de modèle (`hm/direction.md:19`).

## 6. Tri proposé

« Assouplir » veut dire changer l'énoncé ou passer de Floor à Reflex. Tout est à confirmer sur prototype.

| Règle ou choix | Origine | Effet visuel | Proposition | Raison |
|---|---|---|---|---|
| `contraste-des-paires`, `texte-sur-orange`, `orange-en-texte` | WCAG ; hallmark 40 | aucun retrait | **garder** | n'empêche aucune couleur, dit seulement quel texte va dessus |
| `rien-d-invente`, `photo-hors-katalyx`, `imagerie-ia` | maison ; 46a | moins d'images faciles | **garder** | confirmé dans les trois design systems |
| `capitales-espacees`, `emoji-comme-icone`, `point-median`, `fleche-de-gabarit` | 67, 30a, 63 | faible | **garder** | sans lien avec la platitude ; Webisport a passé la flèche en Reflex |
| `mono-decorative`, `look-creme-serif-orange` | 64, 65 (Reflex) | faible | **garder**, niveau à revoir | nos polices sont sans serif : un fond plus chaud ne recrée pas ce look à lui seul |
| `orange-plafond` (5 %) | 23, posture Restrained | l'orange en miettes | **assouplir** | le remplacer par une posture déclarée par type de page |
| `aplat-orange-diapo` | maison, ADR 0016 | aucune diapositive de couleur | **assouplir** | c'est le vrai verrou ; à essayer sur l'intercalaire et la phrase-clé |
| `chiffre-decisif-unique`, `billet-hors-prix` | maison | un seul point chaud | **garder** | donnent un sens à l'orange ; écrire l'exception du Billet au plafond |
| `orange-en-statut` | maison, ADR 0005 | Produit neutre | **garder** | évite la confusion avec l'erreur et l'attention |
| Tenir sans l'orange (ADR 0001) | maison | tout repose sur le noir | **assouplir** | garder la lisibilité en noir et blanc, pas l'identité entière |
| Une seule teinte (ADR 0002) | maison, argument 65 | pas de ton moyen | **assouplir** | essayer une seconde couleur de surface, ou des teintes de l'orange |
| Fond discret à 1,14:1 | maison | Encadrés invisibles | **assouplir** | un cran plus soutenu ou teinté, puces à 3:1 au moins |
| `ombre-editorial` | maison, récit 25 | aucun relief | **garder**, niveau à revoir | peu utile à l'impression ; le relief peut venir du recouvrement et de l'échelle |
| `rayon-editorial` (0) | maison, ADR 0004 | angles nets | **garder** | cohérent avec le X ; 25 thèmes de hallmark font de même |
| `degrade-ou-halo` | 2a Floor, 29 Reflex | pas de lumière | **garder** | Floor aussi chez Webisport après refonte |
| `temps-fort-unique` | maison, brief du site | un seul moment fort | **assouplir** | en compter un par partie dans une présentation longue |
| `motif-hors-place`, opacité du Motif | maison, ADR 0019 | Signature à peine visible | **assouplir** | l'admettre en A4 et sur le web, en formes pleines |
| `titre-colore` | 38iii (Reflex) | titres d'un seul bloc | **assouplir** (Reflex) | niveau de hallmark et de Webisport ; #85 a jugé la taille suffisante |
| `kit-de-cartes`, `rangee-de-pictogrammes` | 3 (Reflex), 4 (Floor) | trois idées sans images | **assouplir** en partie | garder l'interdit de la carte dans une carte ; admettre des rangées égales pour des chiffres ou des étapes. Victor a voulu retirer le trio le 21/12 |
| `icone-sur-pastille` | F5 (Finish) | aucun repère coloré | **assouplir** (Reflex) | Webisport l'admet à trois endroits nommés |
| Illustrations au trait, présentations seulement | 80 (Reflex), bornes maison | dessins maigres | **assouplir** | autoriser des formes pleines ; le Clavier montre que le volume marque |
| Échelle de la diapositive | maison, #89 et #125 | hiérarchie tassée | **assouplir** | étendre l'affiche de 88 px à la projection |
| `fondu-d-apparition`, mouvement | maison, cité 12 | site immobile | **assouplir** (Reflex) | hallmark permet une apparition par page ; sans effet sur les documents |
| La liste des tics comme Signature | maison, ADR 0001 | identité par le refus | **retirer** des Signatures | les règles restent, chacune à son niveau (Webisport, 0016:41) |

## 7. Questions ouvertes pour l'entretien

1. **Quel périmètre ?** Les présentations et les documents d'abord, ou tout Éditorial avec katalyx.fr ? Produit reste-t-il hors du lot ?
2. **Que veut dire « sobre » ?** Accepte-t-on la définition de Balade, une idée par page plutôt que du blanc ?
3. **L'orange peut-il devenir une surface ?** Si oui, où : intercalaire, phrase-clé, couverture, une page par partie ? Que reste-t-il alors du « signal » ?
4. **Une seconde couleur ?** Des teintes de l'orange, le bleu nuit à la place de l'encre, un beige plus franc, ou aucune ?
5. **Le test « sans l'orange »** : le garde-t-on comme test d'identité, ou seulement de lisibilité en noir et blanc ?
6. **Deux registres dans Éditorial**, montrer et lire ? Avec quelles pages dans chacun ?
7. **Le X en grand** : jusqu'où aller, et sur quels Supports ? C'est notre candidat le plus évident pour un trait commun.
8. **Quel critère pour le Floor ?** Celui de Webisport convient-il, et que devient la cinquième Signature ?
9. **Quel est notre « wow » ?** Le deck interne d'origine est-il la référence à trier, comme le tableau de bord l'a été pour Webisport ?
10. **Quelles contraintes de matière ?** Les photos réelles dont l'accord existe, et la limite d'encre d'un document que le client imprime.
11. **Quand livrer ?** Un rendu qui change impose une version majeure : que fait-on des documents déjà épinglés et du site ?

**Prototype suggéré** : les mêmes six pages réelles (ouverture, intercalaire, contenu dense, chiffres, page A4 intérieure, accueil du site) en trois intensités, l'actuelle servant de témoin. Un tour ne suffira sans doute pas : Balade en a demandé trois pour la direction, puis d'autres pour la palette.

## 8. Suite : ce qui a été décidé le 31 décembre 2026

Trois directions ont été prototypées sur les mêmes contenus réels (« Le X », « L'orange en surface », « L'atelier »), puis un assemblage des deux préférées, la **direction D**, essayé en sept palettes. La direction retenue a ensuite habillé un diaporama de 22 diapositives et un guide A4 de 16 pages, sans toucher à leur texte.

- **Retenu** : le X en pleines formes, le disque, le bandeau en diagonale, les plans superposés avec une ombre, et le gris **Pierre** comme ton intermédiaire.
- **Écarté** : le pêche (trop rose), le sable, le glacier, le bleu nuit, la sauge, le miel, l'orange comme fond de page, la photo en duotone.
- **Personne n'imprime ces documents** : la limite d'encre évoquée plus haut ne compte pas.
- **katalyx.fr** aura sa propre spec de migration. **Produit** ne change que par les règles communes.

![Six diapositives dans la direction D](direction-d/diapositives.png)

![Trois pages A4 dans la direction D](direction-d/pages-a4.png)

Le prototype contient un support réel et des logos de clients : il reste hors du dépôt.

## Ce qui n'a pas été vérifié

- Le rendu de katalyx.fr, l'impression papier et la projection en salle n'ont pas été regardés ni mesurés.
- Le deck interne d'origine n'a pas été relu : ce qu'on en dit vient des tickets #85 et #131.
- Les avis de Victor sont paraphrasés d'après ses fils de travail privés, sans citation.
