---
nom: E-mails
statut: Brouillon
resume: Le gabarit unique des e-mails transactionnels, toujours en clair, sur les polices du système, et ses règles.
---

# E-mails

## Rôle

Les e-mails transactionnels (invitation, réinitialisation, notification) sont une **Fondation du Socle**, et non un Modèle d'une Déclinaison : les SaaS de Produit et le site d'Éditorial en envoient (ADR 0012). La Fondation regroupe ces règles et **un gabarit unique**, livré par le paquet : une fonction TypeScript sans dépendance (`@katalyx/design/email`) qui renvoie le HTML et le texte. Chaque Support garde son moyen d'envoi.

- Le gabarit reste **toujours en clair**, quel que soit le choix du thème (ADR 0011), et reste lisible si le client mail inverse les couleurs.
- Il est mis en page **en tableaux**, et livré avec sa version texte.
- Il prend **les polices du système** : Gmail et Outlook ignorent les polices web. C'est l'exception nommée à la Signature « un seul couple typographique » (ADR 0001, précision).
- Le logo, l'orange du bouton et la sobriété du gabarit portent la reconnaissance.
- Elle ne fixe pas : les e-mails commerciaux envoyés un à un (prospection, relances), qui restent en texte brut, sans gabarit, et ne relèvent que de la [Rédaction](redaction.md).

## Règles

- **Règle** · Reflex · relecture `email-hors-gabarit` : un e-mail transactionnel passe par le gabarit du paquet.
- **Règle** · Floor · test `pixel-de-suivi` : aucun pixel de suivi.
- **Règle** · Floor · test `email-police-web` : les polices du système seulement.
- **Règle** · Reflex · relecture : une colonne de `dimension.email-colonne` sur le papier, sans aplat.
- **Règle** · Reflex · relecture : un seul bouton, orange (`couleur.orange.aplat`), au texte d'encre et au rayon `dimension.rayon-aucun`.
- **Règle** · Reflex · relecture : un pied en texte secondaire, qui dit qui envoie et pourquoi.
- **Règle** · Floor · relecture `logo-deforme` : le logo est le PNG du paquet (`logos/logo-email.png`), servi par jsDelivr à la version du paquet, avec `alt="Katalyx"`.

## Échelle ou valeurs

<!-- jetons:debut e-mail -->
| Jeton | Valeur | Emploi | Provenance |
|---|---|---|---|
| `dimension.email-colonne` | 600 px | la largeur de la colonne | ADR 0012 |
| `dimension.rayon-aucun` | 0 px | le rayon du bouton | ADR 0012 |
| `police.systeme` | `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` | la pile des polices du système (EML-1) | ADR 0012 |
| `dimension.taille-texte-6` | 16 px | le texte (EML-2) | proposition |
| `dimension.taille-texte-8` | 24 px | le titre (EML-2) | proposition |
| `dimension.taille-texte-4` | 13 px | le pied (EML-2) | proposition |
<!-- jetons:fin -->

- **Couleurs** : le papier `couleur.neutre.0` en fond, l'encre `couleur.neutre.950` en texte, `couleur.neutre.600` pour le pied, `couleur.orange.aplat` pour le seul bouton, avec l'encre dessus. Écrites en hex dans le HTML de l'e-mail, qui n'a pas de variables : c'est le gabarit du paquet qui les écrit, depuis la source des jetons.
- **Logo** : `logos/logo-email.png`, le logo noir sur le papier (opaque, jamais transparent : un client qui inverse les couleurs le garderait lisible), 320 px de large, affiché à 160 px (au-dessus du minimum de 140 px). URL par défaut : `https://cdn.jsdelivr.net/npm/@katalyx/design@<version>/logos/logo-email.png`, que la fonction permet de remplacer.

### À trancher

| Question | Proposée | Autre option | Provenance |
|---|---|---|---|
| **EML-1** La pile des polices du système | `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` | `Arial, Helvetica, sans-serif`, plus prévisible d'un client à l'autre | ADR 0012 (« polices du système », sans pile) |
| **EML-2** Les tailles du gabarit | texte 16 px, titre 24 px, pied 13 px (crans 6, 8 et 4 de l'échelle) | texte 15 px, hors échelle | aucun relevé |

## Accessibilité

- Le texte tient l'AA sur le papier : l'encre (18,28:1), le texte secondaire du pied (5,65:1), l'encre sur le bouton orange (5,12:1). Voir les paires de la [Couleur](couleur.md#accessibilité).
- Le bouton est un lien au texte explicite (« Accepter l'invitation »), jamais « Cliquez ici » (WCAG 2.4.4).
- Le logo porte `alt="Katalyx"` ; l'e-mail déclare sa langue (`lang="fr"`) ; la version texte dit tout ce que dit le HTML.

## À faire / À éviter

- **À faire** · Reflex · relecture `email-hors-gabarit` : appeler la fonction du paquet et envoyer son HTML et son texte.
- **À éviter** · Floor · test `email-police-web` : charger Schibsted Grotesk ou Inter dans un e-mail.
- **À faire** · Reflex · relecture : dire dans le pied pourquoi la personne reçoit l'e-mail.
- **À éviter** · Floor · test `pixel-de-suivi` : ajouter une image de suivi ou des liens traqués.
- **À éviter** · Floor · test `texte-sur-orange` : écrire en blanc sur le bouton orange.

## Jetons

Les jetons vivent dans `tokens/socle.tokens.json`. Un e-mail n'a aucune variable CSS : `pnpm design:tokens` écrit les valeurs du gabarit dans `packages/design/src/email/valeurs.ts`, depuis les jetons nommés dans `chaine/email.ts` (couleurs, pile du système, tailles, interlignes, graisses, crans d'espacement), avec la version du paquet qui donne l'URL du logo. Le PNG du logo est produit par `pnpm design:tokens` dans `packages/design/logos/`.
