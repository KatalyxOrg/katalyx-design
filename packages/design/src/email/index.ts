// `@katalyx/design/email` : le gabarit unique des e-mails transactionnels (ADR 0012, Fiche
// E-mails). Une fonction sans dépendance, qui tourne partout (Node, edge) et renvoie le HTML et sa
// version texte ; chaque Support garde son moyen d'envoi. Le gabarit reste toujours en clair, en
// tableaux, sur les polices du système, avec un seul bouton orange au texte d'encre et au rayon nul,
// un pied qui dit qui envoie et pourquoi, et aucun pixel de suivi. Toutes ses valeurs viennent des
// jetons, par `valeurs.ts`, que `pnpm design:tokens` écrit.
import { LOGO, VALEURS as V, VERSION } from './valeurs.ts'

/** Un lien : un libellé qui dit où il mène, jamais « Cliquez ici », et son adresse. */
export interface Lien {
  libelle: string
  url: string
}

/** Un intertitre du corps, qui nomme la partie qui le suit. */
export interface Intertitre {
  intertitre: string
}

export interface Email {
  /** L'objet de l'e-mail, repris dans le `<title>` du HTML. */
  objet: string
  /** Le titre, qui dit ce qui se passe (« Vous êtes invité à rejoindre l'espace »). */
  titre: string
  /**
   * Le corps, un paragraphe par entrée, en texte brut ; ses retours à la ligne sont gardés. Un
   * `{ intertitre }` nomme la partie qui le suit (« Séance 1 : mardi 12 janvier 2027 »), au dessin
   * de l'intertitre des listes (#101).
   */
  paragraphes: (string | Intertitre)[]
  /** Des listes de liens (les documents d'une formation), chacune sous un intertitre facultatif. */
  listes?: { intertitre?: string; liens: Lien[] }[]
  /**
   * Le seul bouton : un libellé qui dit ce qu'il fait, jamais « Cliquez ici ». `enClair` est la
   * phrase qui précède son adresse écrite en clair dessous, pour qui ne peut pas cliquer (« Si le
   * bouton ne fonctionne pas, copiez ce lien dans votre navigateur : »).
   */
  bouton?: Lien & { enClair?: string }
  /** Les autres actions, sous le bouton : des liens en texte orange, jamais un second bouton. */
  liens?: Lien[]
  /** Le nom de la personne qui signe ; le gabarit écrit « KATALYX » dessous. */
  signature?: string
  /**
   * Le pied : qui envoie, pourquoi la personne reçoit cet e-mail, et un lien discret facultatif.
   * Les retours à la ligne de `expediteur` et de `raison` sont gardés (raison sociale, numéro de
   * déclaration d'activité, adresse, #101).
   */
  pied: { expediteur: string; raison: string; lien?: Lien }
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

/** Un texte reçu, échappé, dont les retours à la ligne deviennent des `<br>`. */
const multiligne = (texte: string) => texte.split(/\r?\n/).map(echapper).join('<br>')

/** Un intertitre du corps ou d'une liste : le texte courant, à la graisse du titre. */
const intertitre = (texte: string) =>
  `<h2 style="${style({ ...texteCourant, 'font-weight': String(V.graisseTitre) })}">${echapper(texte)}</h2>`

/** Un lien en texte : orange qui tient l'AA sur le papier, souligné. */
const lienTexte = (l: Lien, couleur: string = V.orangeTexte) =>
  `<a href="${echapper(l.url)}" style="${style({ color: couleur, 'text-decoration': 'underline' })}">${echapper(l.libelle)}</a>`

/** Un lien de la version texte : son libellé, puis son adresse. */
const lienClair = (l: Lien) => `${l.libelle}\u00a0: ${l.url}`

/** Une ligne de la colonne : une cellule, avec l'écart qui la suit. */
const ligne = (contenu: string, ecart: number) =>
  `<tr><td style="${style({ padding: ecart === 0 ? 0 : `0 0 ${ecart}px 0` })}">${contenu}</td></tr>`

/**
 * Le corps en texte : un bloc par paragraphe ; un intertitre ouvre le bloc qui le suit, comme
 * celui d'une liste ouvre ses liens.
 */
function texteDuCorps(paragraphes: Email['paragraphes']): string[] {
  const blocs: string[] = []
  let enAttente: string | undefined
  for (const p of paragraphes) {
    if (typeof p !== 'string') {
      if (enAttente !== undefined) blocs.push(enAttente)
      enAttente = p.intertitre
      continue
    }
    blocs.push(enAttente === undefined ? p : `${enAttente}\n${p}`)
    enAttente = undefined
  }
  if (enAttente !== undefined) blocs.push(enAttente)
  return blocs
}

export function email(e: Email): EmailRendu {
  const titre = `<h1 style="${style({ ...texteCourant, 'font-size': V.tailleTitre, 'line-height': String(V.interligneTitre), 'font-weight': String(V.graisseTitre) })}">${echapper(e.titre)}</h1>`
  // Un intertitre colle à ce qu'il nomme, comme celui d'une liste : sa ligne n'a pas d'écart.
  const corps = e.paragraphes.map((p) =>
    typeof p === 'string'
      ? ligne(`<p style="${style(texteCourant)}">${multiligne(p)}</p>`, V.ecart)
      : ligne(intertitre(p.intertitre), 0),
  )
  const listes = (e.listes ?? []).map((l) =>
    [
      l.intertitre ? intertitre(l.intertitre) : '',
      `<ul style="${style({ ...texteCourant, padding: `0 0 0 ${V.retraitBoutonHorizontal}px` })}">`,
      ...l.liens.map((lien) => `<li>${lienTexte(lien)}</li>`),
      '</ul>',
    ].join(''),
  )
  // Le bouton est un tableau : Outlook ne peint pas le fond d'un lien seul.
  const bouton = e.bouton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${V.orange}" style="${style({ 'background-color': V.orange, 'border-radius': V.rayon })}"><a href="${echapper(e.bouton.url)}" style="${style({ display: 'inline-block', padding: `${V.retraitBoutonVertical}px ${V.retraitBoutonHorizontal}px`, 'background-color': V.orange, color: V.encre, 'border-radius': V.rayon, 'font-family': V.police, 'font-size': V.tailleTexte, 'font-weight': String(V.graisseBouton), 'line-height': String(V.interligne), 'text-decoration': 'none' })}">${echapper(e.bouton.libelle)}</a></td></tr></table>`
    : undefined
  // L'adresse en clair passe à la ligne où il faut : une URL longue ne déborde pas de la colonne.
  const enClair = e.bouton?.enClair
    ? `<p style="${style({ ...texteCourant, 'font-size': V.taillePied, color: V.texteSecondaire, 'word-break': 'break-all' })}">${echapper(e.bouton.enClair)}<br>${lienTexte({ libelle: e.bouton.url, url: e.bouton.url })}</p>`
    : undefined
  const liens = (e.liens ?? []).map((l) => `<p style="${style(texteCourant)}">${lienTexte(l)}</p>`)
  const signature = e.signature
    ? `<p style="${style(texteCourant)}">${echapper(e.signature)}<br>KATALYX</p>`
    : undefined
  const lienDuPied = e.pied.lien ? `<br>${lienTexte(e.pied.lien, V.texteSecondaire)}` : ''
  const pied = `<p style="${style({ ...texteCourant, 'font-size': V.taillePied, color: V.texteSecondaire })}">${multiligne(e.pied.expediteur)}<br>${multiligne(e.pied.raison)}${lienDuPied}</p>`
  const logo = `<img src="${echapper(e.logo ?? LOGO_EMAIL)}" width="${LOGO.largeur}" height="${LOGO.hauteur}" alt="Katalyx" style="${style({ display: 'block', border: '0', width: LOGO.largeur, height: 'auto' })}">`

  // L'ordre des blocs est fixe (#77) : titre, paragraphes et leurs intertitres, listes, bouton et son adresse, autres
  // liens, signature, pied.
  const lignes = [
    ligne(logo, V.ecartSection),
    ligne(titre, V.ecart),
    ...corps,
    ...listes.map((l) => ligne(l, V.ecart)),
    ...(bouton ? [ligne(bouton, V.ecart)] : []),
    ...(enClair ? [ligne(enClair, V.ecart)] : []),
    ...liens.map((l) => ligne(l, V.ecart)),
    ...(signature ? [ligne(signature, V.ecart)] : []),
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

  // La version texte dit tout ce que dit le HTML, dans le même ordre, chaque adresse en clair. Avec
  // `enClair`, le bouton y est écrit comme dans le HTML : libellé, phrase, puis adresse.
  const texte = [
    e.titre,
    ...texteDuCorps(e.paragraphes),
    ...(e.listes ?? []).map((l) =>
      [...(l.intertitre ? [l.intertitre] : []), ...l.liens.map((x) => `- ${lienClair(x)}`)].join(
        '\n',
      ),
    ),
    ...(e.bouton
      ? [
          e.bouton.enClair
            ? `${e.bouton.libelle}\n${e.bouton.enClair}\n${e.bouton.url}`
            : lienClair(e.bouton),
        ]
      : []),
    ...(e.liens?.length ? [e.liens.map(lienClair).join('\n')] : []),
    ...(e.signature ? [`${e.signature}\nKATALYX`] : []),
    `--\n${e.pied.expediteur}\n${e.pied.raison}\n${e.pied.lien ? `${lienClair(e.pied.lien)}\n` : ''}`,
  ].join('\n\n')
  return { html, texte }
}
