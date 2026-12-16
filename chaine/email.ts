// Les valeurs du gabarit des e-mails (ADR 0012, Fiche E-mails), lues dans la source des jetons et
// écrites dans un module TypeScript du paquet (`src/email/valeurs.ts`) : un e-mail n'a pas de
// variables CSS, et la fonction `email` ne dépend de rien, pas même du disque. Le gabarit ne choisit
// aucune valeur lui-même : chacune vient du jeton nommé ici. La version du paquet y est aussi écrite,
// pour l'URL du logo servie par jsDelivr ; `pnpm release` régénère après l'avoir changée.
import { couleurCss } from './controles.ts'
import type { Jeton, Source } from './lire.ts'
import { ENTETE, valeurCss } from './sorties.ts'

/** Ce que le gabarit emploie, et le jeton du Socle qui en donne la valeur. */
export const JETONS_DE_L_EMAIL = {
  papier: 'couleur.neutre.0',
  encre: 'couleur.neutre.950',
  texteSecondaire: 'couleur.neutre.600',
  orange: 'couleur.orange.aplat',
  orangeTexte: 'couleur.orange.texte-clair',
  police: 'police.systeme',
  colonne: 'dimension.email-colonne',
  rayon: 'dimension.rayon-aucun',
  tailleTexte: 'dimension.taille-texte-6',
  tailleTitre: 'dimension.taille-texte-8',
  taillePied: 'dimension.taille-texte-4',
  interligne: 'interligne.corps',
  interligneTitre: 'interligne.titre',
  graisseTitre: 'graisse.grasse',
  graisseBouton: 'graisse.demi-grasse',
  retraitBoutonVertical: 'dimension.espace-3',
  retraitBoutonHorizontal: 'dimension.espace-5',
  ecart: 'dimension.espace-4',
  ecartSection: 'dimension.espace-6',
  marge: 'dimension.espace-5',
} as const

/** La valeur d'un jeton telle que l'écrit un e-mail : hex, nombre de px, ou pile de polices. */
function valeurEmail(j: Jeton): string | number {
  if (j.type === 'color') return couleurCss(j.valeur as { hex: string })
  if (j.type === 'dimension') return (j.valeur as { value: number }).value
  if (j.type === 'number' || j.type === 'fontWeight') return j.valeur as number
  return valeurCss(j) ?? ''
}

/** La largeur et la hauteur d'un PNG, lues dans son en-tête IHDR. */
export function taillePng(png: Uint8Array): { largeur: number; hauteur: number } {
  const vue = new DataView(png.buffer, png.byteOffset, png.byteLength)
  return { largeur: vue.getUint32(16), hauteur: vue.getUint32(20) }
}

const litteral = (v: string | number) =>
  typeof v === 'number' ? String(v) : `'${v.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`

/**
 * Le module des valeurs de l'e-mail, ou des fautes si un jeton manque. Le logo, rendu en @2x, est
 * affiché à la moitié de sa taille.
 */
export function valeursEmail(
  source: Source,
  version: string,
  logo: { largeur: number; hauteur: number },
): { fautes: string[]; module: string } {
  // Le Socle est le même dans les deux Déclinaisons ; Éditorial n'a que le clair, comme l'e-mail.
  const jetons = source.appliquer({ declinaison: 'editorial', theme: 'clair' })
  const fautes: string[] = []
  const lignes = Object.entries(JETONS_DE_L_EMAIL).map(([cle, nom]) => {
    const j = jetons.get(nom)
    if (!j) fautes.push(`${nom} : jeton absent, le gabarit des e-mails l’emploie (${cle})`)
    return `  /** \`${nom}\` */\n  ${cle}: ${litteral(j ? valeurEmail(j) : '')},`
  })
  const module = [
    `// ${ENTETE}`,
    '// Les valeurs du gabarit des e-mails, depuis les jetons nommés dans chaine/email.ts.',
    '',
    '/** La version du paquet : celle du logo servi par jsDelivr. */',
    `export const VERSION = ${litteral(version)}`,
    '',
    '/** Le logo `logos/logo-email.png`, rendu en @2x, à sa taille d’affichage. */',
    `export const LOGO = { largeur: ${logo.largeur / 2}, hauteur: ${Math.round(logo.hauteur / 2)} }`,
    '',
    'export const VALEURS = {',
    ...lignes,
    '} as const',
    '',
  ].join('\n')
  return { fautes, module }
}
