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
