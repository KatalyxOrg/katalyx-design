// `@katalyx/design/email` : le gabarit unique des e-mails transactionnels (ADR 0012, Fiche
// E-mails). Une fonction sans dépendance, qui tourne partout (Node, edge) et renvoie le HTML et sa
// version texte ; chaque Support garde son moyen d'envoi. Le gabarit reste toujours en clair, en
// tableaux, sur les polices du système, avec un seul bouton orange au texte d'encre et au rayon nul,
// un pied qui dit qui envoie et pourquoi, et aucun pixel de suivi. Toutes ses valeurs viennent des
// jetons, par `valeurs.ts`, que `pnpm design:tokens` écrit.
import { LOGO, VALEURS as V, VERSION } from './valeurs.ts'

export interface Email {
  /** L'objet de l'e-mail, repris dans le `<title>` du HTML. */
  objet: string
  /** Le titre, qui dit ce qui se passe (« Vous êtes invité à rejoindre l'espace »). */
  titre: string
  /** Le corps, un paragraphe par entrée, en texte brut. */
  paragraphes: string[]
  /** Le seul bouton : un libellé qui dit ce qu'il fait, jamais « Cliquez ici ». */
  bouton?: { libelle: string; url: string }
  /** Le pied : qui envoie, et pourquoi la personne reçoit cet e-mail. */
  pied: { expediteur: string; raison: string }
  /** L'URL du logo, pour la surcharger ; par défaut, le PNG du paquet servi par jsDelivr. */
  logo?: string
}

export interface EmailRendu {
  html: string
  texte: string
}

/** L'URL du logo des e-mails : le PNG du paquet, servi par jsDelivr à la version du paquet. */
export const LOGO_EMAIL = `https://cdn.jsdelivr.net/npm/@katalyx/design@${VERSION}/logos/logo-email.png`

const echapper = (texte: string) =>
  texte
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/** Un attribut `style` : px pour les nombres non nuls, et apostrophes pour les noms de police. */
const style = (declarations: Record<string, string | number>) =>
  Object.entries(declarations)
    .map(([propriete, valeur]) =>
      typeof valeur === 'number'
        ? `${propriete}: ${valeur === 0 ? '0' : `${valeur}px`}`
        : `${propriete}: ${valeur.replaceAll('"', "'")}`,
    )
    .join('; ')

const texteCourant = {
  margin: '0',
  'font-family': V.police,
  'font-size': V.tailleTexte,
  'line-height': String(V.interligne),
  color: V.encre,
}

/** Une ligne de la colonne : une cellule, avec l'écart qui la suit. */
const ligne = (contenu: string, ecart: number) =>
  `<tr><td style="${style({ padding: `0 0 ${ecart}px 0` })}">${contenu}</td></tr>`

export function email(e: Email): EmailRendu {
  const titre = `<h1 style="${style({ ...texteCourant, 'font-size': V.tailleTitre, 'line-height': String(V.interligneTitre), 'font-weight': String(V.graisseTitre) })}">${echapper(e.titre)}</h1>`
  const paragraphes = e.paragraphes.map(
    (p) => `<p style="${style(texteCourant)}">${echapper(p)}</p>`,
  )
  // Le bouton est un tableau : Outlook ne peint pas le fond d'un lien seul.
  const bouton = e.bouton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${V.orange}" style="${style({ 'background-color': V.orange, 'border-radius': V.rayon })}"><a href="${echapper(e.bouton.url)}" style="${style({ display: 'inline-block', padding: `${V.retraitBoutonVertical}px ${V.retraitBoutonHorizontal}px`, 'background-color': V.orange, color: V.encre, 'border-radius': V.rayon, 'font-family': V.police, 'font-size': V.tailleTexte, 'font-weight': String(V.graisseBouton), 'line-height': String(V.interligne), 'text-decoration': 'none' })}">${echapper(e.bouton.libelle)}</a></td></tr></table>`
    : undefined
  const pied = `<p style="${style({ ...texteCourant, 'font-size': V.taillePied, color: V.texteSecondaire })}">${echapper(e.pied.expediteur)}<br>${echapper(e.pied.raison)}</p>`
  const logo = `<img src="${echapper(e.logo ?? LOGO_EMAIL)}" width="${LOGO.largeur}" height="${LOGO.hauteur}" alt="Katalyx" style="${style({ display: 'block', border: '0', width: LOGO.largeur, height: 'auto' })}">`

  const lignes = [
    ligne(logo, V.ecartSection),
    ligne(titre, V.ecart),
    ...paragraphes.map((p) => ligne(p, V.ecart)),
    ...(bouton ? [ligne(bouton, V.ecart)] : []),
    `<tr><td style="${style({ padding: `${V.ecartSection - V.ecart}px 0 0 0` })}">${pied}</td></tr>`,
  ]
  const html = [
    '<!doctype html>',
    '<html lang="fr">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="color-scheme" content="light">',
    '<meta name="supported-color-schemes" content="light">',
    `<title>${echapper(e.objet)}</title>`,
    '</head>',
    `<body bgcolor="${V.papier}" style="${style({ margin: '0', padding: '0', 'background-color': V.papier })}">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${V.papier}" style="${style({ 'background-color': V.papier })}"><tr><td align="center" style="${style({ padding: `${V.marge}px ${V.ecart}px` })}">`,
    `<table role="presentation" width="${V.colonne}" cellpadding="0" cellspacing="0" border="0" style="${style({ width: '100%', 'max-width': V.colonne })}">`,
    ...lignes,
    '</table>',
    '</td></tr></table>',
    '</body>',
    '</html>',
    '',
  ].join('\n')

  const texte = [
    e.titre,
    ...e.paragraphes,
    ...(e.bouton ? [`${e.bouton.libelle} : ${e.bouton.url}`] : []),
    `--\n${e.pied.expediteur}\n${e.pied.raison}\n`,
  ].join('\n\n')
  return { html, texte }
}
