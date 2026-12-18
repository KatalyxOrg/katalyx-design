// Seam 6 de la spec #23 : l'export `email` (ADR 0012, récits 75 à 77). On juge le HTML et le texte
// renvoyés : un seul bouton, orange au texte d'encre et au rayon nul, les polices du système, aucun
// pixel de suivi, le logo servi par jsDelivr à la version du paquet avec son `alt`, et une URL de
// logo surchargeable. Les valeurs attendues sont celles des ADR 0002 et 0012, pas celles du module.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { email } from './index.ts'

const VERSION = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../../package.json'), 'utf8')) as {
    version: string
  }
).version

const INVITATION = {
  objet: 'Invitation à rejoindre l’espace',
  titre: 'Vous êtes invité à rejoindre l’espace',
  paragraphes: ['Camille vous invite à rejoindre l’espace de l’équipe.', 'Le lien vaut 7 jours.'],
  bouton: { libelle: 'Accepter l’invitation', url: 'https://exemple.fr/invitation?jeton=abc' },
  pied: {
    expediteur: 'Katalyx, pour l’espace de l’équipe',
    raison: 'Vous recevez cet e-mail parce que Camille a saisi votre adresse.',
  },
}

const balises = (html: string, nom: string) =>
  [...html.matchAll(new RegExp(`<${nom}\\b[^>]*>`, 'gi'))].map((m) => m[0])

describe('email : le HTML', () => {
  const { html } = email(INVITATION)

  it('est un document complet, en français, toujours en clair', () => {
    expect(html).toMatch(/^<!doctype html>/i)
    expect(html).toMatch(/<html[^>]*\blang="fr"/)
    expect(html).toContain('<title>Invitation à rejoindre l’espace</title>')
    expect(html).toMatch(/<meta name="color-scheme" content="light"/)
    expect(html).not.toMatch(/prefers-color-scheme/)
  })

  it('est mis en page en tableaux, dans une colonne de 600 px sur le papier, sans aplat', () => {
    expect(balises(html, 'table').length).toBeGreaterThan(0)
    expect(balises(html, 'div')).toEqual([])
    expect(html).toMatch(/<table[^>]*width="600"/)
    const fonds = [...html.matchAll(/background(?:-color)?\s*[:=]\s*"?(#[0-9a-f]{6})/gi)].map((m) =>
      m[1]?.toLowerCase(),
    )
    // Le papier partout, et l'orange sous le seul bouton.
    expect(new Set(fonds)).toEqual(new Set(['#fdfcfc', '#e85431']))
  })

  it('a un seul bouton, orange, au texte d’encre et au rayon nul', () => {
    const liens = balises(html, 'a')
    expect(liens).toHaveLength(1)
    const bouton = liens[0] ?? ''
    expect(bouton).toContain('href="https://exemple.fr/invitation?jeton=abc"')
    expect(bouton).toMatch(/background-color:\s*#e85431/)
    expect(bouton).toMatch(/[;"]\s*color:\s*#161110/)
    expect(bouton).toMatch(/border-radius:\s*0[;"]/)
    expect(bouton).not.toMatch(/#(?:fff|ffffff)\b|white/i)
    expect(html).toContain('Accepter l’invitation</a>')
  })

  it('n’emploie que les polices du système, sans police web', () => {
    expect(html).not.toMatch(/@font-face|@import|fonts\.googleapis|<link/i)
    expect(html).not.toMatch(/Schibsted|Bricolage|JetBrains|Inter\b/)
    for (const famille of [...html.matchAll(/font-family:\s*([^;"]+)/g)].map((m) => m[1]))
      expect(famille).toMatch(/sans-serif\s*$/)
  })

  it('n’a aucun pixel de suivi : une seule image, le logo, avec son alt', () => {
    const images = balises(html, 'img')
    expect(images).toHaveLength(1)
    expect(images[0]).toContain('alt="Katalyx"')
    expect(images[0]).toContain(
      `src="https://cdn.jsdelivr.net/npm/@katalyx/design@${VERSION}/logos/logo-email.png"`,
    )
    expect(images[0]).toMatch(/width="160"/)
    expect(html).not.toMatch(/background(?:-image)?\s*:\s*url\(|utm_|<script/i)
  })

  it('a un pied en texte secondaire, qui dit qui envoie et pourquoi', () => {
    expect(html).toMatch(
      /color:\s*#6b6463[^>]*>[^<]*Katalyx, pour l’espace de l’équipe[\s\S]*Camille a saisi votre adresse/,
    )
  })

  it('échappe le texte reçu', () => {
    const r = email({ ...INVITATION, titre: 'Tom <script> & « Jerry »' })
    expect(r.html).toContain('Tom &lt;script&gt; &amp; « Jerry »')
    expect(r.html).not.toContain('<script>')
  })

  it('prend l’URL du logo que le Support lui passe', () => {
    const r = email({ ...INVITATION, logo: 'https://cdn.exemple.fr/logo.png' })
    expect(balises(r.html, 'img')[0]).toContain('src="https://cdn.exemple.fr/logo.png"')
  })

  it('se passe de bouton', () => {
    const { bouton: _, ...sansBouton } = INVITATION
    const r = email(sansBouton)
    expect(balises(r.html, 'a')).toEqual([])
    expect(r.texte).not.toContain('https://exemple.fr')
  })
})

describe('email : le texte', () => {
  it('dit tout ce que dit le HTML, l’adresse du bouton en clair', () => {
    const { texte } = email(INVITATION)
    expect(texte).toBe(
      [
        'Vous êtes invité à rejoindre l’espace',
        '',
        'Camille vous invite à rejoindre l’espace de l’équipe.',
        '',
        'Le lien vaut 7 jours.',
        '',
        'Accepter l’invitation\u00a0: https://exemple.fr/invitation?jeton=abc',
        '',
        '--',
        'Katalyx, pour l’espace de l’équipe',
        'Vous recevez cet e-mail parce que Camille a saisi votre adresse.',
        '',
      ].join('\n'),
    )
  })
})

// #77 : un appel de la forme 1.0.0 rend, octet pour octet, ce que rendait la 1.0.0. Le témoin a été
// relevé sur la 1.0.0, avec un logo surchargé pour ne pas dépendre de la version du paquet.
const HTML_1_0_0 = [
  '<!doctype html>',
  '<html lang="fr">',
  '<head>',
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="color-scheme" content="light">',
  '<meta name="supported-color-schemes" content="light">',
  '<title>Invitation à rejoindre l’espace</title>',
  '</head>',
  '<body bgcolor="#fdfcfc" style="margin: 0; padding: 0; background-color: #fdfcfc">',
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fdfcfc" style="background-color: #fdfcfc"><tr><td align="center" style="padding: 24px 16px">',
  '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px">',
  '<tr><td style="padding: 0 0 32px 0"><img src="https://cdn.exemple.fr/logo.png" width="160" height="35" alt="Katalyx" style="display: block; border: 0; width: 160px; height: auto"></td></tr>',
  '<tr><td style="padding: 0 0 16px 0"><h1 style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif; font-size: 24px; line-height: 1.15; color: #161110; font-weight: 700">Vous êtes invité à rejoindre l’espace</h1></td></tr>',
  '<tr><td style="padding: 0 0 16px 0"><p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.45; color: #161110">Camille vous invite à rejoindre l’espace de l’équipe.</p></td></tr>',
  '<tr><td style="padding: 0 0 16px 0"><p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.45; color: #161110">Le lien vaut 7 jours.</p></td></tr>',
  '<tr><td style="padding: 0 0 16px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#e85431" style="background-color: #e85431; border-radius: 0"><a href="https://exemple.fr/invitation?jeton=abc" style="display: inline-block; padding: 12px 24px; background-color: #e85431; color: #161110; border-radius: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 600; line-height: 1.45; text-decoration: none">Accepter l’invitation</a></td></tr></table></td></tr>',
  '<tr><td style="padding: 16px 0 0 0"><p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif; font-size: 13px; line-height: 1.45; color: #6b6463">Katalyx, pour l’espace de l’équipe<br>Vous recevez cet e-mail parce que Camille a saisi votre adresse.</p></td></tr>',
  '</table>',
  '</td></tr></table>',
  '</body>',
  '</html>',
  '',
]

describe('email : un appel 1.0.0', () => {
  const appel = { ...INVITATION, logo: 'https://cdn.exemple.fr/logo.png' }
  const texte = [
    'Vous êtes invité à rejoindre l’espace',
    '',
    'Camille vous invite à rejoindre l’espace de l’équipe.',
    '',
    'Le lien vaut 7 jours.',
    '',
    'Accepter l’invitation : https://exemple.fr/invitation?jeton=abc',
    '',
    '--',
    'Katalyx, pour l’espace de l’équipe',
    'Vous recevez cet e-mail parce que Camille a saisi votre adresse.',
    '',
  ]

  it('rend le même HTML et le même texte qu’en 1.0.0', () => {
    const r = email(appel)
    expect(r.html).toBe(HTML_1_0_0.join('\n'))
    expect(r.texte).toBe(texte.join('\n'))
  })

  it('sans bouton aussi', () => {
    const { bouton: _, ...sansBouton } = appel
    const r = email(sansBouton)
    expect(r.html).toBe(HTML_1_0_0.filter((l) => !l.includes('<a ')).join('\n'))
    expect(r.texte).toBe([...texte.slice(0, 6), ...texte.slice(8)].join('\n'))
  })
})

// #77 : la relance de kstart, avec toutes les entrées facultatives.
const RELANCE = {
  objet: 'Votre questionnaire vous attend',
  titre: 'Votre questionnaire vous attend',
  paragraphes: [
    'Bonjour Claire,\nJe reviens vers vous au sujet du questionnaire.',
    'Bonne journée.',
  ],
  listes: [
    {
      intertitre: 'Les documents de la formation',
      liens: [
        { libelle: 'Programme', url: 'https://exemple.fr/programme.pdf' },
        { libelle: 'Convocation', url: 'https://exemple.fr/convocation.pdf' },
      ],
    },
    { liens: [{ libelle: 'Livret d’accueil', url: 'https://exemple.fr/livret.pdf' }] },
  ],
  bouton: {
    libelle: 'Compléter le questionnaire',
    url: 'https://exemple.fr/q?jeton=abc&etape=2',
    enClair: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
  },
  liens: [
    { libelle: 'Je le complète cette semaine', url: 'https://exemple.fr/a/semaine' },
    { libelle: 'On en reparle dans 1 mois', url: 'https://exemple.fr/a/mois' },
    { libelle: 'Ce n’est plus d’actualité', url: 'https://exemple.fr/a/fin' },
  ],
  signature: 'Camille Martin',
  pied: {
    expediteur: 'Katalyx',
    raison: 'Vous recevez cet e-mail parce que vous suivez une formation Katalyx.',
    lien: { libelle: 'Ne plus recevoir de relances', url: 'https://exemple.fr/desinscription' },
  },
}

/** Le texte visible du HTML, dans l'ordre, sans balises. */
const visible = (html: string) =>
  (html.split('<body')[1] ?? '')
    .replace(/<br>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')

describe('email : les entrées de la relance', () => {
  const { html, texte } = email(RELANCE)
  const liens = balises(html, 'a')

  it('garde un seul bouton : les autres actions sont des liens en texte orange qui tient l’AA', () => {
    const boutons = liens.filter((a) => a.includes('background-color'))
    expect(boutons).toHaveLength(1)
    expect(boutons[0]).toContain('href="https://exemple.fr/q?jeton=abc&amp;etape=2"')
    expect([...html.matchAll(/bgcolor="#e85431"/g)]).toHaveLength(1)
    const fonds = [...html.matchAll(/background(?:-color)?\s*[:=]\s*"?(#[0-9a-f]{6})/gi)].map((m) =>
      m[1]?.toLowerCase(),
    )
    expect(new Set(fonds)).toEqual(new Set(['#fdfcfc', '#e85431']))
    for (const a of liens.filter((a) => !a.includes('background-color')))
      expect(a).toMatch(/[;"]\s*color:\s*#(?:b53a1c|6b6463)/)
    for (const libelle of [
      'Programme',
      'Je le complète cette semaine',
      'Ce n’est plus d’actualité',
    ])
      expect(html).toMatch(new RegExp(`color: #b53a1c[^>]*>${libelle}</a>`))
  })

  it('tient l’ordre fixe des blocs', () => {
    const ordre = [
      'Votre questionnaire vous attend',
      'Je reviens vers vous',
      'Bonne journée.',
      'Les documents de la formation',
      'Programme',
      'Convocation',
      'Livret d’accueil',
      'Compléter le questionnaire',
      'Si le bouton ne fonctionne pas',
      'https://exemple.fr/q?jeton=abc&amp;etape=2',
      'Je le complète cette semaine',
      'On en reparle dans 1 mois',
      'Ce n’est plus d’actualité',
      'Camille Martin',
      'KATALYX',
      'Vous recevez cet e-mail parce que',
      'Ne plus recevoir de relances',
    ]
    const corps = visible(html)
    const positions = ordre.map((t) => corps.indexOf(t))
    expect(positions.every((p) => p >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it('met les listes en liste, sous leur intertitre', () => {
    expect(balises(html, 'ul')).toHaveLength(2)
    expect(balises(html, 'li')).toHaveLength(3)
    expect(html).toMatch(/<h2[^>]*>Les documents de la formation<\/h2>/)
    expect(balises(html, 'h2')).toHaveLength(1)
  })

  it('écrit l’adresse du bouton en clair, sous sa phrase', () => {
    expect(visible(html)).toMatch(
      /copiez ce lien dans votre navigateur :\s*\n?\s*https:\/\/exemple\.fr\/q\?jeton=abc&amp;etape=2/,
    )
  })

  it('signe du nom de la personne, puis KATALYX', () => {
    expect(html).toMatch(/>Camille Martin<br>KATALYX</)
  })

  it('garde un lien discret au pied, en texte secondaire', () => {
    const lien = liens.find((a) => a.includes('desinscription')) ?? ''
    expect(lien).toMatch(/color:\s*#6b6463/)
    expect(lien).toMatch(/text-decoration:\s*underline/)
  })

  it('garde les retours à la ligne d’un paragraphe', () => {
    expect(html).toContain('Bonjour Claire,<br>Je reviens vers vous au sujet du questionnaire.')
    expect(texte).toContain('Bonjour Claire,\nJe reviens vers vous au sujet du questionnaire.')
    const r = email({ ...RELANCE, paragraphes: ['Ligne 1\r\nLigne 2'] })
    expect(r.html).toContain('Ligne 1<br>Ligne 2')
  })

  it('n’a aucun pixel de suivi', () => {
    expect(balises(html, 'img')).toHaveLength(1)
    expect(balises(html, 'img')[0]).toContain('alt="Katalyx"')
    expect(html).not.toMatch(/background(?:-image)?\s*:\s*url\(|utm_|<script/i)
  })

  it('reste en tableaux, polices du système, sans div', () => {
    expect(balises(html, 'div')).toEqual([])
    for (const famille of [...html.matchAll(/font-family:\s*([^;"]+)/g)].map((m) => m[1]))
      expect(famille).toMatch(/sans-serif\s*$/)
  })

  it('a une version texte complète, adresses comprises, dans le même ordre', () => {
    expect(texte).toBe(
      [
        'Votre questionnaire vous attend',
        '',
        'Bonjour Claire,',
        'Je reviens vers vous au sujet du questionnaire.',
        '',
        'Bonne journée.',
        '',
        'Les documents de la formation',
        '- Programme : https://exemple.fr/programme.pdf',
        '- Convocation : https://exemple.fr/convocation.pdf',
        '',
        '- Livret d’accueil : https://exemple.fr/livret.pdf',
        '',
        'Compléter le questionnaire',
        'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
        'https://exemple.fr/q?jeton=abc&etape=2',
        '',
        'Je le complète cette semaine : https://exemple.fr/a/semaine',
        'On en reparle dans 1 mois : https://exemple.fr/a/mois',
        'Ce n’est plus d’actualité : https://exemple.fr/a/fin',
        '',
        'Camille Martin',
        'KATALYX',
        '',
        '--',
        'Katalyx',
        'Vous recevez cet e-mail parce que vous suivez une formation Katalyx.',
        'Ne plus recevoir de relances : https://exemple.fr/desinscription',
        '',
      ].join('\n'),
    )
    for (const a of liens) {
      const url = /href="([^"]*)"/.exec(a)?.[1]?.replaceAll('&amp;', '&') ?? ''
      expect(texte).toContain(url)
    }
  })
})

describe('email : l’échappement des nouvelles entrées', () => {
  const piege = 'Tom <script> & « Jerry » "x"'
  const url = 'https://exemple.fr/?a=1&b="><script>'
  const r = email({
    ...RELANCE,
    paragraphes: [`${piege}\n${piege}`],
    listes: [{ intertitre: piege, liens: [{ libelle: piege, url }] }],
    bouton: { libelle: piege, url, enClair: piege },
    liens: [{ libelle: piege, url }],
    signature: piege,
    pied: { expediteur: piege, raison: piege, lien: { libelle: piege, url } },
  })

  it('échappe textes, adresses et attributs', () => {
    expect(r.html).not.toContain('<script>')
    expect(r.html).not.toContain('"x"')
    expect(r.html).not.toContain('b="')
    const echappe = 'Tom &lt;script&gt; &amp; « Jerry » &quot;x&quot;'
    // paragraphe (×2), intertitre, lien de liste, bouton, phrase du bouton, lien secondaire,
    // signature, expéditeur, raison, lien du pied.
    expect(r.html.split(echappe).length - 1).toBe(11)
    const href = 'href="https://exemple.fr/?a=1&amp;b=&quot;&gt;&lt;script&gt;"'
    // liste, bouton, adresse en clair, lien secondaire, lien du pied.
    expect(r.html.split(href).length - 1).toBe(5)
    // L'adresse en clair, écrite aussi en texte du lien.
    expect(r.html).toContain('>https://exemple.fr/?a=1&amp;b=&quot;&gt;&lt;script&gt;</a>')
  })
})

const CONVOCATION = {
  objet: 'Convocation à la formation Excel',
  titre: 'Votre convocation à la formation Excel',
  paragraphes: [
    'Bonjour Claire,\nVoici le déroulé de votre formation.',
    { intertitre: 'Séance 1 : mardi 12 janvier 2027' },
    '9 h à 12 h 30\nSalle Vauban, 3 rue de la Gare, Rennes',
    { intertitre: 'Vos contacts' },
    'Formateur : Camille Martin\nRéférent handicap : Lou Bernard',
  ],
  listes: [
    {
      intertitre: 'Les documents',
      liens: [{ libelle: 'Programme', url: 'https://exemple.fr/programme.pdf' }],
    },
  ],
  pied: {
    expediteur:
      'Katalyx SAS\nDéclaration d’activité 53 35 12345 35\nSIRET 123 456 789 00012\n3 rue de la Gare, 35000 Rennes',
    raison: 'Vous recevez cet e-mail parce que vous êtes inscrite à cette formation.',
  },
}

describe('email : les intertitres du corps et le pied sur plusieurs lignes (#101)', () => {
  const { html, texte } = email(CONVOCATION)

  it('pose un intertitre du corps au dessin de celui des listes, à sa place dans le fil', () => {
    const intertitres = balises(html, 'h2')
    expect(intertitres).toHaveLength(3)
    expect(new Set(intertitres).size).toBe(1)
    const corps = visible(html)
    const ordre = [
      'Voici le déroulé',
      'Séance 1 : mardi 12 janvier 2027',
      'Salle Vauban',
      'Vos contacts',
      'Formateur : Camille Martin',
      'Les documents',
    ].map((t) => corps.indexOf(t))
    expect(ordre.every((p) => p >= 0)).toBe(true)
    expect(ordre).toEqual([...ordre].sort((a, b) => a - b))
  })

  it('colle l’intertitre à la partie qu’il nomme : sa ligne n’a pas d’écart', () => {
    expect(html).toMatch(
      /<td style="padding: 0"><h2[^>]*>Séance 1 : mardi 12 janvier 2027<\/h2><\/td>/,
    )
  })

  it('écrit l’intertitre dans la version texte, en tête de sa partie', () => {
    expect(texte).toContain(
      'Séance 1 : mardi 12 janvier 2027\n9 h à 12 h 30\nSalle Vauban, 3 rue de la Gare, Rennes',
    )
    expect(texte).toContain('\n\nVos contacts\nFormateur : Camille Martin')
    // Un intertitre sans partie qui le suit reste un bloc à lui.
    const seul = email({ ...CONVOCATION, paragraphes: ['Bonjour.', { intertitre: 'Fin' }] })
    expect(seul.texte).toContain('Bonjour.\n\nFin\n\n')
  })

  it('échappe l’intertitre', () => {
    const r = email({ ...CONVOCATION, paragraphes: [{ intertitre: '<b>Séance</b>' }] })
    expect(r.html).toContain('&lt;b&gt;Séance&lt;/b&gt;')
  })

  it('garde les retours à la ligne du pied, dans le HTML comme dans le texte', () => {
    expect(html).toContain(
      'Katalyx SAS<br>Déclaration d’activité 53 35 12345 35<br>SIRET 123 456 789 00012<br>3 rue de la Gare, 35000 Rennes<br>Vous recevez',
    )
    expect(texte).toContain('--\nKatalyx SAS\nDéclaration d’activité 53 35 12345 35\nSIRET')
  })
})
