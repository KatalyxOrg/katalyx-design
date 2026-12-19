// Généré par `pnpm design:tokens` depuis tokens/ (ADR 0009) : ne pas modifier à la main.
// Les valeurs du gabarit des e-mails, depuis les jetons nommés dans chaine/email.ts.

/** La version du paquet : celle du logo servi par jsDelivr. */
export const VERSION = '1.4.0-rc.1'

/** Le logo `logos/logo-email.png`, rendu en @2x, à sa taille d’affichage. */
export const LOGO = { largeur: 160, hauteur: 35 }

export const VALEURS = {
  /** `couleur.neutre.0` */
  papier: '#fdfcfc',
  /** `couleur.neutre.950` */
  encre: '#161110',
  /** `couleur.neutre.600` */
  texteSecondaire: '#6b6463',
  /** `couleur.orange.aplat` */
  orange: '#e85431',
  /** `couleur.orange.texte-clair` */
  orangeTexte: '#b53a1c',
  /** `police.systeme` */
  police: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
  /** `dimension.email-colonne` */
  colonne: 600,
  /** `dimension.rayon-aucun` */
  rayon: 0,
  /** `dimension.taille-texte-6` */
  tailleTexte: 16,
  /** `dimension.taille-texte-8` */
  tailleTitre: 24,
  /** `dimension.taille-texte-4` */
  taillePied: 13,
  /** `interligne.corps` */
  interligne: 1.45,
  /** `interligne.titre` */
  interligneTitre: 1.15,
  /** `graisse.grasse` */
  graisseTitre: 700,
  /** `graisse.demi-grasse` */
  graisseBouton: 600,
  /** `dimension.espace-3` */
  retraitBoutonVertical: 12,
  /** `dimension.espace-5` */
  retraitBoutonHorizontal: 24,
  /** `dimension.espace-4` */
  ecart: 16,
  /** `dimension.espace-6` */
  ecartSection: 32,
  /** `dimension.espace-5` */
  marge: 24,
} as const
