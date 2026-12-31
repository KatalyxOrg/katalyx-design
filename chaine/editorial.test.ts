// Seam 1 de la spec #23, côté Éditorial (#28) : les rôles que les Composants `k-` consomment sortent
// dans `editorial.css`. La typographie a un rôle par rendu (A4, diapositive, écran continu), d'après
// le tableau « Les rôles par rendu » de la Fiche Typographie ; l'espacement reprend les crans du
// Socle. Rangé à part des tests de Produit, qui ont leurs propres rôles.
import { cpSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { designTokens } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')

async function editorialCss(): Promise<string> {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
  cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
  const { fautes } = await designTokens(racine)
  expect(fautes).toEqual([])
  return readFileSync(join(racine, 'packages/design/editorial.css'), 'utf8')
}

describe('editorial.css : les rôles des Composants Éditoriaux', () => {
  it('une taille de texte par rôle et par rendu, d’après la Fiche Typographie', async () => {
    const css = await editorialCss()
    // Une ligne par rendu : texte courant, légende, cellule, chapo, h3, h2, h1, chiffre clé.
    const attendu = {
      a4: [13, 10, 11, 15, 20, 32, 44, 32],
      diapo: [24, 20, 20, 28, 27, 52, 62, 44],
      ecran: [16, 13, 15, 20, 20, 28, 44, 32],
    }
    const roles = [
      'texte',
      'legende',
      'cellule',
      'chapo',
      'titre-3',
      'titre-2',
      'titre-1',
      'chiffre',
    ]
    for (const [rendu, tailles] of Object.entries(attendu))
      roles.forEach((role, i) => {
        expect(css).toContain(`--k-taille-${role}-${rendu}: ${tailles[i]}px;`)
      })
    // La densité « lecture » d'une présentation (#132) : les titres 1 et 2 gardent la taille diapo.
    for (const [role, px] of Object.entries({
      texte: 20,
      legende: 16,
      cellule: 16,
      chapo: 24,
      'titre-3': 27,
      affiche: 88,
    }))
      expect(css).toContain(`--k-taille-${role}-diapo-lecture: ${px}px;`)
    expect(css).not.toMatch(/--k-taille-titre-[12]-diapo-lecture/)
    expect(css).toContain('--k-taille-couverture-a4: 58px;')
    // La direction D (#142) : le titre d'intercalaire, et la phrase « À retenir » d'un A4.
    expect(css).toContain('--k-taille-intercalaire-diapo: 74px;')
    expect(css).toContain('--k-taille-phrase-a4: 22px;')
    expect(css).toContain('--k-taille-couverture-ecran: 44px;')
  })

  it('les interlignes, les trois graisses d’Éditorial et le crénage', async () => {
    const css = await editorialCss()
    for (const ligne of [
      '--k-interligne-serre: 1;',
      '--k-interligne-titre: 1.15;',
      '--k-interligne-corps: 1.45;',
      '--k-interligne-ample: 1.5;',
      '--k-graisse-normale: 400;',
      '--k-graisse-grasse: 700;',
      '--k-graisse-extra-grasse: 800;',
      '--k-crenage-titre: -0.02;',
      '--k-crenage-affiche: -0.025;',
      '--k-crenage-document: -0.035;',
    ])
      expect(css).toContain(ligne)
    // Trois graisses par rendu d'Éditorial : ni 500 ni 600.
    expect(css).not.toMatch(/--k-graisse-(moyenne|demi-grasse)/)
  })

  it('les crans d’espacement, la marge de page et les épaisseurs', async () => {
    const css = await editorialCss()
    const crans = [4, 8, 12, 16, 24, 32, 40, 48, 64]
    crans.forEach((px, i) => {
      expect(css).toContain(`--k-espace-${i + 1}: ${px}px;`)
    })
    expect(css).toContain('--k-marge-page: 68px;')
    expect(css).toContain('--k-epaisseur-trait: 1px;')
    expect(css).toContain('--k-epaisseur-indicateur: 3px;')
    expect(css).toContain('--k-cible-minimale: 24px;')
    expect(css).toContain('--k-logo-largeur: 140px;')
  })

  it('les couleurs propres aux Composants : fond discret, texte secondaire sur l’aplat, focus', async () => {
    const css = await editorialCss()
    expect(css).toContain('--k-fond-discret: #f0edec;')
    expect(css).toContain('--k-sur-aplat-secondaire: #cbc6c5;')
    expect(css).toContain('--k-focus: #e85431;')
    expect(css).toContain('--k-focus-epaisseur: 2px;')
    expect(css).toContain('--k-focus-decalage: 2px;')
  })
})

async function feuille(nom: string): Promise<string> {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
  cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
  const { fautes } = await designTokens(racine)
  expect(fautes).toEqual([])
  return readFileSync(join(racine, `packages/design/${nom}`), 'utf8')
}

describe('editorial-web.css : Éditorial sur le web (#109)', () => {
  it('l’échelle web : fixe pour le texte, fluide entre deux crans du Socle pour les titres et les chiffres', async () => {
    const css = await feuille('editorial-web.css')
    // De 360 à 1280 px de large : `min` au plus étroit, `max` au plus large, en rem.
    for (const ligne of [
      '--k-taille-texte-web: 1rem;',
      '--k-taille-legende-web: 0.8125rem;',
      '--k-taille-cellule-web: 0.9375rem;',
      '--k-taille-chapo-web: clamp(1rem, 0.9022rem + 0.4348vw, 1.25rem);',
      '--k-taille-titre-3-web: clamp(1.25rem, 1.1522rem + 0.4348vw, 1.5rem);',
      '--k-taille-titre-2-web: clamp(1.75rem, 1.3587rem + 1.7391vw, 2.75rem);',
      '--k-taille-titre-1-web: clamp(2rem, 1.413rem + 2.6087vw, 3.5rem);',
      '--k-taille-chiffre-web: clamp(2rem, 1.413rem + 2.6087vw, 3.5rem);',
    ])
      expect(css).toContain(ligne)
  })

  it('l’intervalle de section, en deux crans fluides hors de l’échelle d’espacement', async () => {
    const css = await feuille('editorial-web.css')
    expect(css).toContain('--k-intervalle-section: clamp(3rem, 1.8261rem + 5.2174vw, 6rem);')
    expect(css).toContain('--k-intervalle-section-ample: clamp(4rem, 2.4348rem + 6.9565vw, 8rem);')
  })

  it('les woff2 variables en swap, et des rôles de police que next/font/local peut remplacer', async () => {
    const css = await feuille('editorial-web.css')
    expect(css).not.toContain('truetype')
    expect(css).not.toContain('font-display: block')
    // La famille du paquet suit la chargée : un glyphe hors de `-latin` y trouve `-reste` (#115).
    expect(css).toContain(
      '--k-police-titre: var(--k-police-titre-chargee, "Bricolage Grotesque"), "Bricolage Grotesque";',
    )
    expect(css).toContain(
      '--k-police-texte: var(--k-police-texte-chargee, "Schibsted Grotesk"), "Schibsted Grotesk";',
    )
    expect(css).toContain(
      '--k-police-code: var(--k-police-code-chargee, "JetBrains Mono"), "JetBrains Mono";',
    )
    expect(css).toContain('--k-fond: #fdfcfc;')
    expect(css).toMatch(
      /@layer base \{\s*body \{[^}]*font-family: var\(--k-police-texte\);[^}]*font-size: var\(--k-taille-texte-web\);/,
    )
  })

  // Les feuilles livrées : celles d'un dépôt d'essai n'ont pas le manifeste des polices.
  it('les woff2 du web en deux moitiés par unicode-range, sans la chasse (#115)', () => {
    for (const nom of ['editorial-web.css', 'produit.css']) {
      const css = readFileSync(join(DEPOT, 'packages/design', nom), 'utf8')
      expect(css).toContain('url("./polices/bricolage-grotesque-latin.woff2")')
      expect(css).toContain('url("./polices/bricolage-grotesque-reste.woff2")')
      expect(css).toContain('url("./polices/schibsted-grotesk-italique-latin.woff2")')
      expect(css).not.toContain('url("./polices/bricolage-grotesque.woff2")')
      expect(css).not.toContain('font-stretch')
      expect(css).toMatch(/unicode-range: U\+0020-007E, [^;]*U\+2191-2193, [^;]*U\+2248;/)
    }
  })

  it('le mouvement du web : la seule entrée des Barres, coupée en mouvement réduit', async () => {
    const css = await feuille('editorial-web.css')
    expect(css).toContain('--k-duree-lente: 280ms;')
    expect(css).toContain('--k-courbe-entree: cubic-bezier(')
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*:root \{\s*--k-duree-lente: 0s;/,
    )
    const pont = await feuille('tailwind-editorial.css')
    expect(pont).toContain('--ease-entree: var(--k-courbe-entree);')
  })

  it('editorial.css, la feuille de katalyx-doc, ne prend aucun rôle web', async () => {
    const css = await feuille('editorial.css')
    expect(css).not.toMatch(/-web:|intervalle-section|clamp\(|-chargee|duree|courbe/)
  })
})
