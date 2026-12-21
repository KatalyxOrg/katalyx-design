// La bibliothèque d'illustrations des présentations (#126, ADR 0019) : le contrat de format de
// chaque SVG de `assets/illustrations/`, que garde ce test pour chaque dessin à venir, et la copie
// faite par `pnpm design:tokens` dans `packages/design/illustrations/`.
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
import { verifierIllustration } from './illustrations.ts'
import { designTokens } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')
const SOURCES = join(DEPOT, 'assets/illustrations')

const RACINE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'
const juste = (corps = '<path d="M10 10h180"/><circle class="accent" cx="100" cy="100" r="12"/>') =>
  `${RACINE}\n${corps}\n</svg>\n`

describe('le contrat de format des illustrations', () => {
  const fichiers = readdirSync(SOURCES).filter((f) => f.endsWith('.svg'))

  it('la bibliothèque n’est pas vide', () => {
    expect(fichiers).not.toEqual([])
  })

  it.each(fichiers)('%s le respecte', (fichier) => {
    expect(verifierIllustration(fichier, readFileSync(join(SOURCES, fichier), 'utf8'))).toEqual([])
  })

  it('accepte un dessin juste, avec une forme pleine', () => {
    expect(
      verifierIllustration(
        'deux-mots.svg',
        juste(
          '<circle class="plein" cx="40" cy="40" r="10"/><rect class="accent" x="1" y="1" width="9" height="9"/>',
        ),
      ),
    ).toEqual([])
  })

  it.each([
    ['un nom hors kebab-case', 'Deux_Mots.svg', juste(), 'nom hors kebab-case'],
    [
      'un viewBox qui n’est pas le carré de 200',
      'a.svg',
      juste().replace('0 0 200 200', '0 0 24 24'),
      'la racine',
    ],
    [
      'une largeur sur la racine',
      'a.svg',
      juste().replace('<svg ', '<svg width="200" '),
      'la racine',
    ],
    [
      'un trait réglé autrement',
      'a.svg',
      juste().replace('stroke-width="4"', 'stroke-width="2"'),
      'la racine',
    ],
    [
      'un accent qui n’est ni un disque ni un carré',
      'a.svg',
      juste('<path d="M10 10h180"/><path class="accent" d="M1 1l9 9"/>'),
      'un disque ou un carré',
    ],
    ['un texte', 'a.svg', juste('<text>Git</text><circle class="accent" r="4"/>'), '<text>'],
    [
      'un dégradé',
      'a.svg',
      juste('<linearGradient/><circle class="accent" r="4"/>'),
      '<linearGradient>',
    ],
    ['un filtre', 'a.svg', juste('<filter/><circle class="accent" r="4"/>'), '<filter>'],
    ['une image', 'a.svg', juste('<image href="x.png"/><circle class="accent" r="4"/>'), '<image>'],
    ['des defs', 'a.svg', juste('<defs></defs><circle class="accent" r="4"/>'), '<defs>'],
    [
      'une couleur sur une forme',
      'a.svg',
      juste('<path fill="#e85431" d="M0 0"/><circle class="accent" r="4"/>'),
      'fill',
    ],
    [
      'un style sur une forme',
      'a.svg',
      juste('<path style="stroke: red" d="M0 0"/><circle class="accent" r="4"/>'),
      'style',
    ],
    [
      'un identifiant',
      'a.svg',
      juste('<path id="x" d="M0 0"/><circle class="accent" r="4"/>'),
      'id',
    ],
    [
      'une autre classe',
      'a.svg',
      juste('<path class="ombre" d="M0 0"/><circle class="accent" r="4"/>'),
      'classe « ombre »',
    ],
    ['aucun accent', 'a.svg', juste('<path d="M0 0"/>'), 'un seul élément accent'],
    [
      'deux accents',
      'a.svg',
      juste('<circle class="accent" r="4"/><rect class="accent" width="4" height="4"/>'),
      'un seul élément accent',
    ],
  ])('refuse %s', (_cas, fichier, svg, attendu) => {
    const fautes = verifierIllustration(fichier, svg)
    expect(fautes.length).toBeGreaterThan(0)
    expect(fautes.join('\n')).toContain(attendu)
  })
})

describe('pnpm design:tokens : les illustrations', () => {
  function essai(): string {
    const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
    cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
    mkdirSync(join(racine, 'assets/illustrations'), { recursive: true })
    return racine
  }

  it('copie chaque illustration dans le paquet, telle quelle, et retire celle qui n’a plus de source', async () => {
    const racine = essai()
    writeFileSync(join(racine, 'assets/illustrations/branches.svg'), juste())
    mkdirSync(join(racine, 'packages/design/illustrations'), { recursive: true })
    writeFileSync(join(racine, 'packages/design/illustrations/ancienne.svg'), juste())
    const { fautes } = await designTokens(racine)
    expect(fautes).toEqual([])
    expect(readFileSync(join(racine, 'packages/design/illustrations/branches.svg'), 'utf8')).toBe(
      juste(),
    )
    expect(existsSync(join(racine, 'packages/design/illustrations/ancienne.svg'))).toBe(false)
  })

  it('refuse d’écrire quoi que ce soit si une illustration enfreint le contrat', async () => {
    const racine = essai()
    writeFileSync(join(racine, 'assets/illustrations/sans-accent.svg'), juste('<path d="M0 0"/>'))
    const { fautes, ecrits } = await designTokens(racine)
    expect(fautes).toEqual([
      'assets/illustrations/sans-accent.svg : un seul élément accent attendu, 0 trouvé',
    ])
    expect(ecrits).toEqual([])
  })
})
