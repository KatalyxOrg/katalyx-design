# Icônes, Rédaction, e-mails et accessibilité : quatre règles du Socle

Quatre sujets transverses n'avaient pas encore de règle. Les Supports avaient déjà convergé sur deux d'entre eux sans l'avoir décidé : Lucide sert dans katalyx-site, kstart et parkour, et tous vouvoient. Les e-mails sont écrits à la main en HTML, Support par Support, et l'accessibilité n'est vérifiée nulle part.

Décidé au ticket [Questions transverses du Socle : icônes, Rédaction, e-mails, accessibilité](https://github.com/KatalyxOrg/katalyx-design/issues/22).

## Icônes

- **Lucide est le jeu d'icônes du Socle**, pour les deux Déclinaisons. On le prend tel quel, sans le redessiner, ce qui précise l'ADR 0008. Le trait est de 2, avec les extrémités arrondies d'origine. Trois tailles : 16, 20 et 24 px. Une icône est décorative par défaut (`aria-hidden`), et un bouton fait d'une seule icône porte un nom accessible.
- **Dans Éditorial, une icône a une fonction** : menu, lien externe, téléchargement. Elle ne décore jamais une liste, une carte ou un titre. Le carré orange reste la seule puce.
- **Floor** : aucun émoji en guise d'icône.

## Rédaction

- **Le Socle porte le ton** (concret, net, proche), **le Registre, la typographie française et les mots interdits.** Chaque Déclinaison a ses propres règles d'écriture :
  - Produit : des libellés à l'infinitif, et des messages d'erreur qui disent ce qui s'est passé, puis quoi faire ;
  - Éditorial : un titre qui donne la conclusion, et des chiffres sourcés.
- **Registre (Reflex)** : on vouvoie partout. Le tutoiement est réservé aux documents internes de `katalyx-doc` (ateliers, préparations). On écrit « nous » pour Katalyx, jamais « je ».
- **Floor, vérifié par un test** :
  - la typographie française : espace insécable avant « ; : ! ? », guillemets « », **pas de point médian** ;
  - une liste fermée de mots creux et de mots du registre IA.
- **Reflex** : pas de point d'exclamation.

## E-mails

- **Les e-mails transactionnels sont une Fondation du Socle**, et non un Modèle d'une Déclinaison : les SaaS et le site en envoient. La Fondation regroupe des règles et un gabarit unique. Elle entre en v1, puisque parkour et le starter envoient des invitations.
- **Le gabarit** reste toujours en clair (ADR 0011), et lisible si le client inverse les couleurs. Il est mis en page en tableaux et livré avec sa version texte :
  - une colonne de 600 px sur fond papier, sans aplat ;
  - un seul bouton orange `#E85431`, avec du texte `#161110` et un rayon 0 ;
  - un pied en texte secondaire, qui donne l'expéditeur et la raison de l'envoi ;
  - aucun pixel de suivi ;
  - le logo en PNG hébergé, avec `alt="Katalyx"`.
- **Les polices sont celles du système**, sans police web. C'est une exception nommée à la Signature typographique, inscrite en précision de l'ADR 0001.
- **Livraison** : `@katalyx/design` exporte une fonction TypeScript sans dépendance, qui renvoie le HTML et le texte. Chaque Support garde son moyen d'envoi (nodemailer, Resend).
- **Les e-mails commerciaux envoyés un à un** (prospection de parkour, relances du site) restent en texte brut, sans gabarit, et ne relèvent que de la Rédaction.

## Accessibilité

- **WCAG 2.2 AA, entièrement en Floor**, sur le web, sur Flutter et dans les PDF. Katalyx n'est pas soumis au RGAA et ne publie pas de déclaration.
- **Le contraste se vérifie sur les paires de jetons**, aplats compris, et non document par document.
- **Le PDF Éditorial est balisé**, avec l'ordre de lecture du DOM. La chaîne gagne deux vérifications Floor (amendement de l'ADR 0010).
- **Un passage manuel au lecteur d'écran** (VoiceOver, NVDA ou Orca) est exigé pour qu'une Fiche de Composant interactif Produit passe Prête. Les tests axe ne voient ni l'ordre d'annonce ni le focus d'un menu. **Bloque** la Fiche ce qui empêche de s'en servir : un contrôle inutilisable au clavier, un nom, un état ou une erreur non annoncés, un focus perdu. Une annonce maladroite ou trop bavarde devient une issue, et la Fiche passe Prête. Orca, seul lecteur du poste Linux du mainteneur, est admis depuis décembre 2026 ; il est moins répandu que les deux autres.

## Pistes écartées

- **Un jeu d'icônes maison à angles vifs**, comme chez Kather : il coûte cher, et aucun Support ne le demande.
- **Un Éditorial sans aucune icône** : l'interface du site en a besoin.
- **Le tutoiement dans les SaaS** : aucun Support ne tutoie aujourd'hui, et les clients y travaillent.
- **Les e-mails comme Modèle de Produit** : le site, qui relève d'Éditorial, en envoie aussi, et le Socle n'a pas de Composant.
- **Schibsted Grotesk en police web dans les e-mails** : Gmail et Outlook l'ignorent, et le rendu varierait d'un lecteur à l'autre.
- **Le logo remplacé par le mot « Katalyx » en texte** : le logo est une Signature.
- **react-email et MJML** : tous les Supports écrivent déjà leurs e-mails en HTML, et le paquet ne dépend d'aucun framework.
- **Un gabarit pour les e-mails de prospection** : un e-mail qui semble écrit par une personne sert la délivrabilité et le « proche ».
- **Une conformité RGAA déclarée** : aucune obligation, et l'AA de la WCAG en est le cœur.

## Conséquences

- kstart quitte Inter et ses boutons à 12 px dans ses e-mails. katalyx-site quitte `system-ui` et son bouton à texte blanc.
- Les tests de Rédaction et d'accessibilité dans les Supports se décident au ticket [Garde-fous dans les Supports](https://github.com/KatalyxOrg/katalyx-design/issues/15).
- L'export du gabarit d'e-mail trouve sa place au ticket [Organisation du dépôt et de ses paquets](https://github.com/KatalyxOrg/katalyx-design/issues/21).
