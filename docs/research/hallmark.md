# Ce que hallmark enseigne contre le slop (décembre 2026)

Recherche du ticket [#3](https://github.com/KatalyxOrg/katalyx-design/issues/3). Question : que fait le skill [hallmark](https://github.com/Nutlope/hallmark) pour éviter des interfaces « slop », et qu'est-ce qui est transposable au design system Katalyx (Socle, Éditorial, Produit) ? On ne l'installe pas : on s'en inspire.

**Source** : le dépôt lui-même, lu au commit [`04977e1`](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92) (11/11/2026, v2.0.0). Aucun script n'a été exécuté. Les chemins cités plus bas sont relatifs à `skills/hallmark/`, sauf `README.md`, `ROADMAP.md`, `AGENTS.md` et `eval/`, à la racine. Comparaison avec le design system de Kather (`kather/docs/design-system/`), surtout `principes/tics-ia.md`, `principes/principes.md`, `regles.md` et `gouvernance/garde-fous.md`.

## En bref

- **hallmark est un générateur de pages, pas un design system.** Il construit une page d'atterrissage neuve en tirant un thème au hasard parmi cinquante, pour que deux pages ne se ressemblent pas. Un design system veut l'inverse : la cohérence. Le dépôt le reconnaît lui-même : dès qu'un `design.md` existe, « la règle de variété s'inverse » (`references/design-md.md`).
- **Ce qui se transpose, c'est son catalogue de tics et sa mécanique de garde-fous**, pas ses thèmes ni son parcours de construction.
- **Kather a déjà repris la mécanique** : les niveaux Floor / Reflex / Finish, la Levée justifiée d'au moins 24 caractères, le relecteur sans contexte. `garde-fous.md` cite hallmark nommément. Les huit tics de Kather sont un sous-ensemble des portes de hallmark.
- **hallmark va plus loin que Kather sur trois terrains** utiles à Katalyx : la rédaction (mots creux, cadences, tirets), l'honnêteté (chiffre, témoignage, logo ou envoi de formulaire inventés) et les tics de structure d'une page (gabarit héros + trois cartes + bandeau e-mail).
- **Plusieurs portes visent directement l'existant Katalyx** : DM Sans (SaaS) et Inter (formations) sont « bannis par défaut », Instrument Serif (importé par le site) est « saturé », l'orange `#E85431` tombe dans la bande « terracotta » de la porte 65, et les points médians, flèches collées et capitales espacées abondent dans le code actuel.
- **Rien ne couvre l'impression, les présentations, Flutter ni le français.** Pour les mémos, devis, programmes et slides, et pour la rédaction en français, Katalyx doit écrire ses propres règles.

## 1. Ce que fait hallmark

### Le but et la posture

« Makes the UIs a coding assistant generates look made, not generated » (`SKILL.md`). Trois leviers, annoncés en tête :

1. **un plancher dur** contre les défauts que tous les modèles ont appris ;
2. **une direction tirée au sort**, pour que deux constructions de suite ne convergent pas ;
3. **une idée par écran**.

Au-dessus du plancher, l'agent est traité en designer : « Above the floor the page is yours ». Le skill ne choisit pas d'identité de marque, n'invente pas de texte et n'impose pas de style que l'utilisateur n'a pas choisi (`references/flow.md` § Output contract).

### Les trois niveaux de règle

Chaque règle (« gate », numérotée) porte un niveau (`references/gates.md` § 1) :

- **Floor** : jamais levé. Une règle est Floor quand aucune page admirée ne la viole exprès (correction, accessibilité, honnêteté, interdits), ou quand c'est une **règle maison**, un réflexe si sûrement machinal que hallmark est plus strict que le métier : le surtitre (54), le budget de mots par écran (58), la ponctuation de gabarit (63) et le libellé en capitales espacées (67).
- **Reflex** : un défaut dans lequel tombe un modèle. Une page qui a une vraie raison le lève, par écrit.
- **Finish** : du soin, invisible à bout de bras. Signalé et répondu, jamais bloquant.
- **Ledger** : la comptabilité des répétitions entre constructions. Une simple note.

Chaque règle dit aussi **qui la vérifie** : M (lint statique du CSS et du balisage, classes Tailwind comprises), R (rendu dans un vrai navigateur, à huit largeurs), J (jugement à la relecture), ou un mélange.

**La levée** (`gates.md` § 2) s'écrit en commentaire dans l'en-tête CSS, avec trois champs : la règle, la preuve que la condition de levée tient, la raison. Une raison de moins de 24 caractères, passe-partout ou recopiée d'une autre levée est refusée. Une levée sur une règle Floor est ignorée. La même règle levée trois constructions de suite devient un « style maison », à inscrire dans un `design.md`.

### Le Floor en seize points

Le `SKILL.md` recopie seize règles qui s'appliquent « même quand rien d'autre n'est lu » :

1. Toute couleur et toute police passent par un jeton déclaré à `:root`.
2. Jamais `transition: all`, jamais d'animation de `width`, `height`, `top`, `left`.
3. Jamais un mot en italique dans un titre romain.
4. `overflow-x: clip` sur `html` et `body`, jamais `100vw`.
5. Les pistes de grille qui portent une image en `minmax(0, 1fr)`.
6. Un `:focus-visible` instantané sur tout élément interactif.
7. Un repli `prefers-reduced-motion` pour toute animation ; le contenu visible sans JavaScript.
8. Jamais de chiffre, de témoignage, de mur de logos ni de nombre de cas clients inventé.
9. Jamais de surtitre ni de libellé en capitales espacées ou en petites capitales.
10. Jamais de chaîne de métadonnées en points médians, de flèche collée au libellé, de pastille d'état décorative.
11. Jamais de dégradé violet-bleu, de carte dans une carte, d'émoji pour icône, de fenêtre de navigateur dessinée.
12. Le titre, la phrase et l'action du héros visibles à 1280 × 800 sans défiler.
13. Environ 80 mots par écran.
14. Un conteneur plafonné et centré : à 1920, les marges grandissent, pas la mesure.
15. Un tampon en tête du CSS qui consigne les décisions.
16. Passer le lint et corriger chaque `FAIL`.

### Le catalogue complet des tics

`references/gates.md` § 4 compte environ 75 règles en six familles. Les plus parlantes, regroupées :

| Famille | Tics refusés (numéro de règle, niveau) |
|---|---|
| **Couleur** | dégradé violet-bleu, violet-rose ou cyan sur sombre, texte en dégradé compris (2a, Floor) ; `#000` et `#fff` purs (7a, Floor) ; gris à chroma nul sur une page qui a une teinte (22) ; accent sur plus de 5 % de l'écran (23) ; halos, orbes floues, lueurs colorées (29) ; « le look nommé » : papier crème, serif à fort contraste, accent terracotta (65) ; la palette par défaut d'un framework, indigo-500 de Tailwind et consorts (74) |
| **Typographie** | Inter, Roboto, Open Sans, Poppins, Lato ou police système en titre (1) ; plus de trois familles (37) ; le mot accentué en couleur, graisse ou surlignage dans un titre (38iii) ; la mono « en costume » sur des libellés qui ne sont ni du code ni des mesures (64) ; le libellé en capitales espacées (67, Floor, règle maison) |
| **Structure** | le kit de cartes : trois colonnes égales d'icône au-dessus d'un titre, barre d'accent latérale (3) ; carte dans une carte (4, Floor) ; le gabarit héros + trois atouts + appel à l'action + pied de page (8) ; toutes les sections séparées pareil (9) ; espacement hors jetons (24a, Floor) ; la section maigre, sans masse (77) ; l'illustration dessinée en SVG (80) ; le cadre vide coloré à la place d'une image (81) ; la rangée de marques qui compte une quantité (82) ; la fermeture « inscrivez-vous à la newsletter » sur une page dont ce n'est pas le but (85) |
| **Rédaction et chrome** | mots creux (seamless, robust, empower, supercharge, elevate, effortless, unlock…), cadence « Pas une fonctionnalité. Une plateforme. », tirets cadratin et demi-cadratin, accroches de remplissage, second bouton passe-partout (« En savoir plus ») (19, Floor) ; le menu et le pied de page « IA » par réflexe (42) ; le **surtitre** sous toutes ses formes (54, Floor) ; la **ponctuation de gabarit** `A · B · C`, `Voir →`, pastilles décoratives (63, Floor) ; le texte décoratif : texte vertical, indice de défilement, badge `BETA` dans le héros (66) ; la page en fil de fer, pleine de cadres vides (68) ; l'écho, un même chiffre répété dans quatre sections (69) ; **le faux envoi** : un formulaire qui affiche « Envoyé » sans requête derrière (70, Floor) |
| **Mouvement** | rebond sur un état d'interface (12) ; anneau de focus qui apparaît en fondu (15, Floor) ; toast de célébration pour un effet déjà visible (16) ; défilement automatique sans pause (18, Floor) ; huit états par contrôle (26b) ; contenu caché au repos qui dépend du JS (62, Floor) |
| **Ressources et accès** | émoji pour icône (30a, Floor) ; deux bibliothèques d'icônes (30b) ; contraste sous 4,5:1 ou 3:1 (40, Floor) ; couleur ou police littérale hors jetons (48, Floor) ; libellé de bouton qui passe à la ligne (49a, Floor) |

Les vingt-six vérifications Finish (F1 à F26) couvrent les guillemets droits, les chiffres non tabulaires, deux boutons pleins côte à côte, l'icône dans une pastille colorée, la veuve en fin de paragraphe, les titres qui sautent un niveau, etc.

Chaque règle jugée a un paragraphe d'explication (« judged clauses »). Deux tests de lecture se retiennent :

- **Le test du surtitre** (54) : « Supprimez la ligne et relisez. Si l'on n'a perdu que le nom de ce qui suit, c'était un surtitre. » Le correctif n'est jamais la simple suppression : `references/craft.md` § 7 donne **douze autres façons d'ouvrir une section** (rien, un titre qui s'annonce lui-même, un filet, un numéro à grande échelle, une légende sous le contenu, un changement de papier…).
- **Le test de l'échange** (`craft.md` § 6) : un titre qui marcherait sur la page d'un concurrent est réécrit avec un nom que seul ce client a. Trois questions par ligne : peut-on se la représenter, pourrait-elle être fausse, ce client seul peut-il la dire ?

### Les règles positives

hallmark ne se contente pas d'interdire. `references/craft.md` chiffre tout ce qui peut l'être :

- **Typographie** : deux familles au plus (trois avec une « exception » qui n'a qu'un rôle), trois graisses au plus, échelle à 1,25 depuis un corps de 16 px, mesure de 45 à 75 caractères, interlignage 1,5 à 1,65, libellés dans la police du texte, un cran plus petits, en casse de phrase, sans espacement.
- **Couleur** : tout en OKLCH ; quatre couches (papier, encre, cinq à neuf neutres teintés vers la teinte d'ancrage, un accent avec son encre appariée) ; l'accent est un **signal, pas un remplissage** (moins de 5 % de l'écran) ; quatre postures déclarées (Retenue, Engagée, Palette pleine, Saturée).
- **Surfaces** : une « échelle des surfaces » (espace blanc, puis filet, puis puits teinté, puis carte), en grimpant des barreaux différents d'une jonction à l'autre ; une seule ombre ; un rayon par niveau, concentriques.
- **Mouvement** : `transform` et `opacity` seulement ; trois durées (120, 220, 420 ms) ; une seule apparition par page.
- **Rédaction** : budget de mots (titre de sept mots, sections de six, 450 mots visibles par page), boutons au verbe de l'action, erreurs qui disent quoi faire, pas de « Oups » ni de point d'exclamation.
- **Faits manquants** (`craft.md` § 8) : un fait que le client n'a pas donné devient un **emplacement à remplir** visible, jamais une valeur inventée.

### La méthode : une construction en sept étapes

`SKILL.md` § Flow :

0. **Pré-vol** : lire le projet avant de demander quoi que ce soit (polices, palette, framework, `design.md`).
1. **Demander une fois** : la matière (captures, photos, vrais chiffres), le public, l'action visée, le ton. « Clean and modern n'est pas un ton. » Les faits ne sont jamais inférés.
2. **Former la page** : inventaire *réel / images / absent*, puis le **métier** du visiteur (réserver, acheter, s'abonner…) lu dans `references/anatomy.md`, tiré d'une cinquantaine de vrais sites par catégorie. Une **signature** : la chose dont le visiteur se souviendra.
3. **Direction** : trois thèmes tirés au sort qui collent au prompt et diffèrent des dernières constructions, ou un design libre (`references/direction.md`).
4. **Charger** exactement les fichiers utiles, pas plus : « loading more is the largest avoidable cost ».
5. **Le bloc des choix**, récité une seule fois, fenêtre où l'utilisateur peut réorienter.
6. **Construire le héros d'abord**, le faire relire à froid, puis le reste.
7. **Balayer** : lint au rendu jusqu'à zéro `FAIL`, règles jugées, **relecture finale par un sous-agent sans contexte**, puis la demande de matière.

Deux relectures sans contexte (`references/review-hero.md`, `references/review-finish.md`) : le relecteur « ne sait pas pourquoi les choses sont ainsi » et « lit la page, pas l'intention ». Son premier mot décide (`recapture`, `rebuild`, `fix`, `ship`), au plus huit constats classés par coût. L'agent qui construit ne lit jamais ces consignes : « The thread that built the page is its weakest reviewer » (`gates.md` § 6).

Deux autres branches comptent pour Katalyx :

- **Écrans d'application** (`references/flow.md` § App screens) : les règles de page marketing s'effacent (pas de héros, pas de budget de mots, pas de photos). À la place : « la familiarité méritée », une famille de police souvent suffisante (une police système y est permise), échelle serrée de 1,125 à 1,2, contrôles de 32 à 40 px avec une cible de 44, **les tableaux avant les cartes**, **quatre états pour toute région qui charge** (chargement, vide, erreur, plein), l'état dans l'URL, le mouvement comme état et jamais comme décor, et une signature quand même : l'objet par lequel l'outil est connu, « pas une salutation au-dessus de quatre cartes de chiffres ».
- **Refonte** (`references/redesign.md`) : trois profondeurs qui ne se mélangent pas (refonte complète, restyle, polissage), un relevé de chaque lien, champ et gestionnaire avant de commencer, et un échec si l'un a disparu. Une marque choisie (logo, couleur, police nommée) est gardée ; un défaut de framework n'est pas une marque.

### La structure du skill

- **`SKILL.md`** (18 Ko) : le point d'entrée, avec le Floor recopié en entier, puis le parcours, puis une table de chargement.
- **`references/`** : un fichier par sujet, chargé à la demande (porte, artisanat, mise en page, images, anatomie, refonte, mode sombre, graphiques, polices, formats d'export…), plus 21 macrostructures et 50 thèmes. Chaque thème est **un matériau, pas un plan** : papier, encre, polices, filets, rayon, mouvement, voix ; jamais de contenu ni d'ordre de sections. Au plus 8 Ko, avec une image d'une page finie.
- **`scripts/`** : `sloplint.mjs` (230 Ko, sans dépendance) et `sloplint-render.mjs` pour le rendu ; `theme.mjs` pour tirer, générer les jetons et journaliser ; `capture.mjs` pour photographier le vrai produit ; un hook Claude Code optionnel qui passe le Floor à chaque écriture de fichier (`lint-hook.mjs`).
- **Une seule source pour les niveaux** : `gates.md` fait foi, `sloplint.mjs` en garde une copie (`TIERS`), et `refcheck.mjs` échoue en CI quand les deux divergent (`AGENTS.md`). Chaque règle statique a une page de test dans `scripts/fixtures/`.
- **Les numéros retirés ne sont jamais réemployés** (`gates.md` § 1), pour que les anciens tampons restent lisibles.
- **Un banc d'évaluation** (`eval/`) : huit briefs, dont un qui pousse à inventer des chiffres ; un juge visuel note six axes ; on mesure combien du skill survit en simple prompt.
- **La critique avant émission** (`gates.md` § 3) : avant le balayage, l'agent note son plan de 1 à 5 sur six axes (Philosophie, Hiérarchie, Exécution, Spécificité, Retenue, Variété) et révise tout ce qui est sous 3. La spécificité se juge à « pourrait-ce appartenir à un autre produit ? ».

## 2. Comparaison avec les tics « IA » de Kather

Kather a pris la mécanique de hallmark et l'a adaptée à un produit. `gouvernance/garde-fous.md` le dit : « On ne reprend pas le "trois Levées font un style maison" de hallmark : Victor juge à la relecture. »

| Point | hallmark | Kather |
|---|---|---|
| Niveaux | Floor, Reflex, Finish, Ledger | Floor, Reflex, Finish |
| Ce qui est Floor | correction, accessibilité, honnêteté, interdits, et quatre règles maison | accessibilité AA, honnêteté, Signatures, éléments Dépréciés, les huit tics |
| Levée | dans le tampon CSS ; raison ≥ 24 caractères, non recopiée ; trois levées = style maison | commentaire `biome-ignore` ou `// levée:` ; raison ≥ 24 caractères, non recopiée ; pas de « style maison » |
| Vérificateurs | lint statique, rendu navigateur à huit largeurs, jugement | lint (Biome/GritQL), test, capture, relecture |
| Relecteur sans contexte | deux (héros, fin), consignes que le constructeur ne lit pas | un, sur critères écrits |
| Variété | tirage au sort et journal, pour ne jamais refaire la même page | aucune : la cohérence est le but |
| Thèmes | cinquante matériaux | une identité, les Signatures |

**Les huit tics de Kather, face à hallmark :**

| Tic Kather | Règle hallmark |
|---|---|
| 1. Surtitres en petites capitales espacées | 54 (surtitre) et 67 (capitales espacées) |
| 2. Mot accentué en couleur ou en dégradé dans un titre | 38iii, 38i, 2b |
| 3. Séparateurs `A · B · C` et flèches collées | 63 |
| 4. Dégradés décoratifs, violets surtout, et halos | 2a, 2b, 29 |
| 5. Kit de cartes uniformes, carte dans une carte | 3, 4, F7 |
| 6. Émojis pour icônes, barre d'accent latérale | 30a, 3 |
| 7. Fondu à l'apparition de chaque bloc | 62, `craft.md` § 5 (une seule apparition par page) |
| 8. Rédaction creuse, points d'exclamation | 19, `craft.md` § 6 |

Kather ne prend pas, chez hallmark :

- **l'honnêteté au-delà de l'état de succès** : Kather a `etat-invente` (chiffre, témoignage, succès inventés), mais pas le mur de logos, le faux produit dessiné (84) ni le « faux envoi » détaillé ;
- **les tics de structure de page** (gabarit héros + trois cartes, fermeture par newsletter, section maigre, page en fil de fer) : normal pour une app, utile pour katalyx.fr ;
- **les tics de couleur** au-delà du dégradé : `#000` et `#fff` purs, gris à chroma nul, palette par défaut du framework, accent au-delà de 5 %, le « look nommé » crème + serif + terracotta ;
- **les tics de police** : la liste des polices « bannies par défaut » et « saturées », et la mono en costume (Kather l'a, en `mono-decoratif`) ;
- **le budget de mots par écran**, Floor chez hallmark ;
- **le tiret** : hallmark interdit cadratin et demi-cadratin ; Kather s'en sert dans sa propre syntaxe de Levée.

Kather a, en plus de hallmark :

- des **Signatures** (la Facette, l'Extrusion) en Floor : ce que l'identité *doit* porter, pas seulement ce qu'elle refuse ;
- des règles de **Composants** en Floor (`bouton-brut`, `champ-brut`…), possibles parce qu'il y a une bibliothèque ;
- l'**Accent sur liste fermée**, le natif (le Compagnon), les e-mails.

## 3. Ce qui se transpose au design system Katalyx

### Au Socle

- **La mécanique Floor / Reflex / Finish, la Levée et le relecteur sans contexte**, telles que Kather les a déjà adaptées. Rien à réinventer : reprendre la forme de `regles.md`.
- **Un catalogue de tics en Floor**, commun aux deux Déclinaisons. Base proposée : les huit de Kather, plus cinq que hallmark a et Kather non :
  - le chiffre, le témoignage, le logo client et l'envoi **inventés** (46a, 70), essentiels pour des propositions et des mémos qui citent des chiffres ;
  - la **palette par défaut d'un framework** (74) ;
  - le **noir et le blanc purs** (7a) ;
  - la **mono décorative** (64) ;
  - le **texte décoratif** : badges, indices de défilement, texte vertical (66).
- **Le test du surtitre et les douze façons d'ouvrir une section** (`craft.md` § 7) : ils remplacent un interdit par des alternatives. À recopier dans la fiche de Typographie ou de Rédaction.
- **Le test de l'échange et les trois questions par ligne** (`craft.md` § 6) pour la Rédaction du Socle.
- **La règle des faits manquants** : un emplacement visible, jamais une valeur inventée. Elle sert aussi bien à un devis qu'à un écran vide.
- **L'accent comme signal, pas comme remplissage**, avec un plafond chiffré. Pour un orange aussi vif que `#E85431`, c'est la règle qui évite la page orange.
- **Les neutres teintés vers la teinte d'ancrage** et jamais de `#000` ni de `#fff` purs. Aujourd'hui le papier du site, `#f2f2f2`, a une chroma nulle.
- **Deux familles de police au plus**, une exception à un seul rôle, trois graisses au plus. Avec quatre familles qui coexistent ([état des lieux](etat-des-lieux.md)), c'est un critère de choix.
- **Une seule source pour les règles**, que le lint lit, avec un test qui échoue quand les deux divergent, et des pages de test par règle.
- **Le mode sombre dérivé, jamais inversé** (`references/dark-mode.md`) : chaque jeton recalculé, la teinte ne bouge pas, les contrastes tiennent dans les deux modes. Utile au point « thème sombre » encore ouvert sur la carte.
- **Les graphiques** (`references/data-viz.md`) : la forme avant le dessin, jamais de camembert ni de jauge, une seule série en accent, un seul axe des ordonnées. Valable pour les mémos comme pour les tableaux de bord.

### À Éditorial

- **Les tics de structure de page** pour katalyx.fr : pas de gabarit héros + trois atouts + appel à l'action, pas de fermeture par newsletter, un métier par page (pour Katalyx : prendre rendez-vous, demander un devis) placé là où il sert, la preuve sous sa forme métier plutôt qu'une bande de chiffres.
- **Le budget de mots** et la règle « une idée par écran » pour le site et les **présentations**. Une slide est un écran ; hallmark ne parle pas de slides, mais la règle s'y applique telle quelle.
- **La signature** : chaque page ou document a une chose dont on se souvient, la chose réelle la plus forte (une capture du vrai produit livré, un chiffre du client).
- **Montrer, ne pas décrire** : la capture du vrai produit plutôt qu'une maquette dessinée, une photo plutôt qu'une illustration, un chiffre en grand plutôt qu'une rangée de pictogrammes (80 à 84).
- **Le relevé avant refonte** (`redesign.md`) : relever liens, formulaires et gestionnaires avant de refaire katalyx.fr, et échouer si l'un manque.

### À Produit

- **La branche « écrans d'application »** presque entière : familiarité méritée, densité, tableaux avant cartes, quatre états par région de données, état dans l'URL, mouvement comme état, chiffres tabulaires sans tuile d'icône ni flèche de tendance inventée, une signature d'outil plutôt qu'un tableau de bord générique. C'est déjà l'esprit de « Dense et calme » chez Kather.
- **Les huit états par contrôle** (`references/interaction-and-states.md`) et la recette des champs (bordure constante, anneau en `outline`, désactivé sur trois canaux).
- **La correspondance des jetons vers Tailwind v4 et shadcn** (`references/export-formats.md`), avec deux pièges nommés : ne jamais créer de `--spacing-<nom>` (Tailwind s'en sert pour `max-w-*`), et neuf noms que Tailwind possède déjà (`--text-xs`… `--ease-*`).

## 4. Ce qui ne se transpose pas

- **Le tirage au sort, les cinquante thèmes, le journal et la règle de variété.** Ils servent à ce que deux pages ne se ressemblent pas. Un design system veut qu'elles se ressemblent. hallmark lui-même inverse la règle quand un `design.md` existe, et sa feuille de route met la « cohérence multipage » en chantier à venir (`ROADMAP.md`).
- **Le parcours de construction** (questions, bloc des choix, héros d'abord, tampon CSS) : il est fait pour une page neuve d'un client inconnu. Katalyx connaît sa marque ; son agent charge des fiches, il ne choisit pas une direction.
- **Les règles maison les plus radicales, à prendre comme Reflex et non Floor** pour Éditorial : un mémo d'analyse, un programme de formation ou une proposition sont faits pour être lus. Le budget de 80 mots par écran et 450 par page n'a pas de sens pour eux. hallmark l'admet pour ses formes « Long Document » et « Letter », exemptées de certaines règles.
- **Les seuils en pixels de landing page** (héros à 1280 × 800, sections espacées de 120 px, titres de section d'au moins 40 px) : rien pour l'A4, le 16:9, Flutter ou un e-mail.
- **La règle de copie anglaise telle quelle** : les mots creux sont anglais, l'interdiction des tirets vient de la typographie anglaise. En français, le cadratin a ses emplois (incise, dialogue) et la typographie demande guillemets « », espaces insécables avant `: ; ! ?` et après «. La liste française est à écrire ; Kather en a le début (« Découvrez », « en toute simplicité », « fluide », « puissant »).
- **La bibliothèque de photos et les illustrations interdites** : hallmark bannit l'illustration dessinée au-delà de la taille d'une icône (80). Katalyx peut vouloir une illustration de marque ; c'est une décision d'identité, pas un tic.
- **L'outillage** : `sloplint` est un lint maison de 230 Ko, en Node, pour du HTML et du CSS. Katalyx a des projets Next/Tailwind (où Kather a choisi Biome et GritQL) et des apps Flutter (où rien de hallmark ne s'applique). On reprend le principe « statique + rendu + jugement », pas l'outil.

## 5. Ce que hallmark dit de l'existant Katalyx

Comptes bruts au `grep` (commentaires et contenus compris, donc indicatifs) dans `src/` :

| Support | `uppercase` | `tracking-wide*` | `·` | `→` | `—` | `gradient` |
|---|---|---|---|---|---|---|
| katalyx-site | 22 | 9 | 756 | 79 | 561 | 63 |
| kstart | 15 | 16 | 67 | 63 | 322 | 1 |
| parkour | 38 | 38 | 44 | 60 | 111 | 0 |

Les mémos d'analyse (`analyses/Katalyx_*.html`) ont chacun de 13 à 47 lignes avec des capitales, de l'espacement de lettres, des points médians ou des flèches.

Face aux règles de hallmark :

- **Polices** : DM Sans (SaaS) et Inter (formations) sont « bannis par défaut » (`references/fonts.md`). Geist (katamdiag) et Instrument Serif (importé par le site) sont « saturés ». Bricolage Grotesque, la police de titre du site et des mémos, est celle du thème « Editorial » de hallmark : choisie, pas bannie, mais déjà vue.
- **Couleur** : l'orange `#E85431` vaut `oklch(64 % 0,19 34,5)`. Sa teinte tombe dans la bande « terracotta » de la porte 65 (15° à 55°). Le look généré n'apparaît qu'avec les deux autres axes (papier crème et serif à fort contraste) : Katalyx l'évite tant que son papier reste froid ou neutre et son titre en grotesque. Le beige secondaire de la charte, `#F4E3D7` (L 92,6, teinte 57,7°), est à la lisière de la bande « crème » (55° à 105°) : à surveiller.
- **katamdiag** : ses accents néon cyan, violet et rose sur fond sombre sont exactement la porte 2a (Floor).
- **Couleurs d'état de la charte** : celles de Material par défaut. C'est l'équivalent de la porte 74 (palette par défaut d'un framework).
- **Papier `#f2f2f2`** : chroma nulle, à teinter vers l'orange selon `craft.md` § 2.

## Sources

Dans le dépôt [Nutlope/hallmark](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92) :

- [`README.md`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/README.md), [`ROADMAP.md`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/ROADMAP.md), [`AGENTS.md`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/AGENTS.md), [`eval/README.md`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/eval/README.md)
- [`skills/hallmark/SKILL.md`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/SKILL.md)
- Dans [`skills/hallmark/references/`](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/references) : `gates.md`, `craft.md`, `flow.md`, `direction.md`, `design-md.md`, `brand-truth.md`, `fonts.md`, `export-formats.md`, `dark-mode.md`, `data-viz.md`, `redesign.md`, `anatomy.md`, `interaction-and-states.md`, `review-hero.md`, `review-finish.md`, `themes/README.md`, `themes/editorial.md`
- [`skills/hallmark/scripts/lint-hook.mjs`](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/scripts/lint-hook.mjs) (lu, pas exécuté)

Dans Kather (`kather/docs/design-system/`) : `principes/tics-ia.md`, `principes/principes.md`, `regles.md`, `gouvernance/garde-fous.md`, `README.md`.

Dans Katalyx : [l'état des lieux](etat-des-lieux.md), et le `grep` ci-dessus sur `katalyx-site/src`, `kstart/src`, `parkour/src` et `analyses/`.
