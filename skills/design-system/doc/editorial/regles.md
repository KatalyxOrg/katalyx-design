# Règles d'Éditorial

Les règles propres à la Déclinaison Éditorial : katalyx.fr et les documents rendus par `katalyx-doc` (mémos d'analyse, propositions, programmes de formation, présentations…). Elles s'ajoutent à celles du [Socle](../socle/regles.md), qui en donne la forme, les niveaux et les vérificateurs ; un identifiant est unique dans les trois `regles.md`.

Les douze vérifications de `katalyx-doc` (ADR 0010 et ses amendements) sont des règles Floor, sans option pour les contourner. Celles qui valent aussi pour le web sont dans le Socle : `police-hors-design-system` (vérification 1), `alt-manquant` (9), `lang-manquante` (10), `typographie-francaise` et `point-median` (11), `mots-creux` (12). Les autres sont ici.

## Floor

### Élévation

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `ombre-editorial` | Floor | relecture | Aucune ombre dans Éditorial, ni portée ni intérieure : la hiérarchie passe par l'Aplat, le filet et le blanc. Voir [Élévation](../socle/fondations/elevation.md#règles). | spec #23, récit 25 ; ADR 0004 |

### Vérifications de `katalyx-doc`

| Identifiant | Niveau | Vérificateur | Énoncé | Source |
|---|---|---|---|---|
| `police-non-chargee` | Floor | katalyx-doc | Toute police déclarée est chargée depuis le document lui-même ; aucune n'est remplacée en silence par Chrome. | ADR 0010 (vérification 1) |
| `glyphe-absent` | Floor | katalyx-doc | Tout caractère du texte existe dans la pile Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono : aucun ne tombe dans une police système. | ADR 0010 (vérification 2) |
| `page-fixe-debordee` | Floor | katalyx-doc | Une page de taille fixe (diapositive, couverture) ne déborde pas : rien n'est coupé. | ADR 0010 (vérification 3) |
| `image-cassee` | Floor | katalyx-doc | Toute image du document se charge. | ADR 0010 (vérification 4) |
| `document-non-autonome` | Floor | katalyx-doc | Le document ne fait aucune requête réseau : polices, images et scripts sont dans le fichier. | ADR 0006, 0010 (vérification 5) |
| `a-completer-restant` | Floor | katalyx-doc | Aucun marqueur `[À compléter]` ne reste dans un document livré. | ADR 0001, 0010 (vérification 6) |
| `pdf-police-etrangere` | Floor | katalyx-doc | Le PDF n'embarque que les polices du Socle (lu par `pdffonts`). | ADR 0010 (vérification 7) |
| `pdf-format` | Floor | katalyx-doc | Chaque page du PDF est en A4 ou en 960 × 540 pt. | ADR 0010 (vérification 8) |
