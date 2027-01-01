---
name: design-system
description: "Applique le design system Katalyx à toute tâche qui touche l'identité d'un Support (écran d'un SaaS, page de katalyx.fr, document, e-mail, texte d'interface, couleur, police, icône, logo) : quoi charger selon le Support, le Floor qui bloque, la commande design:check et le relecteur. À charger avant d'écrire ou de modifier un écran, un Composant, un document, un texte d'interface, un jeton, une icône ou une animation."
version: 3.2.0
---

<!--
Les trois sections Floor ci-dessous sont la copie exacte des sections « ## Floor » de
doc/socle/regles.md, doc/editorial/regles.md et doc/produit/regles.md, leurs liens écrits depuis ce
dossier : un test du dépôt katalyx-design (coherence/floor.ts) échoue si elles divergent. Ne jamais
les éditer ici : éditer docs/design-system/<partie>/regles.md dans katalyx-design, puis recopier.
La version ci-dessus est celle de @katalyx/design, que `pnpm release` aligne.
-->

# Design system Katalyx

Le design system dit ce qui fait qu'un document, une page ou un écran se reconnaît comme Katalyx : un **Socle** commun et deux **Déclinaisons**, Éditorial (katalyx.fr, les documents) et Produit (les SaaS, les apps Flutter). Ce skill embarque sa doc dans [`doc/`](doc/README.md), à la version du paquet `@katalyx/design` du Support : il dit quoi y charger, ce qui bloque, et comment vérifier.

## Avant d'écrire

- **Ne jamais choisir une couleur, une police, une taille, un espacement, un rayon, une ombre ou une durée soi-même** : prendre un Composant du paquet, et à défaut un rôle de la Déclinaison (`--k-<rôle>`, ou sa classe Tailwind `bg-fond`, `text-texte-secondaire`, `rounded-k`).
- **Savoir sa Déclinaison** : elle est écrite dans `katalyx-design.json`, à la racine du Support. Ne charger que le Socle et elle.
- **Lire le statut** d'une Fiche : **Brouillon** veut dire que ses valeurs peuvent changer ; **Spécifiée**, que la Fiche est complète mais le code peut manquer ; seule **Prête** garantit un Composant utilisable tel quel.
- **Un fait manquant** s'écrit `[À compléter]`, jamais une valeur plausible : rien n'est inventé.

## Quoi charger

Charger seulement ce que la tâche demande. Les chemins partent du dossier de ce skill.

| Support | Déclinaison | Charger d'abord |
|---|---|---|
| Un SaaS (écran, formulaire, liste) | Produit | [règles du Socle](doc/socle/regles.md), [règles de Produit](doc/produit/regles.md), puis `doc/produit/inventaire.md` et les Fiches des Composants employés dans `doc/produit/composants/` |
| Une app Flutter | Produit | idem ; le paquet Dart n'existe pas encore, appliquer les Fiches à la main |
| katalyx.fr, ou tout Support Éditorial web | Éditorial | [règles du Socle](doc/socle/regles.md), [règles d'Éditorial](doc/editorial/regles.md), puis `doc/editorial/inventaire.md`, les Fiches au rendu `web` employées dans `doc/editorial/composants/` et `doc/editorial/modeles/` (leur rubrique « Écran étroit » dit ce qui change sous 48 rem), et la section [Éditorial sur le web](#éditorial-sur-le-web) ci-dessous |
| Un document (mémo, proposition, programme, présentation) | Éditorial | le skill `katalyx-doc`, qui rend le document ; ce skill pour une règle ou une Fiche |
| Un document, pour la place de l'orange, du X, du Pierre, de l'ombre et du Disque | Éditorial | [Où va quoi](doc/editorial/regles.md#où-va-quoi) |
| Une page web, pour la même question | Éditorial | [Où va quoi, sur le web](doc/editorial/regles.md#où-va-quoi-sur-le-web) |
| Un e-mail transactionnel | Socle | [E-mails](doc/socle/fondations/e-mails.md) |

| Tâche | Charger |
|---|---|
| Couleur, orange, contraste | [Couleur](doc/socle/fondations/couleur.md) |
| Police, taille, titre | [Typographie](doc/socle/fondations/typographie.md) |
| Marge, écart, hauteur de contrôle | [Espacement](doc/socle/fondations/espacement.md) |
| Arrondi | [Rayon](doc/socle/fondations/rayon.md) |
| Ombre, superposition, voile | [Élévation](doc/socle/fondations/elevation.md) |
| Animation, transition | [Mouvement](doc/socle/fondations/mouvement.md) |
| Logo | [Logo](doc/socle/fondations/logo.md) |
| Icône | [Icônes](doc/socle/fondations/icones.md) |
| Illustration | [Illustrations](doc/socle/fondations/illustrations.md) |
| Texte d'interface ou de document | [Rédaction](doc/socle/fondations/redaction.md) |
| Focus, clavier, lecteur d'écran, cible | [Accessibilité](doc/socle/fondations/accessibilite.md) |
| Il manque un Composant ou une variante | [le README de la doc](doc/README.md#statuts), puis le gabarit de la Déclinaison |
| Relecture avant PR | [relecteur.md](relecteur.md) |

Pour une règle qui échoue, chercher son identifiant dans les trois `regles.md` : il est unique dans tout le design system.

## Éditorial sur le web

Un Support Éditorial web (katalyx.fr) n'a pas de Composants React : il code ses Composants à partir des Fiches, avec des classes Tailwind sur le pont (ADR 0016, 0017).

- **Importer une seule feuille** : `@import "@katalyx/design/tailwind-editorial.css";`. Elle porte Tailwind, `editorial-web.css` (les rôles, les woff2 en `swap`, la base de `body`) et le pont : `bg-fond`, `bg-aplat`, `text-sur-aplat`, `bg-fond-pierre`, `bg-fond-pierre-clair`, `text-sur-pierre-secondaire`, `shadow-recouvrement`, `-skew-x-pente`, `rounded-k`, `font-titre`, `font-extra-grasse`, `tracking-affiche`, `outline-focus`. Sans Tailwind, `@katalyx/design/editorial-web.css`.
- **Les tailles du rendu web**, fluides, sous les noms du pont Produit : `text-corps`, `text-legende`, `text-cellule`, `text-chapo`, `text-titre-3`, `text-titre-2`, `text-titre-1` (le `h1` d'une Ouverture de page), `text-chiffre`. Jamais un `clamp()` écrit à la main ni un `text-5xl` : ils ne produisent rien. La colonne « Web » de [Typographie](doc/socle/fondations/typographie.md) les donne.
- **L'espacement suit les crans** : `p-5` vaut 24 px et `p-10` ne produit rien ; un `p-10` de l'ancienne échelle Tailwind change de valeur sans erreur, à réécrire cran par cran ([Espacement](doc/socle/fondations/espacement.md)). Deux Sections se séparent par un seul intervalle, `gap-section` sur leur parent ; `py-section-ample` dans une Section qui change de fond.
- **Un seul seuil, l'écran étroit** : sous 48 rem (`md:` pour ce qui vaut au-dessus). Chaque Fiche au rendu `web` a sa rubrique « Écran étroit ».
- **Les polices** viennent de la feuille importée (woff2 du paquet en deux moitiés `-latin` et `-reste`, `swap`). Sous Next.js, `next/font/local` peut précharger leur moitié `-latin` et les passer aux rôles par `--k-police-<rôle>-chargee` : la recette est dans [Typographie](doc/socle/fondations/typographie.md#charger-les-polices-sur-le-web). Jamais `next/font/google`.
- **La direction D, avec le dosage du web** (ADR 0023) : lire [Où va quoi, sur le web](doc/editorial/regles.md#où-va-quoi-sur-le-web) avant de composer une page. Le papier reste le fond ; un seul grand orange par page ; un Bandeau pour les sections principales seulement ; une section sur Pierre, sous des Feuilles ; une ombre (`shadow-recouvrement`) sous ce qui recouvre, et là seulement.
- **Deux Temps forts** par page : l'[Ouverture de page](doc/editorial/modeles/ouverture-de-page.md) et le footer, les deux seules places du X. Il se pose en image, `@katalyx/design/motif/x-sur-clair.svg` sur un fond clair et `x-sur-encre.svg` sur l'encre, en `alt=""`, derrière une photo. Aucun texte, lien ni légende ne passe dessus sans bloc opaque : le vérifier à 360 px aussi.
- **Le halo et le grain du footer ont disparu** : `degrade-ou-halo` n'exempte plus aucun fichier. Un site qui en a encore un le retire dans la PR qui monte le paquet.
- **Les diagonales** (Bandeau, Panneau) ont toutes la pente du X, par `-skew-x-pente` et `origin-top-right` ; un Disque prend `rounded-full`.
- **L'anneau de focus** est orange (`outline-focus`) sur le papier et sur l'encre, à l'encre (`outline-texte`) sur Pierre et sur l'orange.

## La boucle de vérification

1. **Vérifier** : `npm run design:check` (ou `pnpm design:check`). Le script, écrit par `katalyx-design init --declinaison <editorial|produit>`, lance `katalyx-design verifier` : le lint des règles Floor et Reflex à travers le Cliquet, le contrôle des Levées, et l'accord entre la version de ce skill et celle de `@katalyx/design`.
2. **Corriger** ce qui échoue, à partir de l'identifiant de la règle et de sa Fiche.
3. **Recommencer** jusqu'au vert. Une tâche qui touche l'identité ne se rend pas avec `design:check` rouge.
4. **Faire relire** : une fois `design:check` vert, lancer le relecteur sans contexte avec [relecteur.md](relecteur.md). Traiter ses constats, ou dire pourquoi l'un d'eux est écarté.
5. **Ouvrir la PR** avec la section « Avis du relecteur », et des captures des écrans touchés. Une PR qui touche une Signature le dit en tête de sa description.

Deux hooks de Claude Code, écrits par `init`, tiennent la boucle en cours de route : après chaque `Edit` ou `Write`, le Floor du fichier touché est vérifié ; à la fin du tour, les fichiers modifiés de la branche le sont, et l'arrêt est refusé une première fois tant qu'ils échouent. Ils ne remplacent pas `design:check`. Un dossier qui n'est pas le Support (une extension de navigateur) se déclare dans la liste `hors` de `katalyx-design.json` ; jamais une partie du Support pour éviter une règle. Si le texte affiché passe par une fonction (`t("…")`), elle se déclare dans la liste `fonctionsDeTexte` de `katalyx-design.json` (`["t", "i18n.t"]`) : les règles de texte jugent alors le premier argument de ses appels, et la PR qui l'ajoute absorbe ce qu'elle révèle (`--absorber=typographie-francaise,mots-creux,point-median,exclamation`). Un texte cité mot pour mot (avis client, témoignage) passe par une fonction de citation, déclarée dans `fonctionsDeCitation` (`["cite"]`) : seule sa typographie se juge, jamais ses mots ni ses « ! ». Quand le Cliquet baisse un compte de `katalyx-design.json`, la réécriture du fichier fait partie du diff : la garder.

Pour monter le paquet, monter le skill avec lui (`npx skills add KatalyxOrg/katalyx-design#v<version> --skill design-system`), relancer `npx katalyx-design init --declinaison <déclinaison>`, puis absorber l'existant des règles nouvelles avec `npx katalyx-design verifier --absorber=<règle>` dans la même PR. Une règle déjà active n'absorbe plus rien : son infraction se corrige.

Pour un document Éditorial, la vérification est celle de la commande `katalyx-doc`, qui refuse de livrer un document dont une des treize vérifications échoue.

## Quand une règle bloque

**Un garde-fou qui échoue ne se contourne pas : s'arrêter et le signaler.**

- **Une règle Floor** n'a jamais de Levée : pas de `biome-ignore`, pas de `// levée:`, pas de détour par un autre nom, pas d'entrée ajoutée à la main dans le Cliquet. S'arrêter, dire quelle règle bloque et pourquoi aucun Composant ni aucun rôle ne permet de faire la tâche, et laisser Victor trancher.
- **Une règle Reflex** admet une Levée quand l'exception est réelle : `biome-ignore lint/plugin/<identifiant>: <raison>` pour une règle vérifiée par lint, `// levée: <identifiant> — <raison>` à côté du code pour une règle jugée à la relecture. Une raison d'au moins 24 caractères, propre à cet endroit, jamais recopiée d'une autre Levée.
- **Aucun Composant ne convient** : coder le besoin dans le Support, avec des rôles et des Composants existants. Un Composant ne naît qu'au deuxième Support de la Déclinaison qui en a besoin : on le propose alors par une PR sur katalyx-design, avec une Fiche Brouillon.

## Floor du Socle

Ces règles bloquent, et aucune Levée ne les autorise. Quand l'une d'elles bloque, s'arrêter et le signaler.

### Accessibilité

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `contraste-des-paires` | Floor | test | Chaque rôle de couleur déclare ses paires de contraste, aplats compris, calculées en WCAG 2 dans chaque permutation émise : 4,5:1 pour un texte, 3:1 pour un élément non textuel. Une paire sous son seuil fait échouer `pnpm design:tokens`. Une paire non déclarée ne se pose pas (voir [Couleur](doc/socle/fondations/couleur.md#accessibilité)). | ADR 0012 ; hallmark 40 |
| `cible-trop-petite` | Floor | test | Tout élément interactif fait au moins 24 × 24 px, par son dessin ou par une zone élargie. WCAG 2.5.8. | ADR 0012 ; [Accessibilité](doc/socle/fondations/accessibilite.md) |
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
| `logo-deforme` | Floor | relecture | Le logo se pose tel que livré par le paquet : ni incliné, ni déformé, ni recoloré, ni détouré, ni rendu transparent, ni posé dans une boîte, ni réduit au mot seul, ni recomposé. Voir [Logo](doc/socle/fondations/logo.md#règles). | ADR 0002 ; charte p. 9 |
| `logo-trop-petit` | Floor | relecture | Le logotype fait au moins 140 px de large, le symbole 32 px. | ADR 0002 ; charte p. 8 |
| `logo-sans-zone` | Floor | relecture | Le logo garde sa zone de protection (×1,618) libre de tout texte et de tout trait. | ADR 0002 ; charte p. 7 |
| `orange-en-texte` | Floor | relecture | L'orange `#E85431` ne se pose jamais en texte sur un fond clair (3,6:1) : le texte orange prend `couleur.orange.texte-clair` (ou `texte-sombre` sur un fond sombre). | ADR 0002 |
| `texte-sur-orange` | Floor | test | Le texte posé sur l'orange est l'encre `#161110` (5,1:1), jamais le blanc (3,7:1) : le rôle `sur-accent` le porte, et sa paire est calculée. | ADR 0005, 0013 |
| `orange-en-statut` | Floor | lint | L'orange est réservé à l'action principale, à la sélection, au focus (Produit), aux emplois que nomme `aplat-orange-diapo` (Éditorial) : il ne marque jamais un statut, une étape en cours ni un état. Le lint prend une table de statuts, une condition sur un statut dont une branche est une classe orange, et un Statut orange ; `accent-texte`, le texte orange d'un lien, n'est pas une couleur de statut. | ADR 0005, 0013, 0015, 0016, 0021 |
| `temps-fort-unique` | Floor | relecture | Un document A4 a un Temps fort au plus, sa couverture. Une page web en a deux au plus, son Ouverture et son footer. Dans une présentation, le X en pleines formes peut revenir à chaque partie, sur les pages que nomme `motif-hors-place`. Produit n'a aucun Temps fort. | ADR 0001, 0016, 0021, 0023 ; #92 ; glossaire |
| `noir-ou-blanc-purs` | Floor | test | La source des jetons ne contient ni `#000000` ni `#ffffff` : la rampe est teintée vers l'orange. Les fichiers du logo gardent leurs couleurs (voir [Logo](doc/socle/fondations/logo.md#rôle)). | ADR 0002 ; hallmark 7a |
| `police-hors-design-system` | Floor | lint, katalyx-doc | Aucune police hors des trois du Socle (Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono), qui viennent du paquet : ni `next/font/google`, ni `@fontsource`, ni `font-family` en dur, ni police système (sauf dans un e-mail). | ADR 0002, 0006, 0010, 0015 ; hallmark 1 |
| `couleur-en-dur` | Floor | lint | Aucune couleur hors des jetons de rôle : ni hex, ni `rgb()`, ni valeur arbitraire `bg-[#…]`, ni classe de couleur que le pont ne définit pas (la palette par défaut d'un framework, indigo-500 ou Material, les couleurs secondaires de l'ancienne charte). Un `fill` ou un `stroke` dans un `<mask>` ou un `<clipPath>` SVG passe : il dit quelle partie du dessin est visible, pas une couleur affichée. | ADR 0002, 0015 ; hallmark 48, 74 |

### Tics

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `degrade-ou-halo` | Floor | lint | Ni dégradé (violet-bleu, violet-rose, cyan sur sombre, texte en dégradé), ni halo, ni néon, ni orbe floue, ni lueur colorée. Aucune exception, footer d'un site compris. | ADR 0001, 0015, 0023 ; hallmark 2a, 29 |
| `imagerie-ia` | Floor | relecture | Aucune imagerie de l'IA : ni cerveau, ni robot, ni étincelle, ni circuit. L'IA se montre par ses résultats. | ADR 0001 |
| `look-creme-serif-orange` | Floor | relecture | Pas le « look » papier crème, serif à fort contraste et accent terracotta : le papier reste quasi neutre et le couple typographique est sans serif. | ADR 0002, 0004 ; hallmark 65 |
| `mono-decorative` | Floor | relecture | JetBrains Mono ne sert qu'au code et aux identifiants : jamais pour un libellé, un surtitre ou des chiffres (ceux-ci sont en Schibsted Grotesk tabulaire). | ADR 0002, 0005 ; hallmark 64 |
| `capitales-espacees` | Floor | relecture | Aucun libellé en capitales espacées ni en petites capitales. Un surtitre reste permis (le Composant Éditorial Surtitre), en casse normale. | hallmark 54, 67 |
| `carte-dans-une-carte` | Floor | relecture | Aucune carte dans une carte : un bloc détaché de son fond n'en contient pas un autre du même genre. Un bloc qui en recouvre un autre, posé devant lui, n'est pas dedans. | ADR 0004, 0013, 0021 ; hallmark 4 |
| `emoji-comme-icone` | Floor | lint | Aucun émoji en guise d'icône : une icône vient de Lucide. | ADR 0012, 0015 ; hallmark 30a |

### Rédaction

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `typographie-francaise` | Floor | lint, katalyx-doc | Typographie française : espace insécable avant « ; : ! ? », guillemets « » avec espaces insécables, jamais de guillemets droits ni anglais ; dans un document, espace insécable entre les milliers, avant un symbole (« 1 800 € ») et autour d'une unité de temps (« 4 h 30 », « 2 jours », « 90 j »), et un jalon sans espace (« J+30 »). Hors code et hors texte dans une autre langue : le lint ne lit que le texte affiché (texte JSX, props de texte, premier argument de `toast()` et des fonctions de texte et de citation déclarées dans `katalyx-design.json`), jamais le code d'un `${…}` dans un gabarit littéral, ni une entité HTML (`&lt;`). Voir [Rédaction](doc/socle/fondations/redaction.md#typographie-française). | ADR 0010, 0012, 0015 |
| `point-median` | Floor | lint, katalyx-doc | Aucun point médian (U+00B7) : ni écriture inclusive abrégée, ni séparateur de gabarit, sur le web comme dans un document (« Agents IA · Marseille »). Voir [Rédaction](doc/socle/fondations/redaction.md#le-titre-dune-page-web) pour l'écrire autrement. Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](doc/socle/fondations/redaction.md#citer)) : le lint lit le texte affiché comme `typographie-francaise` ; le `<title>` et les métadonnées, hors JSX, restent à la relecture. | ADR 0012 ; hallmark 63 ; #112 |
| `mots-creux` | Floor | lint, katalyx-doc | Aucun mot de la liste fermée des mots creux et du registre IA, tenue dans [Rédaction](doc/socle/fondations/redaction.md#mots-creux-et-registre-ia). Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](doc/socle/fondations/redaction.md#citer)). | ADR 0010, 0012, 0015 ; hallmark 19 |

### E-mails

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `pixel-de-suivi` | Floor | test | Un e-mail transactionnel n'a aucun pixel de suivi ni lien traqué. | ADR 0012 |
| `email-police-web` | Floor | test | Un e-mail n'emploie que les polices du système, jamais une police web : c'est l'exception nommée à la Signature typographique. | ADR 0001, 0012 |

## Floor de la Déclinaison Éditorial

### Élévation et rayon

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-editorial` | Floor | test, relecture | Dans un document comme sur le `web`, une ombre douce est permise sous un bloc qui en recouvre un autre (une feuille, une capture devant un bandeau, une phrase qui déborde sur la marge ; sur le `web`, la photo devant le X, le Billet devant la photo), et là seulement : jamais sous un bloc posé seul sur le fond, sous un texte ni sous une forme décorative. La seule valeur est le rôle `ombre-recouvrement`. Voir [Élévation](doc/socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0004, 0021, 0023 |
| `rayon-editorial` | Floor | test, relecture | Aucun coin arrondi dans Éditorial : le rôle `rayon` vaut 0, pour un Aplat, une image, un Billet comme pour un bouton. Un aplat arrondi se lit comme une carte. Le Disque est une forme ronde entière, pas un coin arrondi : c'est la seule. | ADR 0004, 0021, 0023 |

### Traits d'Éditorial

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `puces-rondes` | Floor | test, relecture | La seule puce est le carré des [Puces](doc/editorial/composants/puces.md), orange, ou à l'encre sur Pierre, où l'orange ne tient pas 3:1 : ni puce ronde, ni tiret, ni icône en guise de puce. Cela vaut sur le `web` comme dans un document. Le Disque d'un numéro n'est pas une puce : il ne marque qu'une liste ordonnée. | ADR 0004, 0012, 0016, 0021, 0023 |
| `filet-gauche-pastel` | Floor | test, relecture | Ni filet gauche coloré ni fond pastel pour signaler une remarque : une remarque est un [Encadré](doc/editorial/composants/encadre.md). Dans un document, il se pose sur Pierre, et sa variante « attention » sur l'Aplat, avec son carré et son titre dans la couleur d'attention du fond sombre. Sur le `web`, il se pose sur Pierre clair, et sa variante « attention » garde le fond discret, avec un carré et un libellé dans la couleur d'état. | ADR 0016, 0021, 0023 ; hallmark 3 |
| `aplat-orange-diapo` | Floor | test, relecture | Dans un document, l'orange couvre une grande surface à trois endroits, et nulle part ailleurs : le disque de l'intercalaire, celui de la phrase-clé et celui du chiffre décisif. En petit, il marque un numéro, une bande diagonale, une étiquette, un repère, le [Billet](doc/editorial/composants/billet.md), la barre décisive des [Barres](doc/editorial/composants/barres.md) et la touche Entrée du [Clavier](doc/editorial/composants/clavier.md), une seule par clavier. Jamais un fond de page, un bandeau, un aplat ni un Encadré. Sur le `web`, l'orange couvre une grande surface une seule fois par page : le Billet, sinon le chiffre décisif dans son Disque. En petit, il y marque un numéro ou une étape en Disque, une bande diagonale, un repère et la barre décisive ; jamais un fond de section, un Bandeau ni un Aplat. | ADR 0016, 0019, 0020, 0021, 0023 |
| `photo-hors-katalyx` | Floor | relecture | Une photo de personnes, de locaux ou de séances est une photo de Katalyx ou de ses clients, prise avec leur accord : jamais une photo de banque d'images, qui laisserait croire à de vraies séances, ni une image générée. Voir la [Diapositive avec photo](doc/editorial/modeles/diapositive-avec-photo.md) et l'[Équipe](doc/editorial/composants/equipe.md). | #95 ; règle `rien-d-invente` |
| `chiffre-decisif-unique` | Floor | relecture | Une rangée de [Chiffres clés](doc/editorial/composants/chiffres-cles.md) a un chiffre décisif au plus, seul en orange ; aucun autre chiffre de la page n'est orange. Le numéro d'une partie, d'une section ou d'une étape n'est pas un chiffre clé. | ADR 0004, 0021 ; spec #23, récit 50 |
| `billet-hors-prix` | Floor | relecture | Le [Billet](doc/editorial/composants/billet.md) ne porte qu'un prix que Katalyx propose, une fois par document ou par page web, quelle que soit sa Forme ; une durée ou un groupe seulement dans les données d'un Billet d'offre ; jamais un gain ni un budget estimé. | ADR 0004, 0016 |

### Vérifications de `katalyx-doc`

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `police-non-chargee` | Floor | katalyx-doc | Toute police déclarée est chargée depuis le document lui-même ; aucune n'est remplacée en silence par Chrome. | ADR 0010 (vérification 1) |
| `glyphe-absent` | Floor | katalyx-doc | Tout caractère du texte existe dans la pile Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono : aucun ne tombe dans une police système. | ADR 0010 (vérification 2) |
| `page-fixe-debordee` | Floor | katalyx-doc | Une page de taille fixe (diapositive, couverture) ne déborde pas : rien n'est coupé. Un texte coupé ou recouvert dans la page bloque aussi : hors d'un bloc de hauteur fixe (une [feuille](doc/editorial/composants/feuilles.md), un [bandeau](doc/editorial/composants/bandeau.md), un [panneau](doc/editorial/composants/panneau.md)), le message cite son passage. Ce qui est à fond perdu par construction, marqué `data-k-fond-perdu` (le [Motif](doc/editorial/composants/motif.md), l'image d'un demi-cadre), n'est pas mesuré, ni un [Disque](doc/editorial/composants/disque.md) et sa photo, que le bord peut couper ; le marqueur n'abrite que des formes, et le texte d'un Disque se mesure toujours. | ADR 0010 (vérification 3), ADR 0019, 0021 |
| `image-cassee` | Floor | katalyx-doc | Toute image du document se charge. | ADR 0010 (vérification 4) |
| `document-non-autonome` | Floor | katalyx-doc | Le document ne fait aucune requête réseau : polices, images et scripts sont dans le fichier. | ADR 0006, 0010 (vérification 5) |
| `a-completer-restant` | Floor | katalyx-doc | Aucun marqueur `[À compléter]` ne reste dans un document livré. | ADR 0001, 0010 (vérification 6) |
| `pdf-police-etrangere` | Floor | katalyx-doc | Le PDF n'embarque que les polices du Socle (lu par `pdffonts`). | ADR 0010 (vérification 7) |
| `pdf-format` | Floor | katalyx-doc | Chaque page du PDF est en A4 ou en 960 × 540 pt. | ADR 0010 (vérification 8) |
| `logo-client-sans-accord` | Floor | katalyx-doc | Un logo des [Références](doc/editorial/composants/references.md) porte le mois où le client a accepté de figurer (`data-accord="AAAA-MM"`), et son nom en `alt`. | ADR 0010 (vérification 9), #94 |
| `titre-diapo-long` | Floor | katalyx-doc | Dans une présentation, le titre d'une diapositive (`h1` ou `h2` d'une page fixe, hors [Phrase-clé](doc/editorial/composants/phrase-cle.md)) a douze mots au plus : sa taille de 52 px ne doit pas pousser au débordement. Couper la diapositive, ou porter le détail dans son contenu. | ADR 0010 (vérification 13), #89 |

## Floor de la Déclinaison Produit

### Élévation

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-hors-flottant` | Floor | relecture | Produit n'a qu'une ombre, `ombre.flottant`, réservée à ce qui flotte au-dessus de l'écran : Menu, Infobulle, Fenêtre, Panneau modal, Annonce, panneau du Menu de l'utilisateur. Le Panneau non modal et la Carte n'ont qu'un bord. En sombre, aucune ombre : la surface relevée et le trait la remplacent. Voir [Élévation](doc/socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0013 |

### Composants du paquet

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `classname-orange` | Floor | lint | Un `className` posé sur un Composant de `@katalyx/design/react` ne touche jamais à l'orange (`accent`, `orange`) : l'orange d'un Composant est décidé par ses props. Seul l'attribut `className` du Composant compte : un lien `text-accent-texte` passé dans une prop (`items`, `footer`) appartient à l'appelant. | ADR 0008, 0015 |
| `element-deprecie` | Floor | lint | Aucun emploi d'un élément que l'inventaire retire : `Badge` (le Statut et l'Étiquette), `Sheet` (le Panneau), `FilterBar` (les Compteurs de statut et le Choix segmenté), `InfoBlock` (la Liste de définitions), `StatusMessage` (l'Avis), `DropdownMenu` (le Menu). La règle vise un **nom** d'élément, pas son origine : elle compte aussi une copie locale (`ui/badge.tsx`), et renommer la copie (`<Pastille>`) ne corrige rien, puisque c'est la copie qui est retirée. Voir l'[inventaire](doc/produit/inventaire.md#retirés). | ADR 0013 ; glossaire (Floor) |
