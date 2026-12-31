# Règles du Socle

Les règles qui valent pour tout Support Katalyx, quelle que soit sa Déclinaison. Chacune a un identifiant stable, un niveau, un ou plusieurs vérificateurs, un énoncé et sa source. Un garde-fou qui échoue donne l'identifiant de sa règle : on la retrouve ici, ou dans `editorial/regles.md` ou `produit/regles.md`, en cherchant ce nom.

Ce fichier reprend le catalogue de tics du [rapport hallmark](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/research/hallmark.md) (`docs/research/hallmark.md`), limité à ce qui vaut pour Katalyx, et y ajoute les tics nommés par les ADR. Les numéros hallmark (`hallmark 2a`) sont ceux de `skills/hallmark/references/gates.md` du dépôt [Nutlope/hallmark](https://github.com/Nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92). Les ADR sont dans [docs/adr/](https://github.com/KatalyxOrg/katalyx-design/tree/main/docs/adr).

### Lire ce fichier

- **Niveaux** (voir le [glossaire](https://github.com/KatalyxOrg/katalyx-design/blob/main/GLOSSARY.md)) :
  - **Floor** : l'accessibilité WCAG 2.2 AA, l'honnêteté, les Signatures, l'emploi d'un élément Déprécié, et une règle de style seulement si elle n'a aucune exception légitime (ADR 0021). Une règle Floor bloque, et **aucune Levée ne l'autorise**.
  - **Reflex** : un bon défaut qui a de vraies exceptions. Il bloque, sauf Levée.
  - **Finish** : du soin. Il ne bloque jamais, et aucun automate ne le vérifie.
- **Vérificateurs**, un ou plusieurs par règle, séparés par une virgule :
  - `lint` : un plugin GritQL que `katalyx-design verifier` lance dans un Support (ADR 0015) ;
  - `test` : un test du dépôt katalyx-design (chaîne des jetons, Composants, e-mails, doc) ;
  - `katalyx-doc` : une des treize vérifications de la commande qui rend les documents Éditoriaux (ADR 0010) ;
  - `capture` : jugée sur une Planche ;
  - `relecture` : jugée par le relecteur sans contexte, puis par Victor.

  Une règle n'annonce que les vérificateurs qui la jugeront en v1. Une règle jugée à la relecture qui gagne un plugin passe à `lint` sans changer d'identifiant.
- **Identifiant** : en français ASCII, en minuscules et tirets, unique dans les trois `regles.md` du design system. Le plugin ou la vérification qui juge la règle porte le même nom. Un identifiant n'est **jamais renommé ni réemployé** : une règle retirée garde sa ligne, avec « Retirée » en tête de son énoncé.
- **Source** : l'ADR, le numéro hallmark, ou la Fiche qui a décidé la règle.

### Où vivent les règles

- **Ici** : ce qui vaut pour les deux Déclinaisons. Une règle propre à une Déclinaison vit dans son `regles.md` ; une Déclinaison ne redéfinit jamais une règle du Socle.
- **Dans une Fiche** : une règle propre à une Fondation, à un Composant ou à un Modèle, quand elle ne se juge qu'à la relecture. Une règle de Fiche vérifiée par un automate a sa ligne dans un `regles.md`, et la Fiche la cite par son identifiant.
- **Les valeurs** (crans, tailles, durées) sont dans les Fiches de Fondation, jamais ici : une règle dit seulement qu'il faut passer par leurs jetons.

### Quand une règle bloque

- **Une règle Floor** ne se contourne pas : l'Agent s'arrête et le signale.
- **Une Levée** ne vise qu'une règle Reflex : `biome-ignore lint/plugin/<identifiant>: <raison>` pour une règle vérifiée par lint, `// levée: <identifiant> — <raison>` (ou `/* … */` en CSS) à côté du code pour une règle jugée à la relecture. La raison fait au moins 24 caractères et ne recopie pas celle d'une autre Levée (ADR 0015).
- **Le Cliquet** d'un Support qui migre peut compter des infractions Floor existantes ; aucune ne peut y entrer ensuite.

### Qui lit quoi

- **L'Agent** a les sections Floor des trois fichiers sous les yeux : le skill `design-system` les recopie telles quelles.
- **Le relecteur sans contexte** reçoit les règles Reflex et Finish, et les règles Floor dont le vérificateur est `relecture` ou `capture`.

## Floor

Ces règles bloquent, et aucune Levée ne les autorise. Quand l'une d'elles bloque, s'arrêter et le signaler.

### Accessibilité

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `contraste-des-paires` | Floor | test | Chaque rôle de couleur déclare ses paires de contraste, aplats compris, calculées en WCAG 2 dans chaque permutation émise : 4,5:1 pour un texte, 3:1 pour un élément non textuel. Une paire sous son seuil fait échouer `pnpm design:tokens`. Une paire non déclarée ne se pose pas (voir [Couleur](fondations/couleur.md#accessibilité)). | ADR 0012 ; hallmark 40 |
| `cible-trop-petite` | Floor | test | Tout élément interactif fait au moins 24 × 24 px, par son dessin ou par une zone élargie. WCAG 2.5.8. | ADR 0012 ; [Accessibilité](fondations/accessibilite.md) |
| `anneau-de-focus` | Floor | relecture | Tout élément interactif a un focus visible, instantané (jamais en fondu), tracé par les jetons de focus : jamais `outline: none` sans remplacement. WCAG 2.4.7, 2.4.11. | ADR 0012 ; hallmark 6, 15 |
| `bouton-icone-sans-nom` | Floor | lint | Un bouton fait d'une seule icône porte un nom accessible, verbe et objet (« Fermer la fiche »). | ADR 0012, 0015 |
| `icone-decorative` | Floor | relecture | Une icône est décorative (`aria-hidden`) : le nom accessible est porté par le contrôle qui la contient, jamais par l'icône. | ADR 0012 |
| `sens-par-la-couleur-seule` | Floor | relecture | Aucun sens n'est porté par la couleur seule : une forme ou un texte le double (le Statut est un carré suivi d'un libellé). WCAG 1.4.1. | ADR 0005, 0012 |
| `alt-manquant` | Floor | katalyx-doc, test | Une image porte un `alt` (vide si elle est décorative), un schéma un nom accessible. WCAG 1.1.1. | ADR 0010 (vérification 9), 0012 |
| `lang-manquante` | Floor | katalyx-doc, test | Un document ou une page déclare sa langue (`lang="fr"`), et un passage dans une autre langue la sienne. WCAG 3.1.1, 3.1.2. | ADR 0010 (vérification 10), 0012 |
| `mouvement-reduit-ignore` | Floor | relecture | Toute animation suit le réglage du mouvement réduit : transition instantanée, ou fondu d'opacité de durée `rapide` au plus. WCAG 2.3.3. | ADR 0012 ; hallmark 7 |
| `defilement-automatique` | Floor | relecture | Rien ne défile, ne clignote ni ne change seul sans pause possible. WCAG 2.2.2. | ADR 0012 ; hallmark 18 |
| `contenu-cache-sans-js` | Floor | relecture | Le contenu est visible sans JavaScript : un détail replié, un onglet ou une frise en direct s'impriment dépliés. | ADR 0016 ; hallmark 7, 62 |

### Honnêteté

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `rien-d-invente` | Floor | relecture | Rien d'inventé dans un Support publié ou remis à un client : ni chiffre, ni témoignage, ni logo de client, ni nombre de cas, ni photo de personne générée par IA. Un fait manquant est un emplacement visible (`[À compléter]`), jamais une valeur inventée. | ADR 0001 ; hallmark 8, 46a |
| `envoi-simule` | Floor | relecture | Aucun état de succès sans l'action qui le justifie : un formulaire n'affiche « Envoyé » qu'après la réponse du serveur. | hallmark 70 |

### Signatures

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `logo-deforme` | Floor | relecture | Le logo se pose tel que livré par le paquet : ni incliné, ni déformé, ni recoloré, ni détouré, ni rendu transparent, ni posé dans une boîte, ni réduit au mot seul, ni recomposé. Voir [Logo](fondations/logo.md#règles). | ADR 0002 ; charte p. 9 |
| `logo-trop-petit` | Floor | relecture | Le logotype fait au moins 140 px de large, le symbole 32 px. | ADR 0002 ; charte p. 8 |
| `logo-sans-zone` | Floor | relecture | Le logo garde sa zone de protection (×1,618) libre de tout texte et de tout trait. | ADR 0002 ; charte p. 7 |
| `orange-en-texte` | Floor | relecture | L'orange `#E85431` ne se pose jamais en texte sur un fond clair (3,6:1) : le texte orange prend `couleur.orange.texte-clair` (ou `texte-sombre` sur un fond sombre). | ADR 0002 |
| `texte-sur-orange` | Floor | test | Le texte posé sur l'orange est l'encre `#161110` (5,1:1), jamais le blanc (3,7:1) : le rôle `sur-accent` le porte, et sa paire est calculée. | ADR 0005, 0013 |
| `orange-en-statut` | Floor | lint | L'orange est réservé à l'action principale, à la sélection, au focus (Produit), aux emplois que nomme `aplat-orange-diapo` (Éditorial) : il ne marque jamais un statut, une étape en cours ni un état. Le lint prend une table de statuts, une condition sur un statut dont une branche est une classe orange, et un Statut orange ; `accent-texte`, le texte orange d'un lien, n'est pas une couleur de statut. | ADR 0005, 0013, 0015, 0016, 0021 |
| `temps-fort-unique` | Floor | relecture | Un document A4 et une page web ont un Temps fort au plus : la couverture, le footer du site. Dans une présentation, le X en pleines formes peut revenir à chaque partie, sur les pages que nomme `motif-hors-place`. Produit n'a aucun Temps fort. | ADR 0001, 0016, 0021 ; #92 ; glossaire |
| `noir-ou-blanc-purs` | Floor | test | La source des jetons ne contient ni `#000000` ni `#ffffff` : la rampe est teintée vers l'orange. Les fichiers du logo gardent leurs couleurs (voir [Logo](fondations/logo.md#rôle)). | ADR 0002 ; hallmark 7a |
| `police-hors-design-system` | Floor | lint, katalyx-doc | Aucune police hors des trois du Socle (Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono), qui viennent du paquet : ni `next/font/google`, ni `@fontsource`, ni `font-family` en dur, ni police système (sauf dans un e-mail). | ADR 0002, 0006, 0010, 0015 ; hallmark 1 |
| `couleur-en-dur` | Floor | lint | Aucune couleur hors des jetons de rôle : ni hex, ni `rgb()`, ni valeur arbitraire `bg-[#…]`, ni classe de couleur que le pont ne définit pas (la palette par défaut d'un framework, indigo-500 ou Material, les couleurs secondaires de l'ancienne charte). Un `fill` ou un `stroke` dans un `<mask>` ou un `<clipPath>` SVG passe : il dit quelle partie du dessin est visible, pas une couleur affichée. | ADR 0002, 0015 ; hallmark 48, 74 |

### Tics

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `degrade-ou-halo` | Floor | lint | Ni dégradé (violet-bleu, violet-rose, cyan sur sombre, texte en dégradé), ni halo, ni néon, ni orbe floue, ni lueur colorée. Seule exception nommée, écrite dans la règle elle-même : le halo et le grain du footer de katalyx.fr, son Temps fort. | ADR 0001, 0015 ; hallmark 2a, 29 |
| `imagerie-ia` | Floor | relecture | Aucune imagerie de l'IA : ni cerveau, ni robot, ni étincelle, ni circuit. L'IA se montre par ses résultats. | ADR 0001 |
| `look-creme-serif-orange` | Floor | relecture | Pas le « look » papier crème, serif à fort contraste et accent terracotta : le papier reste quasi neutre et le couple typographique est sans serif. | ADR 0002, 0004 ; hallmark 65 |
| `mono-decorative` | Floor | relecture | JetBrains Mono ne sert qu'au code et aux identifiants : jamais pour un libellé, un surtitre ou des chiffres (ceux-ci sont en Schibsted Grotesk tabulaire). | ADR 0002, 0005 ; hallmark 64 |
| `capitales-espacees` | Floor | relecture | Aucun libellé en capitales espacées ni en petites capitales. Un surtitre reste permis (le Composant Éditorial Surtitre), en casse normale. | hallmark 54, 67 |
| `carte-dans-une-carte` | Floor | relecture | Aucune carte dans une carte : un bloc détaché de son fond n'en contient pas un autre du même genre. Un bloc qui en recouvre un autre, posé devant lui, n'est pas dedans. | ADR 0004, 0013, 0021 ; hallmark 4 |
| `emoji-comme-icone` | Floor | lint | Aucun émoji en guise d'icône : une icône vient de Lucide. | ADR 0012, 0015 ; hallmark 30a |

### Rédaction

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `typographie-francaise` | Floor | lint, katalyx-doc | Typographie française : espace insécable avant « ; : ! ? », guillemets « » avec espaces insécables, jamais de guillemets droits ni anglais ; dans un document, espace insécable entre les milliers, avant un symbole (« 1 800 € ») et autour d'une unité de temps (« 4 h 30 », « 2 jours », « 90 j »), et un jalon sans espace (« J+30 »). Hors code et hors texte dans une autre langue : le lint ne lit que le texte affiché (texte JSX, props de texte, premier argument de `toast()` et des fonctions de texte et de citation déclarées dans `katalyx-design.json`), jamais le code d'un `${…}` dans un gabarit littéral, ni une entité HTML (`&lt;`). Voir [Rédaction](fondations/redaction.md#typographie-française). | ADR 0010, 0012, 0015 |
| `point-median` | Floor | lint, katalyx-doc | Aucun point médian (U+00B7) : ni écriture inclusive abrégée, ni séparateur de gabarit, sur le web comme dans un document (« Agents IA · Marseille »). Voir [Rédaction](fondations/redaction.md#le-titre-dune-page-web) pour l'écrire autrement. Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](fondations/redaction.md#citer)) : le lint lit le texte affiché comme `typographie-francaise` ; le `<title>` et les métadonnées, hors JSX, restent à la relecture. | ADR 0012 ; hallmark 63 ; #112 |
| `mots-creux` | Floor | lint, katalyx-doc | Aucun mot de la liste fermée des mots creux et du registre IA, tenue dans [Rédaction](fondations/redaction.md#mots-creux-et-registre-ia). Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](fondations/redaction.md#citer)). | ADR 0010, 0012, 0015 ; hallmark 19 |

### E-mails

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `pixel-de-suivi` | Floor | test | Un e-mail transactionnel n'a aucun pixel de suivi ni lien traqué. | ADR 0012 |
| `email-police-web` | Floor | test | Un e-mail n'emploie que les polices du système, jamais une police web : c'est l'exception nommée à la Signature typographique. | ADR 0001, 0012 |

## Reflex

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `registre` | Reflex | relecture | On vouvoie partout ; le tutoiement est réservé aux documents internes de `katalyx-doc` (atelier, préparation). Katalyx écrit « nous », jamais « je ». | ADR 0012 |
| `cadence-creuse` | Reflex | relecture | Pas de cadence du registre IA (« Pas une fonctionnalité. Une plateforme. »), qui ne se détecte pas par un mot : c'est la relecture qui la juge, à part de `mots-creux`. | hallmark 19 ; #26 (RED-2) |
| `exclamation` | Reflex | lint | Pas de point d'exclamation dans un texte d'interface. Un texte cité garde les siens ([Rédaction](fondations/redaction.md#citer)). | ADR 0012, 0015 |
| `titre-colore` | Reflex | relecture | Aucun mot d'un titre mis en valeur par la couleur, l'italique, la graisse ou un surlignage. | ADR 0021 ; hallmark 3, 38iii |
| `kit-de-cartes` | Reflex | relecture | Pas de rangée de cartes égales faites d'une icône au-dessus d'un titre : la hiérarchie passe par l'Aplat, la table et la grille sans cadre. Une carte dans une carte relève de `carte-dans-une-carte`. | ADR 0004, 0013, 0021 ; hallmark 3 |
| `icone-sur-pastille` | Reflex | lint | Aucune icône posée sur une pastille orange clair (ronde ou carrée). | ADR 0013, 0015, 0021 ; hallmark F (« icône dans une pastille colorée ») |
| `fleche-de-gabarit` | Reflex | relecture | Pas de flèche d'action : ni flèche collée à un libellé (« Voir → », « Contactez-nous → »), ni icône `ArrowRight` dans un lien ou un bouton Éditorial ; un lien se nomme par ce qu'il ouvre. La flèche de suite, qui dit un ordre de A à B, est permise dans une frise ou un parcours, avec une espace insécable avant (« Jour 1 → Jour 2 ») ; dans une phrase, on écrit « de A à B ». Ni puce en « → » (une liste est une liste à puces), ni chaîne de métadonnées en séparateurs (`A / B / C`, et le point médian, que `point-median` refuse). | hallmark 10, 63 ; #113 ; ADR 0021 |
| `fondu-d-apparition` | Reflex | relecture | Aucun bloc qui apparaît en fondu ou en glissant à son entrée dans l'écran : le contenu est là. | [Mouvement](fondations/mouvement.md) ; ADR 0021 ; aucune porte hallmark, qui admet une apparition par page (`craft.md`) |
| `rayon-en-dur` | Reflex | lint | Un rayon prend le rôle `rayon` de sa Déclinaison : ni valeur littérale, ni classe de rayon hors du pont. Une forme réellement ronde (Portrait, point, barre de progression, pastille de compteur) passe en `rounded-full`, que le relecteur juge (voir [Rayon](fondations/rayon.md#règles)). | ADR 0002, 0015 |
| `espacement-en-dur` | Reflex | relecture | Une marge, un écart ou un retrait prend un cran `espace-*` ; 1 à 3 px ne sont pas des espacements (ils vivent dans le trait et le focus). | ADR 0015 ; hallmark 24a |
| `orange-plafond` | Reflex | relecture | L'orange est un signal, pas un fond. Dans Produit et sur le `web`, il couvre moins de 5 % de la surface d'un écran ou d'une page. Dans un document d'Éditorial (`écran`, `A4`, `diapo`), la liste fermée d'`aplat-orange-diapo` remplace le plafond : elle nomme les trois endroits où l'orange couvre une grande surface. | ADR 0005, 0021 ; hallmark 23 |
| `icones-hors-lucide` | Reflex | relecture | Un seul jeu d'icônes, Lucide, pris tel quel. | ADR 0012 ; hallmark 30b |
| `transition-hors-liste` | Reflex | relecture | Une transition ne porte que `transform` et `opacity`, avec un jeton de durée et de courbe : jamais `transition: all`, jamais `width`, `height`, `top` ni `left`. | hallmark 10a ; [Mouvement](fondations/mouvement.md) |
| `rebond` | Reflex | relecture | Pas de rebond ni de dépassement sur un état d'interface. | hallmark 12 |
| `email-hors-gabarit` | Reflex | relecture | Un e-mail transactionnel passe par le gabarit du paquet (`@katalyx/design/email`) ; un e-mail commercial envoyé un à un reste en texte brut. | ADR 0012 |

## Finish

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `chiffres-tabulaires` | Finish | relecture | Les chiffres d'une colonne ou d'un compteur sont tabulaires ; ceux d'une phrase ne le sont pas. | ADR 0005 |
| `deux-boutons-pleins` | Finish | relecture | Deux boutons pleins ne se côtoient pas : une seule action principale par vue. | hallmark F |
| `veuve` | Finish | relecture | Pas de mot seul sur la dernière ligne d'un paragraphe court ou d'un titre. | hallmark F |
| `niveaux-de-titre` | Finish | relecture | Les titres ne sautent pas de niveau (un `h2` suit un `h1`). | hallmark F |
