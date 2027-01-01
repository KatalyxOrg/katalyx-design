// La bibliothèque d'illustrations (#147, ADR 0022) : le contrat de format de chaque source de
// `assets/illustrations/`, que garde ce test pour chaque dessin à venir, et les deux images que
// `pnpm design:tokens` en tire dans `packages/design/illustrations/`.
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { designTokens } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')
const SOURCES = join(DEPOT, 'assets/illustrations')

const RACINE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">'
const FORME = '<path class="encre" d="M40 40h200v90H40z"/>'
const dessin = (corps = FORME) => `${RACINE}\n  ${corps}\n</svg>\n`

/** Un dépôt d'essai : les jetons du dépôt, et les sources données. */
function essai(sources: Record<string, string>): string {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
  cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
  mkdirSync(join(racine, 'assets/illustrations'), { recursive: true })
  for (const [nom, svg] of Object.entries(sources))
    writeFileSync(join(racine, 'assets/illustrations', nom), svg)
  return racine
}

const livree = (racine: string, nom: string) =>
  readFileSync(join(racine, 'packages/design/illustrations', nom), 'utf8')

/** La couleur de la forme qui porte ce rôle, dans une image livrée. */
const couleur = (svg: string, role: string, attribut = 'fill') =>
  new RegExp(`<[^>]*class="${role}"[^>]*\\s${attribut}="([^"]+)"`).exec(svg)?.[1]

describe('pnpm design:tokens : les illustrations', () => {
  it('tire de chaque source deux images aux couleurs des jetons, sur un Disque de papier et un de Pierre', async () => {
    const racine = essai({
      'demo.svg': dessin(
        [
          FORME,
          '<rect class="papier" x="1" y="1" width="9" height="9"/>',
          '<circle class="pierre" cx="9" cy="9" r="9"/>',
          '<g transform="translate(20 30) rotate(12)"><path class="orange detour" stroke-width="12" d="M0 0h90v90z"/></g>',
          '<path class="fond" d="M0 0h9v9z"/>',
          '<path class="trait-encre" stroke-width="8" d="M0 0h90"/>',
        ].join('\n  '),
      ),
    })
    expect((await designTokens(racine)).fautes).toEqual([])
    const papier = livree(racine, 'demo.svg')
    const pierre = livree(racine, 'demo-pierre.svg')
    for (const svg of [papier, pierre]) {
      expect(couleur(svg, 'encre')).toBe('#161110')
      expect(couleur(svg, 'papier')).toBe('#fdfcfc')
      expect(couleur(svg, 'orange detour')).toBe('#e85431')
      expect(couleur(svg, 'trait-encre')).toBe('none')
      expect(couleur(svg, 'trait-encre', 'stroke')).toBe('#161110')
    }
    // Sur le Pierre, les formes Pierre passent au papier, et le fond, ses ouvertures comprises, au Pierre.
    expect([couleur(papier, 'pierre'), couleur(papier, 'fond')]).toEqual(['#d3cec7', '#fdfcfc'])
    expect([couleur(pierre, 'pierre'), couleur(pierre, 'fond')]).toEqual(['#fdfcfc', '#d3cec7'])
    // Le détour est un filet à la couleur du Disque, sous la forme.
    expect(couleur(papier, 'orange detour', 'stroke')).toBe('#fdfcfc')
    expect(couleur(pierre, 'orange detour', 'stroke')).toBe('#d3cec7')
  })

  it('retire une image dont la source n’existe plus', async () => {
    const racine = essai({ 'demo.svg': dessin() })
    mkdirSync(join(racine, 'packages/design/illustrations'), { recursive: true })
    writeFileSync(join(racine, 'packages/design/illustrations/ancienne.svg'), dessin())
    expect((await designTokens(racine)).fautes).toEqual([])
    expect(existsSync(join(racine, 'packages/design/illustrations/ancienne.svg'))).toBe(false)
  })

  it.each([
    ['un nom hors kebab-case', 'Deux_Mots.svg', dessin(), 'nom hors kebab-case'],
    ['un nom réservé à la version sur Pierre', 'a-pierre.svg', dessin(), '-pierre'],
    ['un autre carré que 400', 'a.svg', dessin().replace('400 400', '200 200'), 'la racine'],
    ['une largeur à la racine', 'a.svg', dessin().replace('<svg ', '<svg width="9" '), 'la racine'],
    ['un dessin vide', 'a.svg', dessin(''), 'aucune forme'],
    ['un texte', 'a.svg', dessin('<text class="encre">Git</text>'), '<text>'],
    ['un dégradé', 'a.svg', dessin(`<linearGradient/>${FORME}`), '<linearGradient>'],
    ['un filtre', 'a.svg', dessin(`<filter/>${FORME}`), '<filter>'],
    ['une image', 'a.svg', dessin(`<image href="x.png"/>${FORME}`), '<image>'],
    ['une couleur', 'a.svg', dessin('<path class="encre" fill="#e85431" d="M0 0"/>'), 'fill'],
    ['un style', 'a.svg', dessin('<path class="encre" style="fill:red" d="M0 0"/>'), 'style'],
    ['un identifiant', 'a.svg', dessin('<path class="encre" id="x" d="M0 0"/>'), 'id'],
    ['une opacité', 'a.svg', dessin('<path class="encre" opacity=".5" d="M0 0"/>'), 'opacity'],
    [
      'une couleur entre apostrophes',
      'a.svg',
      dessin(`<path class="encre" fill='red' d="M0 0"/>`),
      'illisible',
    ],
    [
      'un attribut sans guillemets',
      'a.svg',
      dessin('<path class="encre" fill=red d="M0 0"/>'),
      'illisible',
    ],
    [
      'un attribut en double',
      'a.svg',
      dessin('<path class="encre" class="papier" d="M0 0"/>'),
      'en double',
    ],
    ['un texte nu', 'a.svg', dessin(`Git ${FORME}`), 'illisible'],
    ['un groupe non fermé', 'a.svg', dessin(`<g transform="rotate(3)">${FORME}`), 'mal fermé'],
    ['une forme non fermée', 'a.svg', dessin('<path class="encre" d="M0 0">'), 'mal fermé'],
    ['une racine non fermée', 'a.svg', `${RACINE}${FORME}`, 'mal fermé'],
    ['un second dessin', 'a.svg', dessin() + dessin(), 'mal fermé'],
    ['une forme sans rôle', 'a.svg', dessin('<path d="M0 0"/>'), 'un seul rôle'],
    ['deux rôles', 'a.svg', dessin('<path class="encre papier" d="M0 0"/>'), 'un seul rôle'],
    ['un rôle inconnu', 'a.svg', dessin('<path class="gris" d="M0 0"/>'), '« gris »'],
    ['un trait sans épaisseur', 'a.svg', dessin('<path class="trait-encre" d="M0 0"/>'), '8'],
    [
      'un trait trop fin',
      'a.svg',
      dessin('<path class="trait-encre" stroke-width="7" d="M0 0"/>'),
      '8',
    ],
    [
      'un trait aminci par une échelle',
      'a.svg',
      dessin(`<g transform="scale(.5)">${FORME}</g>`),
      'scale',
    ],
    [
      'une forme pleine avec une épaisseur sans détour',
      'a.svg',
      dessin('<path class="encre" stroke-width="12" d="M0 0"/>'),
      'detour',
    ],
  ])('refuse %s, et n’écrit rien', async (_cas, fichier, svg, attendu) => {
    const { fautes, ecrits } = await designTokens(essai({ [fichier]: svg }))
    expect(fautes.join('\n')).toContain(`assets/illustrations/${fichier} : `)
    expect(fautes.join('\n')).toContain(attendu)
    expect(ecrits).toEqual([])
  })
})

describe('la bibliothèque', () => {
  it('compte les quatorze dessins de la liste fermée', () => {
    expect(
      readdirSync(SOURCES)
        .filter((f) => f.endsWith('.svg'))
        .sort(),
    ).toEqual(
      [
        'autonomie',
        'besoin-flou',
        'branches',
        'chef-de-produit',
        'conversation-saturee',
        'demande-verifiee',
        'engagements',
        'glossaire',
        'industrie-et-code',
        'sans-filet',
        'taches-automatisees',
        'tests',
        'tranche-verticale',
        'trois-conversations',
      ].map((n) => `${n}.svg`),
    )
  })

  it('respecte le contrat de format', async () => {
    const sources = Object.fromEntries(
      readdirSync(SOURCES)
        .filter((f) => f.endsWith('.svg'))
        .map((f) => [f, readFileSync(join(SOURCES, f), 'utf8')]),
    )
    expect((await designTokens(essai(sources))).fautes).toEqual([])
  })
})
