---
nom: Illustrations
statut: Prête
resume: La bibliothèque fermée d'illustrations, sa grammaire en pleines formes, son Disque et les places où elle paraît dans chaque Support.
---

# Illustrations

## Rôle

Les Illustrations fixent la **bibliothèque fermée** de dessins que tout Support Katalyx peut porter, à une place précise ([ADR 0022](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0022-les-illustrations-en-pleines-formes-dans-tous-les-supports.md)). Chaque dessin dit une idée du texte voisin, en quelques grandes masses, dans le Disque qu'il remplit.

- **Une bibliothèque fermée.** Un Support ne dessine jamais son propre SVG : un dessin s'ajoute au paquet par PR, quand un Support en a besoin, dans la grammaire ci-dessous. Celui qu'un seul Support demande y entre aussi, puisqu'il ne peut pas vivre ailleurs.
- **Livrée en images.** Le paquet donne deux fichiers par dessin, Disque et couleurs compris : `@katalyx/design/illustrations/<nom>.svg` sur le papier, `<nom>-pierre.svg` sur le Pierre.
- **C'est la porte 80 de Hallmark (« l'illustration dessinée »), assumée** comme une décision d'identité, et bornée par les règles de cette Fiche. Une rangée de pictogrammes reste refusée (porte 3, le kit de cartes).

La Fondation ne fixe ni les icônes d'interface, qui restent celles de [Lucide](icones.md), ni les photos.

## Règles

- **Règle** · Reflex · relecture : une illustration vient de la bibliothèque du paquet ; un Support ne dessine pas son propre SVG.
- **Règle** · Reflex · relecture : une illustration dit une idée du texte voisin ; elle n'est jamais un décor.
- **Règle** · Reflex · relecture : une illustration paraît à une place permise à son Support, une au plus par page, diapositive ou écran ; dans un document A4, une par partie.
- **Règle** · Reflex · relecture : une illustration est toujours dans un Disque, qu'elle remplit, de 160 px au moins.
- **Règle** · Reflex · relecture : une illustration ne remplace jamais une capture du vrai outil (« montrer, ne pas décrire »).
- **Règle** · Floor · relecture `imagerie-ia` : aucun dessin ne montre un robot, un cerveau, une étincelle ni un circuit.

## Échelle ou valeurs

### Les places permises

| Support | Permis | Interdit |
|---|---|---|
| Présentation | l'ouverture, une diapositive illustrée, le bas d'un panneau | une rangée de dessins |
| Document A4 | la couverture, l'ouverture d'une partie | le fil du texte |
| Site web | le haut d'une page, ou à côté de la section que le dessin explique | un décor, une rangée de dessins |
| SaaS et apps | l'état vide d'un premier usage, l'accueil d'une première connexion | un écran de travail, un filtre sans résultat, l'écran d'accès |
| E-mail | la tête d'un message d'accueil ou d'annonce | un e-mail de service |

Les SaaS, les apps et les e-mails n'ont pas encore de quoi les poser : leur Composant et leurs PNG naîtront au premier besoin.

### La grammaire

- **Des pleines formes, aux angles vifs.** Peu d'objets, très grands, que le Disque coupe. Les obliques prennent de préférence la pente du X. Une courbe reste permise quand l'objet la demande : un disque, un fil, une main.
- **Quatre couleurs** : l'encre, le papier, le Pierre et l'orange. L'orange va à ce qu'on doit voir en premier ; il n'a ni quota ni forme imposée.
- **Un détour** sépare deux masses qui se recouvrent : un filet à la couleur du Disque.
- **Le trait** ne dessine qu'un signe ou un objet mince (une coche, une flèche, un fil), jamais un contour.
- **Le Disque garde son bord** : l'usine découpe le dessin à 188 du centre, dans un Disque de 200. Une masse peut donc sortir du rond sans le mordre, même sur une page de sa couleur. Un coin qu'on veut entier tient dans ces 188.
- **L'essentiel se lit dans les deux tiers hauts** : le titre d'une couverture peut recouvrir le bas.
- **Une main**, par exception, quand l'idée est un geste de la personne : une seule, tenant un objet, sans visage ni corps, jamais un poing levé. Trois dessins en ont une : `tests`, `chef-de-produit` et `demande-verifiee`.
- **Une page abstraite**, faite de blocs sans texte, peut dire « un résultat ». Rien n'imite un vrai outil : ni barre de navigateur, ni bouton, ni menu, ni curseur.
- **Ni texte, ni dégradé, ni ombre, ni filtre, ni image.**

### Le Disque

Deux Disques, et aucune version inversée : en thème sombre, le Disque reste clair, comme une vignette.

| Disque | Quand | Les formes Pierre |
|---|---|---|
| papier | sur le Pierre, et devant le X | Pierre |
| Pierre | sur le papier, et sur l'encre | papier |

### Le contrat de format

Une source par dessin, dans `assets/illustrations/`. `pnpm design:tokens` en contrôle le contrat, n'écrit rien s'il est enfreint, puis en tire les deux images du paquet, aux couleurs des jetons.

```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <path class="encre" d="M52 46h200v106H52z"/>
  <circle class="orange detour" stroke-width="12" cx="290" cy="226" r="62"/>
  <path class="trait-encre" stroke-width="17" d="M262 231l20 20 36 -42"/>
</svg>
```

- **La racine** est exactement celle-ci : un carré de 400, que le Disque découpe en rond.
- **Chaque attribut** s'écrit `nom="valeur"`, entre guillemets doubles et sans espace autour du signe égal ; une forme se ferme par `/>`. Toute autre écriture est refusée.
- **Les formes** sont `path`, `rect`, `circle` et `ellipse`, rangées au besoin dans un `g` qui les déplace ou les tourne (`translate`, `rotate`), sans les mettre à l'échelle.
- **Chaque forme nomme un rôle, et un seul** : `encre`, `papier`, `pierre`, `orange` ou `fond`, la couleur du Disque. `trait-<rôle>` en fait un trait. Aucune couleur, aucun style, aucun identifiant n'est écrit.
- **`papier` et `fond` ne se confondent pas** : sur le Disque de Pierre, `papier` reste papier et `fond` devient Pierre. Une ouverture percée dans une forme Pierre est donc un `fond`.
- **`detour`** ajoute à une forme pleine le filet du Disque ; il prend sa moitié de `stroke-width` au dehors.
- **Un `stroke-width`** vaut 8 au moins, environ 3 px dans un Disque de 160 px.
- **Le nom du fichier** est en kebab-case, et ne finit pas par `-pierre`.

### La liste fermée

| Nom | Ce qu'elle dit |
|---|---|
| `conversation-saturee` | une conversation trop longue, où l'agent perd le fil : la première consigne déborde d'une bulle pleine |
| `besoin-flou` | un besoin jamais écrit, précisé à coups de corrections : un chemin qui tourne autour du but |
| `sans-filet` | ni versions ni tests, la casse se voit trop tard : un fil rompu, un bloc qui tombe dans le vide |
| `branches` | une branche part de la version principale et y revient : les branches et le merge de Git |
| `trois-conversations` | trois conversations séparées, chacune son rôle : cadrer, livrer, corriger |
| `tests` | les tests comme boussole : une main coche une liste de vérifications |
| `glossaire` | un vocabulaire partagé, écrit dans le projet : un livre ouvert, un terme repéré |
| `chef-de-produit` | vous décidez, l'agent exécute : une main plante le drapeau au bout du chemin |
| `tranche-verticale` | chaque ticket livre un morceau utilisable de bout en bout : une tranche sortie de toutes les couches |
| `industrie-et-code` | des industriels et des développeurs : une usine dont la façade porte les chevrons du code |
| `taches-automatisees` | l'IA prend ce qui ne demande pas un humain : un tapis qui emporte relances, comptes rendus et recherches |
| `autonomie` | ensuite, vous poursuivez seuls : des marches gravies, une flèche qui part plus loin |
| `engagements` | des engagements tenus à chaque projet : un document de trois points, scellé |
| `demande-verifiee` | de la demande au résultat vérifié : une demande, une page, et la loupe de la personne qui vérifie |

## Accessibilité

- Une illustration qui redit ce que le texte dit déjà est **décorative** : un lecteur d'écran ne la lit pas (`alt=""` ou `aria-hidden="true"`). C'est le cas ordinaire.
- Une illustration qui porte une information que le texte n'a pas reçoit un nom accessible, qui dit ce qu'elle apporte et non ce qu'elle montre. Mieux vaut d'abord écrire cette information dans le texte.
- Ce qui porte l'idée est à l'encre : il tient 3:1 sur les deux Disques (WCAG 1.4.11). L'orange et le Pierre ne portent jamais seuls une information, et le dessin se comprend en noir et blanc.

## À faire / À éviter

- **À faire** · Reflex · relecture : choisir le dessin qui dit l'idée du texte, et s'en passer quand la bibliothèque n'en a pas.
- **À éviter** · Reflex · relecture : poser une illustration pour remplir un vide.
- **À faire** · Reflex · relecture : montrer la capture du vrai outil quand le texte parle de l'outil.
- **À éviter** · Reflex · relecture : dessiner une fenêtre de navigateur ou une interface à la place de la capture.
- **À faire** · Reflex · relecture : demander un dessin par PR sur katalyx-design quand la bibliothèque n'a pas celui qu'il faut, et le juger à 160 px sur les deux Disques.
- **À éviter** · Reflex · relecture : recolorer un fichier du paquet, ou le sortir de son Disque.

## Jetons

Les illustrations ne définissent aucun jeton. L'usine lit leurs couleurs dans la source : `couleur.neutre.950` pour l'encre, `couleur.neutre.0` pour le papier, `couleur.pierre.moyen` pour le Pierre et `couleur.orange.aplat` pour l'orange. Elles sont écrites dans les images du paquet, qu'un site pose telles quelles.
