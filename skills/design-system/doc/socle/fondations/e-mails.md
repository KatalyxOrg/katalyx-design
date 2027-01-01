---
nom: E-mails
statut: Prête
resume: Le gabarit unique des e-mails transactionnels, toujours en clair, sur les polices du système, et ses règles.
---

# E-mails

## Rôle

Les e-mails automatiques (invitation, réinitialisation, notification, relance, convocation, récapitulatif) sont une **Fondation du Socle**, et non un Modèle d'une Déclinaison : les SaaS de Produit et le site d'Éditorial en envoient (ADR 0012). La Fondation regroupe ces règles et **un gabarit unique**, livré par le paquet : une fonction TypeScript sans dépendance (`@katalyx/design/email`) qui renvoie le HTML et le texte. Chaque Support garde son moyen d'envoi.

- Le gabarit reste **toujours en clair**, quel que soit le choix du thème (ADR 0011), et reste lisible si le client mail inverse les couleurs.
- Il est mis en page **en tableaux**, et livré avec sa version texte.
- Il prend **les polices du système** : Gmail et Outlook ignorent les polices web. C'est l'exception nommée à la Signature « un seul couple typographique » (ADR 0001, précision).
- Le logo, l'orange du bouton et la sobriété du gabarit portent la reconnaissance.
- Le gabarit tient, dans un ordre fixe : le titre, les paragraphes (leurs retours à la ligne gardés) et les intertitres qui nomment leurs parties (une séance, « Vos contacts »), les listes de liens sous leur intertitre, le bouton et son adresse écrite en clair, les autres liens, la signature (le nom de la personne, puis KATALYX), et le pied avec son lien discret. Tout est facultatif, sauf le titre, les paragraphes et le pied.
- Un intertitre du corps a le dessin de celui des listes et colle à la partie qu'il nomme ; la version texte l'écrit en tête de sa partie. Le pied garde ses retours à la ligne : un organisme de formation y écrit sa raison sociale, son numéro de déclaration d'activité, son SIRET et son adresse, une mention par ligne.
- Elle ne fixe pas : un e-mail écrit et envoyé à la main (prospection, réponse), qui reste en texte brut, sans gabarit, et ne relève que de la [Rédaction](redaction.md). Un e-mail parti d'un programme, relance comprise, passe par le gabarit ([#77](https://github.com/KatalyxOrg/katalyx-design/issues/77)).

## Règles

- **Règle** · Reflex · relecture `email-hors-gabarit` : un e-mail automatique, relance comprise, passe par le gabarit du paquet.
- **Règle** · Floor · test `pixel-de-suivi` : aucun pixel de suivi.
- **Règle** · Floor · test `email-police-web` : les polices du système seulement.
- **Règle** · Reflex · relecture : une colonne de `dimension.email-colonne` sur le papier, sans aplat.
- **Règle** · Reflex · relecture : un seul bouton, orange (`couleur.orange.aplat`), au texte d'encre et au rayon `dimension.rayon-aucun`.
- **Règle** · Reflex · relecture : toute autre action est un lien en texte, en `couleur.orange.texte-clair`, souligné ; jamais un second bouton.
- **Règle** · Reflex · relecture : une [illustration](illustrations.md) n'a sa place qu'en tête d'un message d'accueil ou d'annonce, jamais dans un e-mail de service ; elle attend que le paquet la livre en PNG.
- **Règle** · Reflex · relecture : un pied en texte secondaire, qui dit qui envoie et pourquoi ; son lien (« Ne plus recevoir de relances ») reste discret, en texte secondaire souligné.
- **Règle** · Floor · relecture `logo-deforme` : le logo est le PNG du paquet (`logos/logo-email.png`), servi par jsDelivr à la version du paquet, avec `alt="Katalyx"`.

## Échelle ou valeurs

<!-- jetons:debut e-mail -->
| Jeton | Valeur | Emploi | Provenance |
|---|---|---|---|
| `dimension.email-colonne` | 600 px | la largeur de la colonne | ADR 0012 |
| `dimension.rayon-aucun` | 0 px | le rayon du bouton | ADR 0012 |
| `police.systeme` | `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` | la pile des polices du système (EML-1) | ADR 0012 |
| `dimension.taille-texte-6` | 16 px | le texte (EML-2) | #26 |
| `dimension.taille-texte-8` | 24 px | le titre (EML-2) | #26 |
| `dimension.taille-texte-4` | 13 px | le pied (EML-2) | #26 |
<!-- jetons:fin -->

- **Couleurs** : le papier `couleur.neutre.0` en fond, l'encre `couleur.neutre.950` en texte, `couleur.neutre.600` pour le pied, `couleur.orange.aplat` pour le seul bouton, avec l'encre dessus, `couleur.orange.texte-clair` pour les liens en texte. Écrites en hex dans le HTML de l'e-mail, qui n'a pas de variables : c'est le gabarit du paquet qui les écrit, depuis la source des jetons.
- **Logo** : `logos/logo-email.png`, le logo noir sur le papier (opaque, jamais transparent : un client qui inverse les couleurs le garderait lisible), 320 px de large, affiché à 160 px (au-dessus du minimum de 140 px). URL par défaut : `https://cdn.jsdelivr.net/npm/@katalyx/design@<version>/logos/logo-email.png`, que la fonction permet de remplacer.

### Tranché

Les questions de la Fiche ont été tranchées en [#26](https://github.com/KatalyxOrg/katalyx-design/issues/26), par un conseil de trois arbitres.

| Question | Décision |
|---|---|
| **EML-1** La pile des polices du système | `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` |
| **EML-2** Les tailles du gabarit | texte 16 px, titre 24 px, pied 13 px (crans 6, 8 et 4 de l'échelle) |

## Accessibilité

- Le texte tient l'AA sur le papier : l'encre (18,28:1), le texte secondaire du pied (5,65:1), l'encre sur le bouton orange (5,12:1), l'orange des liens en texte (5,71:1). Voir les paires de la [Couleur](couleur.md#accessibilité).
- Le bouton est un lien au texte explicite (« Accepter l'invitation »), jamais « Cliquez ici » (WCAG 2.4.4).
- Le logo porte `alt="Katalyx"` ; l'e-mail déclare sa langue (`lang="fr"`) ; la version texte dit tout ce que dit le HTML, dans le même ordre, chaque adresse en clair.

## À faire / À éviter

- **À faire** · Reflex · relecture `email-hors-gabarit` : appeler la fonction du paquet et envoyer son HTML et son texte.
- **À éviter** · Floor · test `email-police-web` : charger Schibsted Grotesk ou Inter dans un e-mail.
- **À faire** · Reflex · relecture : dire dans le pied pourquoi la personne reçoit l'e-mail.
- **À éviter** · Floor · test `pixel-de-suivi` : ajouter une image de suivi ou des liens traqués.
- **À éviter** · Floor · test `texte-sur-orange` : écrire en blanc sur le bouton orange.
- **À éviter** · Reflex · relecture : un second bouton pour une autre action (« On en reparle dans 1 mois ») ; c'est un lien en texte.

## Jetons

Les jetons vivent dans `tokens/socle.tokens.json`. Un e-mail n'a aucune variable CSS : `pnpm design:tokens` écrit les valeurs du gabarit dans `packages/design/src/email/valeurs.ts`, depuis les jetons nommés dans `chaine/email.ts` (couleurs, dont l'orange des liens, pile du système, tailles, interlignes, graisses, crans d'espacement), avec la version du paquet qui donne l'URL du logo. Le PNG du logo est produit par `pnpm design:tokens` dans `packages/design/logos/`.
