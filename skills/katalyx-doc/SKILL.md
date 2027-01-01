---
name: katalyx-doc
description: Rend un document Katalyx (mémo d'analyse, proposition, mémoire technique, cahier des charges, rapport, compte-rendu, programme de formation, présentation, présentation commerciale, atelier, préparation, guide d'équipe, fiche, plan formateur, guide stagiaire, évaluation, aide-mémoire) en un HTML autonome et son PDF, avec les Composants Éditoriaux du paquet @katalyx/design et sa commande katalyx-doc, qui refuse de livrer tant qu'une de ses treize vérifications échoue.
argument-hint: "<forme> <sujet ou fichier source>, par exemple « rapport audit des Supports » ou « fiche notes/katalyx-doc.md »"
version: 3.2.0
---

<!--
Les deux sections Floor en fin de fichier sont la copie exacte des sections « ## Floor » de
docs/design-system/socle/regles.md et docs/design-system/editorial/regles.md, leurs liens écrits
vers la doc du skill design-system, installé à côté de celui-ci : un test du dépôt katalyx-design
(coherence/floor.ts) échoue si elles divergent. Ne jamais les éditer ici : éditer les regles.md,
puis recopier. La version ci-dessus, et celle de chaque commande npx, sont celles de
@katalyx/design, que `pnpm release` aligne.
-->

# Document Katalyx

Un document Katalyx est **un seul fichier HTML**, écrit avec les Composants `k-` de la Déclinaison Éditorial, puis rendu par la commande `katalyx-doc` du paquet `@katalyx/design`. La commande injecte la feuille, les polices, les logos et le JavaScript du paquet, fait treize vérifications, et n'écrit le HTML livré et son PDF que si toutes passent. Ce skill ne garde que ses instructions, ses Formes et leurs exemples : aucun asset, aucune chaîne de rendu. Il vit au même tag que le paquet, et appelle la commande à cette version.

Le skill `design-system`, installé avec lui au même tag, porte la doc : les Fiches des Composants (`../design-system/doc/editorial/composants/`), des Modèles et les règles. Les deux s'installent ensemble :

```bash
npx skills add KatalyxOrg/katalyx-design#v3.2.0 --skill katalyx-doc --skill design-system
```

La commande a besoin de poppler (`pdffonts`, `pdfinfo`, `pdftotext` : `sudo apt install poppler-utils`, `brew install poppler`) et du Chromium de Playwright, dont elle donne la ligne d'installation s'il manque.

## 1. Choisir la Forme

Une Forme est un type de document : son lecteur, son registre, son format de page, l'ordre de ses sections. Chacune a sa description (`formes/<forme>/forme.md`) et son document d'exemple (`formes/<forme>/exemple.html`), rendu et vérifié en CI.

| Forme | Pour | Registre | Format |
|---|---|---|---|
| `memo-d-analyse` | faire l'état d'une situation et recommander une décision | vous | A4 |
| `proposition` | proposer une prestation, son prix et comment l'accepter | vous | A4 |
| `memoire-technique` | répondre à un cahier des charges, exigence par exigence, sans prix | vous | A4 |
| `cahier-des-charges` | écrire avec un porteur de projet ce que son logiciel doit faire, exigence par exigence, avec ses critères d'acceptation | vous | A4 |
| `rapport` | rendre un audit, un diagnostic, une étude | vous | A4 |
| `compte-rendu` | restituer une séance ou un lot de travail : décisions et actions | vous | A4 |
| `programme-de-formation` | publier le programme d'une formation : objectifs, déroulé, tarifs | vous | A4 |
| `presentation` | projeter des diapositives de 960 × 540 pt, pour une séance | vous | diapo |
| `presentation-commerciale` | présenter Katalyx à un prospect, en rendez-vous puis en PDF lu seul : ouverture, preuves, appel à l'action | vous | diapo |
| `atelier` | animer une séance minutée (document interne) | tu | A4 |
| `preparation` | mener seul un bloc de travail pas à pas (document interne) | tu | A4 |
| `guide-equipe` | faire installer ou régler un outil par un membre de l'équipe | vous | A4 |
| `fiche` | laisser un pense-bête de trois à cinq sections utilisables seules | vous | A4 |
| `plan-formateur` | dérouler une séance de formation, minute par minute, pour le formateur | vous | A4 |
| `guide-stagiaire` | remettre au stagiaire de quoi tout refaire seul | vous | A4 |
| `evaluation` | mesurer les acquis d'un stagiaire au regard des objectifs | vous | A4 |
| `aide-memoire` | tenir l'essentiel d'une formation sur une ou deux pages | vous | A4 |

Déduire la Forme de la demande ; si rien ne permet de trancher, demander. Le tutoiement n'est permis que dans les Formes internes, atelier et préparation (règle `registre`) : partout ailleurs on vouvoie, et Katalyx écrit « nous ». Les rendus des skills internes (note de recherche, revue d'architecture, spec, diagnostic, carte de route, revue de code) ne sont pas des Formes de ce skill.

## 2. Rassembler la matière

- Les faits viennent des sources (notes, issues, programme publié, code), jamais de la mémoire ni de l'invention (règle `rien-d-invente`).
- Un fait qui change le document (date, durée, montant, périmètre) et qui manque : le demander. Sinon, écrire `[À compléter : …]` à sa place ; la commande refuse alors de livrer, et la liste des marqueurs se donne à la fin.
- Un document remis à un client ne nomme que ce client ; un exemple ou un document public n'en nomme aucun. Seule exception : les [Références](../design-system/doc/editorial/composants/references.md) d'une présentation commerciale ou d'une proposition, qui montrent les clients ayant accepté de figurer dans un document remis à des prospects et transmis par eux. Avant l'envoi, l'auteur vérifie que l'accord noté (`data-accord`) couvre cet usage : `katalyx-doc` ne vérifie que sa présence.

## 3. Écrire le document

1. Lire `formes/<forme>/forme.md` (lecteur, registre, ordre des sections, Composants), puis partir de `formes/<forme>/exemple.html` : garder la structure, remplacer tout le contenu, supprimer les sections sans objet.
2. Respecter le contrat d'un document :
   - un seul fichier HTML, `<html lang="fr">`, un `<title>` (il donne le pied de chaque page A4, à côté de « n / N », et le titre du PDF) ;
   - `data-k-format="presentation"` sur `<html>` pour des diapositives, rien (ou `a4`) sinon ;
   - `data-k-densite="lecture"` sur `<html>`, à côté du format, pour une présentation envoyée en PDF et lue seule : le texte passe à 20 px et une diapositive admet 150 mots. Une fois pour tout le document, jamais sur une diapositive ; rien pour une présentation projetée. Une autre valeur, ou un document A4, refuse le rendu ;
   - `class="k-page"` sur ce qui a une taille fixe : une diapositive, une première page ; la chaîne lui donne sa taille et refuse qu'il déborde. Son fond est le papier, ou `k-page--pierre`, ou `k-page--encre` ;
   - les logos par `<img data-k-logo="logo-blanc|logo-noir|logo-encre|symbole-blanc|symbole-noir" alt="Katalyx">`, sans `src` : la chaîne le pose. Noir sur le papier, blanc sur l'encre, **tout encre (`logo-encre`) sur Pierre et sur l'orange** ;
   - la taille d'un niveau du [Schéma](../design-system/doc/editorial/composants/schema.md) en deux flux, facultative, par `data-k-personnes="<nombre>"` sur son `k-schema__niveau`, de 1 à 10 : la chaîne y pose autant d'icônes, décoratives. Une autre valeur refuse le rendu ;
   - aucune ressource externe : une image s'écrit en `data:` URI ou en SVG en ligne, avec un `alt` ou un `aria-label`.
3. Assembler le document avec les **seuls Composants `k-` du paquet**, tels que leurs Fiches les balisent. Le CSS écrit dans le document se limite à la disposition d'un Modèle (grille, position), avec des rôles `var(--k-…)` : jamais une couleur, une police, une taille, une ombre ou un rayon (règle `composant-hors-paquet`). Un besoin que nul Composant ne couvre se signale, il ne se code pas dans le document. Une présentation de séance n'a besoin d'aucune règle CSS : le X, le Disque, le Bandeau, les Feuilles, le Panneau et les Deux colonnes se placent seuls. Un document A4 non plus : la marge Pierre, le bandeau de chaque Section et la couverture viennent de la feuille. Il s'ouvre par la [Première page](../design-system/doc/editorial/modeles/premiere-page.md), ou, pour une `fiche`, un `aide-memoire` et une `evaluation`, par une [Couverture](../design-system/doc/editorial/composants/couverture.md) en bandeau, hors d'une page fixe.
4. Dans une présentation, poser les images du paquet par leur nom, et les formes de la direction D par leurs Composants ; la chaîne injecte les dessins en ligne, et leur couleur suit le fond :
   - **une illustration** : un élément vide `<div data-k-illustration="<nom>"></div>`, dans un [Disque](../design-system/doc/editorial/composants/disque.md). Le nom vient de la **liste fermée** de la Fondation [Illustrations](../design-system/doc/socle/fondations/illustrations.md) : la lire pour choisir le dessin qui dit l'idée ; un nom inconnu refuse le rendu. Une illustration par diapositive au plus (`rangee-de-pictogrammes`), qui dit une idée du texte, jamais un décor ; jamais à la place de la capture d'un vrai outil. Elle est décorative ; un `aria-label` en fait une image nommée. Aucun SVG dessiné dans le document : une illustration qui manque se demande par une PR sur katalyx-design, sinon la diapositive s'en passe. Elle remplit son Disque, dont la couleur suit le fond : rien à régler. Dans un document A4, dans le Disque de la Première page, ou dans un Disque posé juste après le titre d'une Section, une par Section : **ailleurs, le rendu est refusé** ;
   - **le X** ([Motif](../design-system/doc/editorial/composants/motif.md)) : un élément vide `<div data-k-motif></div>`, sans valeur, premier enfant direct de la page fixe. Le Modèle (`data-k-modele`) donne sa place : l'ouverture, l'intercalaire, la phrase-clé et la dernière page d'une présentation, la couverture d'un A4 (`premiere-page`). **Partout ailleurs, le rendu est refusé** (`motif-hors-place`). Un texte ne passe dessus que par un bloc opaque : [Couverture](../design-system/doc/editorial/composants/couverture.md), [Cartouche](../design-system/doc/editorial/composants/cartouche.md) ou Disque. Le Pied de page y passe à gauche ;
   - **le Disque** : une vraie photo de Katalyx (`<figure class="k-disque"><img …></figure>`), sinon un chiffre (`k-disque__chiffre`, `k-disque__libelle`) ou une illustration. Orange à trois endroits seulement : `k-disque--numero`, `k-disque--phrase`, et le chiffre décisif (`k-disque k-disque--accent` sur son bloc des Chiffres clés). `k-disque--groupe` pour une photo de groupe à l'ouverture ;
   - **le Clavier**, dans une présentation commerciale seulement : un élément vide `<div data-k-clavier="vos-equipes"></div>` dans un Aplat ou au bas d'un Panneau d'encre, pour montrer qui fait le travail d'une offre. Trois états, `vos-equipes`, `partage`, `katalyx` ; un autre refuse le rendu. La chaîne dessine le clavier et sa légende : ne pas écrire de légende. Il a un nom accessible selon l'état, qu'un `aria-label` remplace. Une fois par diapositive, sans illustration à côté ([Clavier](../design-system/doc/editorial/composants/clavier.md)) ;
   - **les Modèles de séance**, sans CSS, à copier de l'exemple de la Forme `presentation` : la [Diapositive d'ouverture](../design-system/doc/editorial/modeles/diapositive-d-ouverture.md) (le X, un Disque, la Couverture de papier), l'[intercalaire](../design-system/doc/editorial/modeles/diapositive-intercalaire.md) (une par partie, l'encre puis Pierre), la diapositive [pleine largeur](../design-system/doc/editorial/modeles/diapositive-pleine-largeur.md) (un [Bandeau](../design-system/doc/editorial/composants/bandeau.md), le contenu, au besoin une conclusion), [en feuilles](../design-system/doc/editorial/modeles/diapositive-en-feuilles.md) (trois idées et leur conclusion), [en aplat](../design-system/doc/editorial/modeles/diapositive-en-aplat.md) (un [Panneau](../design-system/doc/editorial/composants/panneau.md) et quatre à six étapes), [en deux colonnes](../design-system/doc/editorial/modeles/diapositive-en-deux-colonnes.md) (un avant, un après), [illustrée](../design-system/doc/editorial/modeles/diapositive-illustree.md) (une illustration dans un grand Disque), [de capture](../design-system/doc/editorial/modeles/diapositive-de-capture.md) (la capture devant le Bandeau, ses repères) et [en une phrase](../design-system/doc/editorial/modeles/diapositive-en-une-phrase.md) (dans un Disque orange) ;
   - **les Modèles d'une présentation commerciale** : la [Diapositive d'équipe](../design-system/doc/editorial/modeles/diapositive-d-equipe.md) (un Bandeau, le récit à gauche, deux à quatre portraits à droite), la [Diapositive de format](../design-system/doc/editorial/modeles/diapositive-de-format.md) (une offre, le Clavier dans l'aplat du haut et le détail sur une feuille large, `k-feuilles--large`, en densité lecture ; deux à la suite au plus), les preuves (le chiffre décisif dans un Disque orange, les autres sur l'encre), la phrase en deux parties (une Citation `k-citation--affiche` dans un Panneau, une Grille `k-grille--liste` à côté) et la [Dernière page](../design-system/doc/editorial/modeles/derniere-page.md), ses Étapes en affiche (`k-etapes--affiche`) et le Contact en bandeau (`k-contact--bandeau`) dans la conclusion du Bandeau. Le paquet les place, sans CSS : les copier de l'exemple de la Forme.
5. Écrire en français, avec la typographie de la Fiche Rédaction : insécable avant `: ; ? !`, guillemets « » avec insécables, aucun point médian, aucun mot de la liste des mots creux. Les titres de section donnent leur conclusion quand l'ordre le permet.
6. L'interactivité est permise à l'écran si l'impression se dégrade : un Bloc à copier reçoit un bouton « Copier », un Encadré repliable s'imprime déplié, une Frise en direct marque l'étape de l'heure à l'écran seulement.

## 4. Rendre et vérifier

```bash
npx --yes --package @katalyx/design@3.2.0 katalyx-doc <document.html> [--sortie <dossier>] [--corriger]
```

Dans le dépôt katalyx-design, la commande du workspace est `pnpm katalyx-doc <document.html>`. La sortie va par défaut dans `livrable/`, à côté du document ; le livrable précédent est gardé si le rendu est refusé, et un aperçu marqué « refusé » s'écrit dans son sous-dossier `apercu-refuse/` : le regarder pour comprendre une page qui déborde, ne jamais le livrer. La source n'est modifiée que par `--corriger`, qui y pose les espaces insécables manquantes (ponctuation, guillemets, nombres, unités de temps) et resserre un jalon (« J + 30 » devient « J+30 ») : le lancer dès que la vérification 11 relève des espaces ; un guillemet droit ou un point médian se réécrit à la main. Code de sortie : 0 si le livrable est écrit, 1 si le rendu est refusé, 2 si la commande est mal appelée.

Les treize vérifications : polices chargées et du design system, glyphes couverts, pages fixes sans débordement ni texte coupé, images lisibles, aucune requête réseau, aucun `[À compléter]`, polices du PDF, format des pages du PDF, `alt` et noms accessibles, `lang`, typographie française, mots creux, titres de diapositive de douze mots au plus. **Aucune ne se contourne** : corriger le document à partir de l'identifiant de la règle affiché, puis relancer jusqu'au vert. Si une vérification bloque un contenu juste, s'arrêter et le signaler.

Une présentation reçoit aussi quatre **avertissements**, qui ne bloquent pas le rendu : une diapositive de plus de 50 mots, ou de 150 en densité lecture (`diapo-dense`), trois diapositives du même Modèle à la suite (`diapo-monotone`), plus d'un Tableau dans trois diapositives à la suite (`tableau-diapo`), plus d'un dessin sur une diapositive, illustrations et claviers ensemble (`rangee-de-pictogrammes`). Les lire, et couper ou alterner avant de livrer.

Ouvrir ensuite le HTML livré et le PDF : la première page tient sur sa page, aucun texte de l'exemple ne reste, aucun bloc n'est coupé en deux, aucune page n'est presque vide (retirer un `k-section--saut`, ou raccourcir). Terminer par les chemins du HTML et du PDF, la Forme choisie et le nombre de pages.

## 5. Relire

Les règles jugées à la relecture ne sont pas vues par la commande : Temps fort unique, un chiffre décisif au plus par rangée de Chiffres clés, une seule rangée en affiche par présentation, le Clavier dans une présentation commerciale seulement, un Billet pour le seul prix que Katalyx propose, pas de sens porté par la couleur seule, registre. La place de l'orange, du X, du Pierre, de l'ombre et du Disque est dans [Où va quoi](../design-system/doc/editorial/regles.md#où-va-quoi). Les relire dans le Floor ci-dessous avant de rendre la main.

## Floor du Socle

Ces règles bloquent, et aucune Levée ne les autorise. Quand l'une d'elles bloque, s'arrêter et le signaler.

### Accessibilité

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `contraste-des-paires` | Floor | test | Chaque rôle de couleur déclare ses paires de contraste, aplats compris, calculées en WCAG 2 dans chaque permutation émise : 4,5:1 pour un texte, 3:1 pour un élément non textuel. Une paire sous son seuil fait échouer `pnpm design:tokens`. Une paire non déclarée ne se pose pas (voir [Couleur](../design-system/doc/socle/fondations/couleur.md#accessibilité)). | ADR 0012 ; hallmark 40 |
| `cible-trop-petite` | Floor | test | Tout élément interactif fait au moins 24 × 24 px, par son dessin ou par une zone élargie. WCAG 2.5.8. | ADR 0012 ; [Accessibilité](../design-system/doc/socle/fondations/accessibilite.md) |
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
| `logo-deforme` | Floor | relecture | Le logo se pose tel que livré par le paquet : ni incliné, ni déformé, ni recoloré, ni détouré, ni rendu transparent, ni posé dans une boîte, ni réduit au mot seul, ni recomposé. Voir [Logo](../design-system/doc/socle/fondations/logo.md#règles). | ADR 0002 ; charte p. 9 |
| `logo-trop-petit` | Floor | relecture | Le logotype fait au moins 140 px de large, le symbole 32 px. | ADR 0002 ; charte p. 8 |
| `logo-sans-zone` | Floor | relecture | Le logo garde sa zone de protection (×1,618) libre de tout texte et de tout trait. | ADR 0002 ; charte p. 7 |
| `orange-en-texte` | Floor | relecture | L'orange `#E85431` ne se pose jamais en texte sur un fond clair (3,6:1) : le texte orange prend `couleur.orange.texte-clair` (ou `texte-sombre` sur un fond sombre). | ADR 0002 |
| `texte-sur-orange` | Floor | test | Le texte posé sur l'orange est l'encre `#161110` (5,1:1), jamais le blanc (3,7:1) : le rôle `sur-accent` le porte, et sa paire est calculée. | ADR 0005, 0013 |
| `orange-en-statut` | Floor | lint | L'orange est réservé à l'action principale, à la sélection, au focus (Produit), aux emplois que nomme `aplat-orange-diapo` (Éditorial) : il ne marque jamais un statut, une étape en cours ni un état. Le lint prend une table de statuts, une condition sur un statut dont une branche est une classe orange, et un Statut orange ; `accent-texte`, le texte orange d'un lien, n'est pas une couleur de statut. | ADR 0005, 0013, 0015, 0016, 0021 |
| `temps-fort-unique` | Floor | relecture | Un document A4 a un Temps fort au plus, sa couverture. Une page web en a deux au plus, son Ouverture et son footer. Dans une présentation, le X en pleines formes peut revenir à chaque partie, sur les pages que nomme `motif-hors-place`. Produit n'a aucun Temps fort. | ADR 0001, 0016, 0021, 0023 ; #92 ; glossaire |
| `noir-ou-blanc-purs` | Floor | test | La source des jetons ne contient ni `#000000` ni `#ffffff` : la rampe est teintée vers l'orange. Les fichiers du logo gardent leurs couleurs (voir [Logo](../design-system/doc/socle/fondations/logo.md#rôle)). | ADR 0002 ; hallmark 7a |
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
| `typographie-francaise` | Floor | lint, katalyx-doc | Typographie française : espace insécable avant « ; : ! ? », guillemets « » avec espaces insécables, jamais de guillemets droits ni anglais ; dans un document, espace insécable entre les milliers, avant un symbole (« 1 800 € ») et autour d'une unité de temps (« 4 h 30 », « 2 jours », « 90 j »), et un jalon sans espace (« J+30 »). Hors code et hors texte dans une autre langue : le lint ne lit que le texte affiché (texte JSX, props de texte, premier argument de `toast()` et des fonctions de texte et de citation déclarées dans `katalyx-design.json`), jamais le code d'un `${…}` dans un gabarit littéral, ni une entité HTML (`&lt;`). Voir [Rédaction](../design-system/doc/socle/fondations/redaction.md#typographie-française). | ADR 0010, 0012, 0015 |
| `point-median` | Floor | lint, katalyx-doc | Aucun point médian (U+00B7) : ni écriture inclusive abrégée, ni séparateur de gabarit, sur le web comme dans un document (« Agents IA · Marseille »). Voir [Rédaction](../design-system/doc/socle/fondations/redaction.md#le-titre-dune-page-web) pour l'écrire autrement. Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](../design-system/doc/socle/fondations/redaction.md#citer)) : le lint lit le texte affiché comme `typographie-francaise` ; le `<title>` et les métadonnées, hors JSX, restent à la relecture. | ADR 0012 ; hallmark 63 ; #112 |
| `mots-creux` | Floor | lint, katalyx-doc | Aucun mot de la liste fermée des mots creux et du registre IA, tenue dans [Rédaction](../design-system/doc/socle/fondations/redaction.md#mots-creux-et-registre-ia). Hors code, hors texte dans une autre langue et hors texte cité ([Rédaction](../design-system/doc/socle/fondations/redaction.md#citer)). | ADR 0010, 0012, 0015 ; hallmark 19 |

### E-mails

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `pixel-de-suivi` | Floor | test | Un e-mail transactionnel n'a aucun pixel de suivi ni lien traqué. | ADR 0012 |
| `email-police-web` | Floor | test | Un e-mail n'emploie que les polices du système, jamais une police web : c'est l'exception nommée à la Signature typographique. | ADR 0001, 0012 |

## Floor de la Déclinaison Éditorial

### Élévation et rayon

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-editorial` | Floor | test, relecture | Dans un document comme sur le `web`, une ombre douce est permise sous un bloc qui en recouvre un autre (une feuille, une capture devant un bandeau, une phrase qui déborde sur la marge ; sur le `web`, la photo devant le X, le Billet devant la photo), et là seulement : jamais sous un bloc posé seul sur le fond, sous un texte ni sous une forme décorative. La seule valeur est le rôle `ombre-recouvrement`. Voir [Élévation](../design-system/doc/socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0004, 0021, 0023 |
| `rayon-editorial` | Floor | test, relecture | Aucun coin arrondi dans Éditorial : le rôle `rayon` vaut 0, pour un Aplat, une image, un Billet comme pour un bouton. Un aplat arrondi se lit comme une carte. Le Disque est une forme ronde entière, pas un coin arrondi : c'est la seule. | ADR 0004, 0021, 0023 |

### Traits d'Éditorial

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `puces-rondes` | Floor | test, relecture | La seule puce est le carré des [Puces](../design-system/doc/editorial/composants/puces.md), orange, ou à l'encre sur Pierre, où l'orange ne tient pas 3:1 : ni puce ronde, ni tiret, ni icône en guise de puce. Cela vaut sur le `web` comme dans un document. Le Disque d'un numéro n'est pas une puce : il ne marque qu'une liste ordonnée. | ADR 0004, 0012, 0016, 0021, 0023 |
| `filet-gauche-pastel` | Floor | test, relecture | Ni filet gauche coloré ni fond pastel pour signaler une remarque : une remarque est un [Encadré](../design-system/doc/editorial/composants/encadre.md). Dans un document, il se pose sur Pierre, et sa variante « attention » sur l'Aplat, avec son carré et son titre dans la couleur d'attention du fond sombre. Sur le `web`, il se pose sur Pierre clair, et sa variante « attention » garde le fond discret, avec un carré et un libellé dans la couleur d'état. | ADR 0016, 0021, 0023 ; hallmark 3 |
| `aplat-orange-diapo` | Floor | test, relecture | Dans un document, l'orange couvre une grande surface à trois endroits, et nulle part ailleurs : le disque de l'intercalaire, celui de la phrase-clé et celui du chiffre décisif. En petit, il marque un numéro, une bande diagonale, une étiquette, un repère, le [Billet](../design-system/doc/editorial/composants/billet.md), la barre décisive des [Barres](../design-system/doc/editorial/composants/barres.md) et la touche Entrée du [Clavier](../design-system/doc/editorial/composants/clavier.md), une seule par clavier. Jamais un fond de page, un bandeau, un aplat ni un Encadré. Sur le `web`, l'orange couvre une grande surface une seule fois par page : le Billet, sinon le chiffre décisif dans son Disque. En petit, il y marque un numéro ou une étape en Disque, une bande diagonale, un repère et la barre décisive ; jamais un fond de section, un Bandeau ni un Aplat. | ADR 0016, 0019, 0020, 0021, 0023 |
| `photo-hors-katalyx` | Floor | relecture | Une photo de personnes, de locaux ou de séances est une photo de Katalyx ou de ses clients, prise avec leur accord : jamais une photo de banque d'images, qui laisserait croire à de vraies séances, ni une image générée. Voir la [Diapositive avec photo](../design-system/doc/editorial/modeles/diapositive-avec-photo.md) et l'[Équipe](../design-system/doc/editorial/composants/equipe.md). | #95 ; règle `rien-d-invente` |
| `chiffre-decisif-unique` | Floor | relecture | Une rangée de [Chiffres clés](../design-system/doc/editorial/composants/chiffres-cles.md) a un chiffre décisif au plus, seul en orange ; aucun autre chiffre de la page n'est orange. Le numéro d'une partie, d'une section ou d'une étape n'est pas un chiffre clé. | ADR 0004, 0021 ; spec #23, récit 50 |
| `billet-hors-prix` | Floor | relecture | Le [Billet](../design-system/doc/editorial/composants/billet.md) ne porte qu'un prix que Katalyx propose, une fois par document ou par page web, quelle que soit sa Forme ; une durée ou un groupe seulement dans les données d'un Billet d'offre ; jamais un gain ni un budget estimé. | ADR 0004, 0016 |

### Vérifications de `katalyx-doc`

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `police-non-chargee` | Floor | katalyx-doc | Toute police déclarée est chargée depuis le document lui-même ; aucune n'est remplacée en silence par Chrome. | ADR 0010 (vérification 1) |
| `glyphe-absent` | Floor | katalyx-doc | Tout caractère du texte existe dans la pile Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono : aucun ne tombe dans une police système. | ADR 0010 (vérification 2) |
| `page-fixe-debordee` | Floor | katalyx-doc | Une page de taille fixe (diapositive, couverture) ne déborde pas : rien n'est coupé. Un texte coupé ou recouvert dans la page bloque aussi : hors d'un bloc de hauteur fixe (une [feuille](../design-system/doc/editorial/composants/feuilles.md), un [bandeau](../design-system/doc/editorial/composants/bandeau.md), un [panneau](../design-system/doc/editorial/composants/panneau.md)), le message cite son passage. Ce qui est à fond perdu par construction, marqué `data-k-fond-perdu` (le [Motif](../design-system/doc/editorial/composants/motif.md), l'image d'un demi-cadre), n'est pas mesuré, ni un [Disque](../design-system/doc/editorial/composants/disque.md) et sa photo, que le bord peut couper ; le marqueur n'abrite que des formes, et le texte d'un Disque se mesure toujours. | ADR 0010 (vérification 3), ADR 0019, 0021 |
| `image-cassee` | Floor | katalyx-doc | Toute image du document se charge. | ADR 0010 (vérification 4) |
| `document-non-autonome` | Floor | katalyx-doc | Le document ne fait aucune requête réseau : polices, images et scripts sont dans le fichier. | ADR 0006, 0010 (vérification 5) |
| `a-completer-restant` | Floor | katalyx-doc | Aucun marqueur `[À compléter]` ne reste dans un document livré. | ADR 0001, 0010 (vérification 6) |
| `pdf-police-etrangere` | Floor | katalyx-doc | Le PDF n'embarque que les polices du Socle (lu par `pdffonts`). | ADR 0010 (vérification 7) |
| `pdf-format` | Floor | katalyx-doc | Chaque page du PDF est en A4 ou en 960 × 540 pt. | ADR 0010 (vérification 8) |
| `logo-client-sans-accord` | Floor | katalyx-doc | Un logo des [Références](../design-system/doc/editorial/composants/references.md) porte le mois où le client a accepté de figurer (`data-accord="AAAA-MM"`), et son nom en `alt`. | ADR 0010 (vérification 9), #94 |
| `titre-diapo-long` | Floor | katalyx-doc | Dans une présentation, le titre d'une diapositive (`h1` ou `h2` d'une page fixe, hors [Phrase-clé](../design-system/doc/editorial/composants/phrase-cle.md)) a douze mots au plus : sa taille de 52 px ne doit pas pousser au débordement. Couper la diapositive, ou porter le détail dans son contenu. | ADR 0010 (vérification 13), #89 |
