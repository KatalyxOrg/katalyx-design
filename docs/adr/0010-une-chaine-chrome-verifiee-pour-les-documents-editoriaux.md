# Les documents Éditoriaux sortent d'une seule chaîne Chrome, vérifiée avant et après le rendu

Les mémos, programmes, propositions et présentations sortent aujourd'hui de deux chaînes : `katalyx-doc/build.py` et `formations/commun/build.py`. Toutes deux impriment avec Chrome et échouent en silence. Une police injoignable est remplacée, un texte trop long est coupé, et un glyphe absent (« ≈ » chez Bricolage Grotesque) tombe dans une police système. Le code de sortie vaut 0 dans les trois cas. WeasyPrint et Vivliostyle savent faire ce que Chrome ne fait pas : titre courant, sommaire paginé, notes de bas de page et PDF/A.

**Aucun document Katalyx n'a besoin de ces quatre fonctions.** Le pied « titre · n / N », généré par la chaîne, et les signets PDF suffisent. Un document long a un sommaire cliquable, sans numéros de page. **On garde donc Chrome, et on le rend fiable par des vérifications.**

- **Une seule chaîne.** `katalyx-doc` est réécrit en TypeScript et devient une commande du paquet `@katalyx/design`, avec le même environnement que la chaîne des jetons (ADR 0009). Le skill `katalyx-doc` l'appelle en épinglant la version du paquet qui correspond à la sienne. Le CSS Éditorial, les polices statiques et les logos viennent du paquet, et le skill ne garde que ses instructions, ses Formes et son Floor.
- **Chrome est piloté par Playwright**, dont la version est épinglée, ce qui fige celle de Chromium. Playwright donne accès au DOM avant l'impression. Les réglages `preferCSSPageSize`, `printBackground`, `tagged: true` et `displayHeaderFooter: false` sont explicites.
- **Une source, deux rendus.** Un document est un seul HTML autonome, fait des mêmes Composants. Il se lit en continu à l'écran ; `@media print` et le `@page` écrit par la chaîne le paginent. On livre le HTML et le PDF. L'aperçu paginé, c'est le PDF. Les règles de saut de chaque Composant figurent dans sa Fiche.
- **La présentation est une Forme comme les autres** : une page fixe de 960 × 540 pt par diapositive (le `LAYOUT_WIDE` de PowerPoint), empilées à l'écran, et un PDF qu'on projette en plein écran.
- **Huit vérifications bloquent le rendu.** Elles sont Floor, et aucune option ne les contourne. La chaîne écrit dans un fichier temporaire, et le livrable précédent est conservé en cas d'échec.
  - Dans la page, avant l'impression :
    1. une police déclarée n'est pas chargée, ou une police hors design system est utilisée ;
    2. un caractère n'existe dans aucune police de la pile de repli : l'erreur donne le caractère et l'endroit où il se trouve ;
    3. une page de taille fixe (diapositive, couverture) déborde ;
    4. une image est cassée ;
    5. une requête part vers le réseau, ce qui veut dire que le document n'est pas autonome ;
    6. il reste un marqueur `[À compléter]`.
  - Dans le PDF : 7. `pdffonts` ne trouve que les polices autorisées ; 8. la page mesure A4 ou 960 × 540 pt.
- **La pile de repli des polices est Bricolage Grotesque, puis Schibsted Grotesk, puis JetBrains Mono**, sans aucune police système. Un caractère absent des trois bloque le rendu.
- **Chaque Forme a un document d'exemple**, que la CI de katalyx-design rend et vérifie avant chaque release.

Décidé au ticket [Chaîne de production des documents Éditoriaux](https://github.com/KatalyxOrg/katalyx-design/issues/16). Entrée : le rapport [`docs/research/production-editoriale.md`](../research/production-editoriale.md).

## Pistes écartées

- **WeasyPrint** : il n'exécute pas de JavaScript, sa grille est partielle, et il faudrait maintenir une feuille d'impression à côté de l'aperçu navigateur. Son PDF/A et sa reproductibilité ne répondent à aucun besoin.
- **Vivliostyle** au-dessus de Chrome : une couche JS de pagination de plus, pour des fonctions dont personne n'a besoin.
- **Paged.js** : aucune version publiée depuis octobre 2024.
- **Typst** : il ne lit pas de HTML, il faudrait une seconde source de gabarits.
- **La CLI `chrome --print-to-pdf`** : elle ne donne pas accès au DOM, donc elle ne peut détecter ni un débordement ni une police non chargée.
- **Garder la chaîne en Python dans le skill** : les assets y seraient recopiés, alors que le paquet les porte déjà.
- **reveal.js, Slidev ou Marp pour les présentations** : un deuxième outil pour une page de taille fixe, et leur PPTX n'est fait que d'images, ou reste expérimental.
- **Une police système en dernier recours** : c'est précisément l'échec silencieux qu'on veut supprimer.
- **Bloquer tout caractère absent de la police de l'élément** : un symbole dans un titre ferait échouer le rendu, alors que le repli reste dans les polices Katalyx.

## Conséquences

- **Pas de PPTX en v1.** Les cotes de 960 × 540 pt restent compatibles. Si un PPTX éditable est réellement demandé, il se générera nativement (PptxGenJS) à partir d'un modèle de données par diapositive, dans un nouveau chantier.
- **Le devis légal reste dans l'outil de facturation.** La chaîne produit la proposition commerciale et son billet de prix.
- **Le PDF n'est pas reproductible à l'octet** : Chrome y écrit l'heure du rendu, et on ne le post-traite pas. Les tests comparent le HTML, le nombre de pages et le résultat des vérifications, jamais les octets du PDF.
- La pile de repli exige de connaître la couverture de glyphes des trois polices statiques : le script `polices` (ADR 0009) la publie avec ses sorties.
- Les formations perdent leur `build.py`, et leurs programmes et diaporamas deviennent des Formes de `katalyx-doc` (ADR 0007). La Forme « présentation » n'attend plus rien.

## Amendement : deux vérifications d'accessibilité

La chaîne ajoute deux vérifications Floor dans la page, avant l'impression, ce qui porte leur nombre à dix :

9. une image n'a pas d'`alt`, ou un schéma n'a pas de nom accessible ;
10. le document n'a pas de `lang`.

Le PDF reste balisé (`tagged: true`), et son ordre de lecture est celui du DOM.

Décidé au ticket [Questions transverses du Socle : icônes, Rédaction, e-mails, accessibilité](https://github.com/KatalyxOrg/katalyx-design/issues/22) (ADR 0012).

## Amendement : deux vérifications de Rédaction

La chaîne ajoute deux vérifications Floor sur le texte du DOM, avant l'impression, ce qui porte leur nombre à douze :

11. la typographie française : espace insécable avant « ; : ! ? », guillemets « », pas de point médian ;
12. un mot de la liste fermée des mots creux et du registre IA (ADR 0012).

Le texte dans `<code>`, `<pre>` et dans un élément dont la `lang` n'est pas `fr` en est exclu : le Floor n'admet aucune Levée, et une citation ou du code ne doivent pas bloquer le rendu.

Décidé au ticket [Garde-fous dans les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/15) (ADR 0015).

## Amendement : des refus qui aident à corriger

Le mémo de preuve du Pilote a levé 95 fautes d'espace au premier rendu, et un refus ne montrait rien ([#39](https://github.com/KatalyxOrg/katalyx-design/issues/39)). Les vérifications restent Floor et sans contournement.

- **Un refus écrit un aperçu** dans le sous-dossier `apercu-refuse/` du livrable, avec un bandeau « Aperçu refusé » sur chaque page. Le livrable précédent n'est pas touché, et le premier rendu accepté retire l'aperçu.
- **`--corriger` pose les espaces insécables dans la source**, avant le rendu. C'est la seule option qui la modifie, et elle ne corrige que ce qui se corrige sans jugement : ni guillemet droit, ni point médian, ni mot interdit.
- **La vérification 11 refuse aussi un nombre aux espaces ordinaires** : entre les milliers et avant un symbole (« 1 800 € », « 40 % »).
- **La vérification 3 nomme le bloc qui déborde**, et non son conteneur.

## Amendement : une vérification des titres de diapositive

Le titre d'une diapositive passe de 28 à 44 px et monte en haut de l'Aplat, pour se lire de loin. Une taille plus grande pousse au débordement : la chaîne ajoute une vérification Floor dans la page, ce qui porte leur nombre à treize.

13. dans une présentation, un titre de diapositive (`h1` ou `h2` d'une page fixe, hors Phrase-clé) a douze mots au plus (`titre-diapo-long`).

Décidé au grilling du 17/12/2026, ticket [Échelle des tailles en diapo](https://github.com/KatalyxOrg/katalyx-design/issues/89).
