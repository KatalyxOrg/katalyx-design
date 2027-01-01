---
nom: Figure
identifiant: [k-figure]
statut: Prête
resume: Une image ou un schéma et sa légende, avec un emplacement visible tant que l'image manque.
rendus: [écran, A4, diapo, web]
orange: —
lies: [Section, Motif, Bandeau]
---

# Figure

## Usage

Montrer ce qu'un texte dirait moins bien : un schéma d'architecture, une capture d'écran, un graphique. Chaque Figure a sa légende, qui dit ce qu'il faut y voir.

- Un schéma s'écrit en SVG dans le document, avec les rôles d'Éditorial pour couleurs : il reste net à l'impression et ne fait aucune requête.
- Une image (capture, photo) s'embarque en data URI : le document reste autonome (`document-non-autonome`).
- Une image qui manque encore se pose comme un emplacement visible : le rendu refuse alors le document tant qu'il reste (`a-completer-restant`). Rien n'est remplacé par une image d'illustration.
- Présenter des personnes une à une, chacune avec son nom et son rôle, est le travail de l'[Équipe](equipe.md), pas de plusieurs Figures côte à côte.

## Anatomie

- `k-figure` : un `<figure>`.
- L'image (`<img>` avec `alt`) ou le schéma (`<svg role="img" aria-label="…">`), à pleine largeur de la colonne au plus.
- `k-figure__legende` : un `<figcaption>`, au corps de la légende du rendu, en `texte-secondaire`.
- `k-figure__emplacement` : à la place de l'image, un bloc sur le fond discret qui dit ce qui manque, avec le marqueur `[À compléter : …]`.

## Variantes

- Image : `<img>` en data URI.
- Schéma : `<svg>` en ligne.
- Emplacement : `k-figure__emplacement`, pour un brouillon seulement.
- `k-figure--fond-perdu` : la photo remplit tout son cadre (`object-fit: cover`), sans légende ; c'est le cadre qui en donne la taille, dans la [Diapositive avec photo](../modeles/diapositive-avec-photo.md) ou la [Couverture](couverture.md) (#95).
- `k-figure--devant` : une capture posée devant un [Bandeau](bandeau.md), avec l'ombre du recouvrement, sur la [Diapositive de capture](../modeles/diapositive-de-capture.md) ([ADR 0021](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0021-la-direction-d-contraste-des-documents.md)).
- **Sur le web, derrière un bloc de texte** : la photo prend la largeur de la page, et un bloc opaque (`aplat`) recouvre son bas, avec l'ombre `ombre-recouvrement` ([ADR 0023](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0023-la-direction-d-sur-le-web.md)). Il ne couvre aucun visage. La légende reste hors du bloc, sur le fond.
- **Sur le web, devant le X** : dans l'[Ouverture de page](../modeles/ouverture-de-page.md) et le footer, la photo porte l'ombre, et sa légende est sur un bloc opaque.
- **Photo de reportage** (#109) : une photo réelle de Katalyx (une séance, l'équipe, les locaux) dont la légende dit la scène (qui, où, quand) au lieu de ce qu'il faut retenir. Une précision (le crédit, la date, l'accord) va dans `k-figure__note`, sous la légende, en `texte-secondaire`. C'est la photo légendée de katalyx.fr : la légende n'y prend ni carré orange ni autre repère.
- Le **point focal** d'une photo recadrée se règle par `style="--k-point-focal: 50% 25%"` sur la Figure (un `object-position`, centré par défaut) : les visages restent dans le cadre.

<!-- exemple figure:schema -->

<!-- exemple figure:photo -->

<!-- exemple figure:emplacement -->

<!-- exemple figure:web -->

## Comportement

Aucune interactivité.

## Impression

- Une Figure ne se coupe jamais, légende comprise : `break-inside: avoid`.
- Une Figure plus haute qu'une demi-page A4 se réduit, ou passe sur une Section qui commence une page (`k-section--saut`).

## Écran étroit

Sous 48 rem de large (voir la Fondation [Espacement](../../socle/fondations/espacement.md#lécran-étroit)) :

- La Figure prend toute la largeur de la colonne ; l'image garde son rapport, et une photo à fond perdu garde son point focal (`--k-point-focal`).
- La légende reste sous l'image, sur un bloc opaque quand le X est derrière.
- Un bloc de texte ne recouvre plus la photo : il passe sous elle et sa légende, sans ombre.
- Une image web propose plusieurs largeurs (`srcset` avec des descripteurs `w`) et dit sa largeur affichée (`sizes="(max-width: 48rem) 100vw, …"`), pour que l'écran étroit ne charge pas la version large. Un document de `katalyx-doc` garde son image unique en data URI.

## Rédaction

- **Règle** · Reflex · relecture : la légende d'une photo de reportage dit qui, où et quand (« Séance du Format Appliqué, Marseille, octobre 2026 ») ; jamais une ambiance.
- **Règle** · Reflex · relecture : la légende dit ce que la Figure montre et ce qu'il faut en retenir (« La chaîne : un HTML en entrée, un HTML et un PDF vérifiés en sortie »), pas « Figure 1 ».
- **Règle** · Floor · relecture `rien-d-invente` : aucune image générée pour illustrer, aucune capture retouchée ; une image qui manque reste un emplacement `[À compléter : …]`.

## Accessibilité

- Toute image porte un `alt` qui dit ce qu'elle apporte, vide (`alt=""`) seulement si la légende dit tout (`alt-manquant`, vérification 9 de `katalyx-doc`).
- Un schéma SVG porte `role="img"` et un `aria-label` (ou un `<title>`) qui en donne le sens ; un SVG purement décoratif porte `aria-hidden="true"`.
- Le texte d'un schéma est du texte SVG, dans les polices du Socle : il passe les vérifications de glyphes et de typographie.

## À faire / À éviter

- **À faire** · Floor · katalyx-doc, test `alt-manquant` : donner à chaque image un `alt`, à chaque schéma un `aria-label`.
- **À éviter** · Floor · katalyx-doc `image-cassee` : livrer une Figure dont l'image ne se charge pas.
- **À faire** · Floor · katalyx-doc `a-completer-restant` : poser un emplacement `[À compléter : …]` tant que l'image manque, et le remplacer avant de livrer.
- **À éviter** · Floor · katalyx-doc `document-non-autonome` : lier une image par une adresse réseau au lieu de l'embarquer.
- **À éviter** · Floor · relecture `imagerie-ia` : illustrer par un cerveau, un robot ou une étincelle.

- **À faire** · Floor · relecture `photo-hors-katalyx` : ne montrer de personnes, de locaux ou de séances que sur des photos de Katalyx ou de ses clients, avec leur accord.
- **À éviter** · Reflex · relecture : recadrer une photo à fond perdu sans régler son point focal, au risque de couper un visage.

## Jetons consommés

`texte-secondaire`, `fond-discret`, `taille-legende-a4`, `taille-legende-diapo`, `taille-legende-diapo-lecture`, `taille-legende-ecran` (par `--k-rendu-legende`), `espace-2`, `espace-5`, `espace-8`, `ombre-recouvrement` (devant un Bandeau ; sur le web, devant le X ou sous un bloc de texte). Un schéma prend en plus `texte`, `trait`, `aplat` et `sur-aplat` pour ses traits et ses boîtes.

## Balisage

Une image, un schéma, ou l'emplacement d'une image à venir ; chacun avec sa légende.

```html
<figure class="k-figure">
  <img src="data:image/png;base64,…" alt="La page d'accueil de katalyx.fr, à l'écran">
  <figcaption class="k-figure__legende">La page d'accueil, telle qu'elle s'affiche à la première visite.</figcaption>
</figure>

<figure class="k-figure">
  <svg viewBox="0 0 600 120" role="img" aria-label="Un HTML entre dans katalyx-doc, qui livre un HTML et un PDF vérifiés">…</svg>
  <figcaption class="k-figure__legende">La chaîne : une source, deux livrables vérifiés.</figcaption>
</figure>

<figure class="k-figure">
  <img src="data:image/jpeg;base64,…" alt="Cinq dirigeants autour d'une table, ordinateurs ouverts, pendant l'atelier">
  <figcaption class="k-figure__legende">Séance du Format Appliqué, à Marseille, en octobre 2026.<span class="k-figure__note">Photo Katalyx, publiée avec l'accord des participants.</span></figcaption>
</figure>

<figure class="k-figure">
  <div class="k-figure__emplacement">[À compléter : capture de l'écran de connexion]</div>
  <figcaption class="k-figure__legende">L'écran de connexion.</figcaption>
</figure>
```
