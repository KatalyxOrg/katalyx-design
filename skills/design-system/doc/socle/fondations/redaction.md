---
nom: Rédaction
statut: Prête
resume: Le ton, le Registre, la typographie française et la liste fermée des mots creux, communs à tous les Supports.
---

# Rédaction

## Rôle

La Rédaction fixe ce que le Socle impose à tout texte de Katalyx, document ou interface (ADR 0012) : le **ton**, le **Registre**, la **typographie française** et une **liste fermée de mots interdits**. Chaque Déclinaison y ajoute ses propres règles d'écriture :

- **Produit** : des libellés à l'infinitif (« Enregistrer », « Ajouter un lead »), et des messages d'erreur qui disent ce qui s'est passé, puis quoi faire ;
- **Éditorial** : un titre qui donne la conclusion, et des chiffres sourcés.

Le ton tient en trois adjectifs, ceux de la personnalité du Socle (ADR 0001) : **concret, net, proche**. Concret : des faits, des noms, des chiffres, que le client seul peut dire. Net : une idée par phrase, sans détour. Proche : on parle au lecteur, sans jargon et sans flatterie.

La liste des mots interdits est une **source** : la vérification 12 de `katalyx-doc` et le plugin GritQL `mots-creux` en sont des copies, qu'un test compare à ce tableau. Elle a été arrêtée en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26).

## Règles

- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : espace insécable avant « ; : ! ? », guillemets « » avec espaces insécables ; dans un document, autour des nombres et des unités de temps (« 4 h 30 »).
- **Règle** · Floor · lint, katalyx-doc `point-median` : aucun point médian, ni écriture inclusive abrégée, ni séparateur.
- **Règle** · Floor · lint, katalyx-doc `mots-creux` : aucun mot de la liste fermée ci-dessous.
- **Règle** · Reflex · relecture `cadence-creuse` : pas de cadence du registre IA (« Pas une fonctionnalité. Une plateforme. ») ; elle ne se détecte pas par un mot.
- **Règle** · Reflex · relecture `registre` : on vouvoie ; le tutoiement est réservé aux documents internes (atelier, préparation) ; Katalyx écrit « nous », jamais « je ».
- **Règle** · Reflex · lint `exclamation` : pas de point d'exclamation dans un texte d'interface.
- **Règle** · Floor · relecture `rien-d-invente` : un fait manquant s'écrit `[À compléter]`, jamais une valeur plausible.
- **Règle** · Reflex · relecture : un titre passe le test de l'échange ; s'il pourrait être signé par un concurrent, il est réécrit avec ce que le client seul peut dire.

## Échelle ou valeurs

### Typographie française

| Signe | Règle | Exemple |
|---|---|---|
| `;` `:` `!` `?` | précédés d'une espace insécable (U+00A0) | « Délai : 3 semaines » |
| « » | guillemets français, avec une espace insécable à l'intérieur | « le registre » |
| `"` `“` `”` | refusés en français : les guillemets droits et anglais ne vivent que dans le code et l'anglais | — |
| `·` (U+00B7) | refusé : ni « client·e·s », ni « A · B · C » | écrire « clientes et clients » |
| espace fine insécable (U+202F) | permise, mais seule Bricolage Grotesque la dessine : préférer U+00A0 dans le texte en Schibsted | — |
| nombres | espace insécable entre les milliers et avant l'unité ou le symbole | « 12 500 € », « 40 % » |
| unités de temps | espace insécable entre le nombre et l'unité, en lettres comme en symbole (h, min, s, j, jours, semaines, mois, ans), et entre l'heure et ses minutes | « 4 h 30 », « 2 jours », « 90 j » |
| jalons | sans espace autour du signe | « J+30 », « J-7 » |
| `→` (U+2192) | flèche de suite seulement : elle dit un ordre de A à B dans une frise ou un parcours, précédée d'une espace insécable ; dans une phrase, « de A à B » ; jamais après un libellé de lien ni en puce (`fleche-de-gabarit`) | « Jour 1 → Jour 2 » |

Le texte dans `code`, `pre` et dans un élément dont la `lang` n'est pas le français est hors de ces règles et de la liste ci-dessous (ADR 0010, amendement).

### Citer

Un texte cité (un avis client, un témoignage, une clause, la phrase d'un entretien) est d'un autre : il se rapporte mot pour mot ([#111](https://github.com/KatalyxOrg/katalyx-design/issues/111)).

- Ses mots et ses signes ne se corrigent pas : son « ! », un mot de la liste ci-dessous, son point médian restent. `exclamation`, `mots-creux` et `point-median` ne le jugent pas.
- Sa typographie se corrige : espaces insécables, guillemets « », apostrophe. `typographie-francaise` le juge.
- Dans un document, le texte cité est celui d'une Citation (`k-citation__texte`). Sur un Support qui lint, il passe par une fonction de citation déclarée dans `katalyx-design.json` (`"fonctionsDeCitation": ["cite"]`), jamais par une fonction de texte.
- Les guillemets écrits autour d'un texte cité prennent leurs espaces insécables, même autour d'une expression JSX, où elles s'écrivent en expressions : `«{'\u00a0'}{avis.texte}{'\u00a0'}»`.

### Le titre d'une page web

Le point médian ne sépare jamais deux éléments d'un titre (`point-median`, [#112](https://github.com/KatalyxOrg/katalyx-design/issues/112)). Selon la place :

| Place | Au lieu de | Écrire |
|---|---|---|
| `<title>` | « Katalyx — Agents IA · Aix-en-Provence » | la phrase, puis le nom du site après un tiret cadratin : « Agents IA à Aix-en-Provence — Katalyx » |
| titre, surtitre | « Agents IA · Marseille », « FAQ · Aix-en-Provence » | la phrase (« Agents IA à Marseille »), ou, dans Éditorial, un Surtitre au-dessus du titre (« Marseille », puis « Agents IA ») |
| ligne de réassurance, de métadonnées | « Réponse sous 24 h · 67 Cours Mirabeau » | des éléments séparés : le Composant Éditorial Métadonnées, ou une ligne par élément |

### Mots creux et registre IA

Vingt-quatre expressions, en liste fermée. Une expression est cherchée en minuscules, en mot entier, l'apostrophe droite. La colonne « Source » dit d'où vient la graine : Kather (`redaction/ton.md`), l'ancien skill `katalyx-doc` (`references/ecriture.md`), le rapport hallmark (calque d'un mot anglais) ou une proposition de cette Fiche.

| Expression | Famille | Source |
|---|---|---|
| `découvrez` | promesse | Kather |
| `à découvrir` | promesse | #114 (la forme impersonnelle de l'appel) |
| `en toute simplicité` | promesse | Kather |
| `puissant` | promesse | Kather |
| `puissante` | promesse | Kather |
| `puissants` | promesse | Kather (pluriel) |
| `puissantes` | promesse | Kather (pluriel) |
| `sans couture` | promesse | hallmark (seamless) |
| `de nouvelle génération` | promesse | hallmark |
| `révolutionner` | promesse | hallmark |
| `révolutionnaire` | promesse | hallmark |
| `booster` | promesse | hallmark (supercharge) |
| `propulser` | promesse | hallmark (empower) |
| `libérer le potentiel` | promesse | hallmark (unlock) |
| `n'hésitez pas` | remplissage | ancien skill |
| `il convient de` | remplissage | ancien skill |
| `dans un contexte de` | remplissage | ancien skill |
| `dans le paysage actuel` | registre IA | proposée |
| `il est important de noter` | registre IA | proposée |
| `il est essentiel de noter` | registre IA | proposée |
| `plongeons` | registre IA | proposée |
| `à l'ère du numérique` | registre IA | proposée |
| `en constante évolution` | registre IA | proposée |
| `en conclusion` | registre IA | proposée |

### Ce qui a été écarté

- `fluide` : en Floor, sans Levée, il bloquerait un texte technique (un fluide frigorigène, hydraulique).
- `incontournable` : proposé, non ajouté.

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **RED-1** La liste fermée | les 24 expressions ci-dessus : celles de la proposition, moins `fluide` |
| **RED-2** Les cadences du registre IA | une règle à part, `cadence-creuse` (Reflex, relecture), distincte de `mots-creux` (Floor, liste fermée testée) |
| **RED-3** « découvre » au sens propre | retiré de la liste en [#114](https://github.com/KatalyxOrg/katalyx-design/issues/114) : « un commercial qui découvre… » n'a rien de promotionnel ; l'appel se dit « découvrez » (Katalyx vouvoie) ou « à découvrir », qui restent |

## Accessibilité

- Un document et une page déclarent leur langue, et un passage dans une autre langue la sienne : le lecteur d'écran change de voix (WCAG 3.1.1, 3.1.2, `lang-manquante`).
- Un libellé dit ce que fait le contrôle (WCAG 2.4.6) ; une erreur dit ce qui s'est passé, puis quoi faire (WCAG 3.3.1, 3.3.3).
- Le point médian est refusé aussi parce que les lecteurs d'écran le lisent mal.

## À faire / À éviter

- **À faire** · Reflex · relecture `registre` : écrire « Nous vous proposons » dans une proposition.
- **À éviter** · Floor · lint, katalyx-doc `mots-creux` : ouvrir par « Dans le paysage actuel » ou promettre une solution « puissante ».
- **À faire** · Floor · lint, katalyx-doc `typographie-francaise` : écrire « Délai : 3 semaines », avec une espace insécable.
- **À éviter** · Floor · lint, katalyx-doc `point-median` : écrire « les client·e·s ».
- **À faire** · Reflex · relecture : titrer « Le coût de l'outil baisse de 40 % en un an » plutôt que « Analyse des coûts ».
- **À éviter** · Reflex · lint `exclamation` : écrire « C'est enregistré ! ».

## Jetons

La Rédaction n'a pas de jeton. Sa liste fermée est copiée dans `packages/design/src/doc/mots-interdits.ts` (vérification 12 de `katalyx-doc`) et dans le plugin GritQL `mots-creux` ; un test de la doc refuse une copie qui diverge de ce tableau.
