# Inventaire de Produit

La liste des Composants et des Modèles de la Déclinaison Produit, écrite à la main : c'est sa source (récit 23). Elle reprend la forme de celle de Kather et les décisions de l'[ADR 0013](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0013-inventaire-produit.md), prises au ticket [Inventaire des Composants et Modèles Produit](https://github.com/KatalyxOrg/katalyx-design/issues/20).

## Comment le lire

- **P1** : la Fiche passe Spécifiée avant que le code commence, et Prête au tag `v1.0.0`. Une entrée est P1 si elle existe déjà dans au moins deux Supports, ou si la migration d'un écran de parkour ne peut pas démarrer sans elle. L'ordre des P1 est celui des Fiches et de la migration de parkour : le **rang** donne la `0.x` qui les publie.
- **P2** : l'entrée est listée, sans Fiche.
- **P3** : l'entrée est candidate.
- **Plateformes** : `react` pour l'export `@katalyx/design/react` ; aucun Composant Flutter n'existe encore (ADR 0008). Un Modèle n'a aucun code dans le paquet : c'est une Fiche et un exemple, assemblés dans le Support (ADR 0013).
- **Orange** : ce que l'orange marque dans l'entrée, `action` (l'action principale), `sélection`, `focus`, ou `—`. Il ne marque jamais un statut (Floor `orange-en-statut`).
- **La règle du deuxième Support est stricte** : un besoin propre à parkour reste dans parkour (barre d'appel, qualification, multi-dial, kanban, chaîne d'e-mails). Seule exception : le Choix du thème (ADR 0011).

## P1

| Rang | Couche | Nom | Identifiant | Plateformes | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|---|
| 1 | Composant | Bouton | `Button` | react | P1 | action | `primary`, `secondary`, `ghost`, `danger` ; `sm`, `md` ; `loading` accessible ; `render` pour les liens ; texte à l'encre sur l'orange ; nom exigé pour une icône seule. `outline`, `link` et `lg` disparaissent. |
| 1 | Composant | Champ | `TextField` | react | P1 | focus | `Input` ; libellé obligatoire, aide et erreur reliées, `useId`. `type="search"` remplace les recherches faites main. |
| 1 | Composant | Zone de texte | `TextArea` | react | P1 | focus | `Textarea` ; l'API du Champ, aide comprise. |
| 1 | Composant | Liste de choix | `Select` | react | P1 | focus | `<select>` natif ; l'API du Champ ; les `<select>` bruts des filtres. |
| 1 | Composant | Case à cocher | `Checkbox` | react | P1 | sélection | `Checkbox` ; id par `useId`, aide et erreur reliées. |
| 1 | Composant | Choix unique | `RadioGroup` | react | P1 | sélection | Les boutons radio bruts ; radios natifs dans un `fieldset`, légende obligatoire, aide et erreur reliées. Passé de P2 à P1 pour kstart, publié par la `1.1.0`. |
| 1 | Composant | Choix multiple | `CheckboxGroup` | react | P1 | sélection | Les cases à cocher posées à la suite sous un titre ; légende obligatoire, aide et erreur reliées au groupe, `aria-invalid` sur chaque case. Ajouté pour kstart (#105). |
| 2 | Composant | Statut | `Status` | react | P1 | — | La part statut de `Badge`, les badges de statut et les pastilles rondes. Plus d'orange en statut. |
| 2 | Composant | Étiquette | `Tag` | react | P1 | — | La part neutre de `Badge`. |
| 3 | Composant | Fenêtre | `Dialog` | react | P1 | — | Corrige `close()`, le focus initial et son retour, l'écouteur `cancel`, `aria-describedby` ; bouton Fermer par défaut. `DialogTrigger` et `DialogClose` disparaissent. |
| 3 | Composant | Panneau | `Panel` | react | P1 | — | `Sheet`, et le panneau de prise de rendez-vous fait main. Modal ou non. |
| 3 | Composant | Confirmation | `ConfirmDialog` | react | P1 | action | `window.confirm` et les confirmations recodées. |
| 4 | Composant | Menu | `Menu` | react | P1 | focus | `DropdownMenu` et les menus recodés ; porte aussi les filtres déroulants. Sur Base UI. |
| 4 | Composant | Infobulle | `Tooltip` | react | P1 | — | Les `title` ; elle s'ouvre au focus comme au survol. Sur Base UI. |
| 5 | Composant | Onglets | `Tabs`, `TabLinks` | react | P1 | — | La copie la plus avancée (flèches, Début et Fin) ; soulignement à l'encre. Les Onglets à adresses (`TabLinks`), des liens au même dessin, remplacent les Boutons alignés de kstart (#99). |
| 5 | Composant | Choix segmenté | `SegmentedControl` | react | P1 | sélection | La part bascule de `FilterBar` ; `radiogroup` aux flèches. |
| 5 | Composant | Compteurs de statut | `StatusCounters` | react | P1 | sélection | La part statut de `FilterBar` et les barres de compteurs ; à la fois compteur et filtre. |
| 5 | Composant | Table | `Table` | react | P1 | sélection | Tri par `<button>`, en-tête collant, chiffres tabulaires, ligne active à trait orange, ligne cliquable. |
| 5 | Composant | Pagination | `Pagination` | react | P1 | — | Les paginations recodées dans plusieurs Supports. |
| 5 | Composant | Liste de définitions | `DefinitionList` | react | P1 | — | `InfoBlock` ; le corps de la fiche. |
| 6 | Composant | Barre latérale | `Sidebar` | react | P1 | sélection | Les barres latérales et la barre d'en-tête ; Aplat, `aria-current`, Panneau modal sur mobile. |
| 6 | Composant | Menu de l'utilisateur | `UserMenu` | react | P1 | — | Le bouton de déconnexion et l'avatar inerte. |
| 6 | Composant | En-tête de page | `PageHeader` | react | P1 | — | Les en-têtes de page recodés ; fil d'Ariane en prop. |
| 6 | Composant | Choix du thème | `ThemeChoice` | react | P1 | sélection | La seule media query (ADR 0011) : Système, Clair, Sombre, mémorisé sur l'appareil. |
| 7 | Composant | Annonce | `Toaster` | react | P1 | — | Le `<Toaster>` recopié dans chaque layout. |
| 7 | Composant | Avis | `Notice` | react | P1 | — | `StatusMessage` ; `role="status"` ou `role="alert"`. |
| 7 | Composant | État vide | `EmptyState` | react | P1 | — | `EmptyState`. |
| 7 | Composant | Squelette | `Skeleton` | react | P1 | — | `Skeleton` ; `aria-hidden`. |
| 7 | Composant | Barre de progression | `ProgressBar` | react | P1 | — | Les `div` à largeur en `style`. |
| 7 | Composant | Carte | `Card` | react | P1 | — | `Card` et ses sous-composants ; un conteneur seul. |
| 8 | Modèle | Enveloppe | — | — | P1 | — | Les shells des Supports. |
| 8 | Modèle | Liste et sa fiche | — | — | P1 | — | La liste de leads et sa fiche latérale ; avec sa variante de travail à la chaîne (fiche toujours ouverte, codée dans parkour). |
| 8 | Modèle | Écran d'accès | — | — | P1 | — | Connexion, inscription, invitation, consentement OAuth. |

## P2

| Couche | Nom | Identifiant | Plateformes | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|
| Composant | Lien | `Link` | react | P2 | focus | Les liens stylés à la main ; un lien n'est pas un Bouton. |
| Composant | Chiffre clé | `Stat` | react | P2 | — | La carte KPI recodée, sans icône sur pastille orange clair. |
| Composant | Portrait | `Avatar` | react | P2 | — | `Avatar`, avec `role="img"`. |
| Composant | Interrupteur | `Switch` | react | P2 | sélection | Les bascules faites main. |
| Composant | Envoi de fichier | `FileDrop` | react | P2 | focus | Les zones de dépôt recodées. |
| Composant | Champ à copier | `CopyField` | react | P2 | focus | Les champs à copier des invitations et des clés. |
| Modèle | Tableau de bord | — | — | P2 | — | Les accueils à chiffres clés. |

## P3

| Couche | Nom | Identifiant | Plateformes | Priorité | Orange | Remplace |
|---|---|---|---|---|---|---|
| Composant | Combobox | `Combobox` | react | P3 | focus | Les listes à saisie ; sur Base UI. |
| Composant | Carte flottante | `Popover` | react | P3 | — | Un seul Support l'emploie. |
| Composant | Barre d'actions groupées | — | react | P3 | — | Propre à parkour. |
| Composant | Frise | — | react | P3 | — | Propre à parkour. |
| Composant | Lecteur audio | — | react | P3 | — | Propre à parkour. |

## Retirés

Le paquet n'exporte aucun de ces éléments : leur emploi est Floor (`element-deprecie`, vérifiée par le lint dans les Supports).

| Élément | Remplaçant |
|---|---|
| `Badge` | [Statut](composants/statut.md) pour un état, [Étiquette](composants/etiquette.md) pour un classement |
| `Sheet` | [Panneau](composants/panneau.md), modal ou non |
| `FilterBar` | Compteurs de statut et Choix segmenté (rang 5) |
| `InfoBlock` | Liste de définitions (rang 5) |
| `StatusMessage` | Avis (rang 7) |
| `DropdownMenu` | [Menu](composants/menu.md) |

## Hors inventaire

- Les dates et les heures : des Champs natifs (`type="date"`, `type="time"`).
- Le rendu Markdown d'un seul Support.
- Les logos de produit, qui restent dans leur Support (la marque Katalyx est une Fondation du Socle).
- Le sélecteur d'organisation, qui reste une Liste de choix.
