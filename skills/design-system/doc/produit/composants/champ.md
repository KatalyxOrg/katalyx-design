---
nom: Champ
identifiant: [TextField]
statut: Prête
resume: Une saisie sur une ligne, avec son libellé, son aide et son erreur reliés au champ.
plateformes: [react]
orange: focus
lies: [TextArea, Select, Checkbox]
---

# Champ

## Usage

Le Champ recueille une saisie courte : un nom, une adresse, un numéro, une date. Il remplace `Input`, dont l'erreur n'était pas reliée au champ et dont l'`id` était tiré du libellé (deux champs « Nom » sur un écran partageaient le même).

- Un texte de plusieurs lignes prend la [Zone de texte](zone-de-texte.md) ; un choix dans une liste fermée, la [Liste de choix](liste-de-choix.md).
- `type="search"` sert à toutes les recherches d'un écran : il remplace les recherches faites main.
- Une date ou une heure reste un Champ natif (`type="date"`, `type="time"`) : il n'y a pas de sélecteur de date dans l'inventaire.

## Anatomie

1. **Libellé** : un `<label>` relié au champ, au-dessus, `taille-corps`, `graisse-demi-grasse`. Toujours écrit ; `hideLabel` le garde pour le lecteur d'écran sans l'afficher.
2. **Champ** : un `<input>` natif, haut de `hauteur-controle`, sur `surface`, contour `trait-controle` de 1 px, rayon `rayon`.
3. **Loupe** (recherche seulement) : une icône Lucide de 16 px à gauche, décorative.
4. **Aide** (facultative) : une phrase sous le champ, `taille-legende`, `texte-secondaire`.
5. **Erreur** (facultative) : une phrase sous l'aide, `taille-legende`, `erreur`.

## Variantes

| Prop | Valeurs | Effet |
|---|---|---|
| `type` | `text` (défaut), `email`, `password`, `tel`, `url`, `number`, `date`, `time`, `datetime-local` | le clavier et la validation du navigateur |
| | `search` | la loupe, le rôle `searchbox` |
| `hideLabel` | `true` | le libellé reste pour le lecteur d'écran, masqué à l'écran (un filtre dans une barre) |

<!-- exemple champ:recherche -->

## États

| État | Rendu |
|---|---|
| Repos | contour `trait-controle`, invite en `texte-secondaire` |
| Survol | inchangé : le curseur suffit |
| Focus | anneau `focus` autour du champ, instantané |
| Rempli | texte `texte` |
| Erreur | contour `erreur`, message d'erreur dessous, `aria-invalid` |
| Désactivé | `disabled` natif, opacité 50 % |

En sombre, le champ reste sur `surface` : l'erreur garde l'AA, ce qu'elle perdrait sur `surface-relevee`.

<!-- exemple champ:etats -->

## Comportement

- Le Champ est contrôlé ou non, comme un `<input>` : `value` et `onChange`, ou `defaultValue`.
- L'erreur vient de l'appelant, après l'envoi ou à la sortie du champ : le Champ ne valide rien lui-même.
- Le focus va dans le champ par Tab ou par un clic sur le libellé.

## Rédaction

- **Règle** · Reflex · relecture : le libellé nomme la donnée (« Adresse e-mail »), sans deux-points ni astérisque.
- **Règle** · Reflex · relecture : l'erreur dit ce qui s'est passé, puis quoi faire (« Cette adresse n'a pas de @ : ajoutez-le. »).
- **Règle** · Reflex · relecture : l'invite (`placeholder`) donne un exemple, jamais la consigne, qui va dans l'aide.
- **Règle** · Floor · lint, katalyx-doc `typographie-francaise` : espace insécable avant les deux-points d'une aide ou d'une erreur.

## Accessibilité

- Le libellé est relié par `htmlFor` ; l'aide et l'erreur par `aria-describedby`, dans cet ordre ; l'erreur pose `aria-invalid` (WCAG 1.3.1, 3.3.1).
- L'`id` vient de `useId` (ou de la prop `id`), jamais du libellé : deux Champs homonymes restent distincts.
- Le contour `trait-controle` tient 3:1 sur `surface` et `fond`, dans les deux thèmes (WCAG 1.4.11).
- Le libellé masqué reste lu (`sr-only`) : un Champ n'est jamais nommé par sa seule invite.

| Touche | Effet |
|---|---|
| Tab | entre dans le champ |
| Échap | vide une recherche (natif) |

Le passage au lecteur d'écran est exigé pour que la Fiche passe Prête.

## À faire / À éviter

- **À faire** · Reflex · relecture : relier chaque message au champ par l'aide ou l'erreur du Champ, jamais par un paragraphe posé à côté.
- **À éviter** · Reflex · relecture : un champ nommé par sa seule invite, sans libellé.
- **À faire** · Reflex · relecture : `type="search"` et un libellé masqué pour la recherche d'une liste.
- **À éviter** · Reflex · lint `classname-visuel` : changer le contour ou la hauteur d'un Champ par `className`.
- **À faire** · Floor · relecture `anneau-de-focus` : garder l'anneau de focus du Champ, jamais `outline: none` sans remplaçant.
- **À éviter** · Floor · relecture `sens-par-la-couleur-seule` : signaler une erreur par le contour rouge seul, sans message.

## Jetons consommés

<!-- jetons:debut champ -->
| Jeton | Clair | Sombre | Emploi |
|---|---|---|---|
| `surface` | `#fdfcfc` | `#38312f` | le fond du champ |
| `trait-controle` | `#888280` | `#a9a3a2` | le contour |
| `texte` | `#161110` | `#f8f5f4` | la saisie, le libellé |
| `texte-secondaire` | `#6b6463` | `#cbc6c5` | l'invite, l'aide, la loupe |
| `erreur` | `#b1243b` | `#e7809b` | le contour et le message d'erreur |
| `focus` | `#e85431` | `#fb906a` | l'anneau de focus |
| `rayon` | 4 px | 4 px | l'arrondi |
| `hauteur-controle` | 32 px | 32 px | la hauteur |
| `taille-corps` | 13 px | 13 px | la saisie, le libellé |
| `taille-legende` | 12 px | 12 px | l'aide, l'erreur |
<!-- jetons:fin -->

## Contrat d'API

```tsx
<TextField
  label="Adresse e-mail"
  type="email"
  hint="Celle du décideur."
  error={erreurs.email}
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
<TextField type="search" label="Rechercher un lead" hideLabel />
```

| Prop | Type | Défaut | Rôle |
|---|---|---|---|
| `label` | `string` | exigé | le libellé, qui nomme le champ |
| `hint` | `string` | — | l'aide, reliée par `aria-describedby` |
| `error` | `string` | — | l'erreur, reliée, qui pose `aria-invalid` |
| `hideLabel` | `boolean` | `false` | masque le libellé à l'écran |
| `type` | voir Variantes | `'text'` | le type natif |
| `id` | `string` | `useId()` | l'id du champ |
| `className` | `string` | — | la mise en page du bloc (libellé, champ, aide) |
| `ref` | `Ref<HTMLInputElement>` | — | l'`<input>` |

Les autres attributs d'`<input>` passent au champ.
