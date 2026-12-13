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
      a4: [13, 10, 11, 15, 15, 28, 44, 32],
      diapo: [16, 12, 15, 20, 24, 28, 56, 44],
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
    expect(css).toContain('--k-taille-couverture-a4: 56px;')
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
