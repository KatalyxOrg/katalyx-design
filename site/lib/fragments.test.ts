import { describe, expect, it } from 'vitest'
import { feuilleDuRendu, formesQuiEmploient, lireFragments, rendusDe } from './fragments.ts'

describe('les fragments Éditoriaux', () => {
  it('lit chaque fragment : son nom, son titre, ses rendus, son balisage exact', () => {
    const source = [
      '<!-- fragment simple : L’Encadré simple -->',
      '<aside class="k-encadre">',
      '  <p>Texte.</p>',
      '</aside>',
      '',
      '<!-- fragment diapo [diapo] : Le pied',
      '     d’une diapositive -->',
      '<footer class="k-pied k-pied--diapo"></footer>',
      '',
    ].join('\n')
    expect(lireFragments(source)).toEqual([
      {
        nom: 'simple',
        titre: 'L’Encadré simple',
        code: '<aside class="k-encadre">\n  <p>Texte.</p>\n</aside>',
      },
      {
        nom: 'diapo',
        titre: 'Le pied d’une diapositive',
        rendus: ['diapo'],
        code: '<footer class="k-pied k-pied--diapo"></footer>',
      },
    ])
  })

  it('lit la densité de la présentation d’un fragment', () => {
    const [f] = lireFragments(
      '<!-- fragment affiche [diapo, densité lecture] : En affiche -->\n<p></p>',
    )
    expect(f).toMatchObject({ nom: 'affiche', rendus: ['diapo'], lecture: true })
  })

  it('ne montre un exemple sur le web que si le fragment le demande : il y a son propre balisage (#149)', () => {
    const [f] = lireFragments(
      '<!-- fragment web [web] : Sur une page web -->\n<header class="bg-aplat"></header>',
    )
    expect(f).toMatchObject({ nom: 'web', rendus: ['web'] })
    expect(rendusDe(['écran', 'A4', 'web'], f?.rendus)).toEqual(['web'])
  })

  it('montre les rendus de la Fiche, hors web, ou ceux que le fragment restreint', () => {
    expect(rendusDe(['écran', 'A4', 'diapo', 'web'])).toEqual(['écran', 'A4', 'diapo'])
    expect(rendusDe(['A4', 'diapo'], ['diapo'])).toEqual(['diapo'])
    expect(rendusDe(['web'])).toEqual([])
  })
})

describe('les Formes qui emploient un élément', () => {
  const formes = [
    {
      id: 'memo-d-analyse',
      nom: 'mémo d’analyse',
      html: '<div class="k-page" data-k-modele="premiere-page"><aside class="k-encadre k-encadre--attention">',
    },
    {
      id: 'proposition',
      nom: 'proposition',
      html: '<p class="k-encadre__titre">Pas un Encadré</p>',
    },
    { id: 'presentation', nom: 'présentation', html: '<aside class="x k-encadre">' },
  ]

  it('un Composant : les Formes dont le document d’exemple porte sa classe', () => {
    expect(
      formesQuiEmploient(
        { sorte: 'composant', slug: 'encadre', identifiants: ['k-encadre'] },
        formes,
      ),
    ).toEqual(['memo-d-analyse', 'presentation'])
  })

  it('un Modèle : les Formes dont une page porte son nom en data-k-modele', () => {
    expect(
      formesQuiEmploient({ sorte: 'modele', slug: 'premiere-page', identifiants: [] }, formes),
    ).toEqual(['memo-d-analyse'])
  })
})

describe('la feuille d’un rendu, pour le cadre Éditorial', () => {
  const css = [
    '.a { color: red; }',
    '@media print {',
    '  :root { --t: 9pt; }',
    '  .b { display: none; }',
    '}',
    '@media screen {',
    '  body { max-width: 52rem; }',
    '}',
    '@media screen and (max-width: 40rem) {',
    '  .c { display: block; }',
    '}',
  ].join('\n')

  it('écran : la feuille telle qu’un navigateur la lit à l’écran', () => {
    expect(feuilleDuRendu(css, 'écran')).toBe(css)
  })

  it('A4 : ce qui vaut à l’impression s’applique, ce qui vaut à l’écran tombe', () => {
    const a4 = feuilleDuRendu(css, 'A4')
    expect(a4).toContain(':root { --t: 9pt; }')
    expect(a4).toContain('.b { display: none; }')
    expect(a4).not.toContain('@media')
    expect(a4).not.toContain('max-width')
    expect(a4).toContain('.a { color: red; }')
  })

  it('diapo : l’écran sans l’impression, et sans seuil d’écran étroit', () => {
    const diapo = feuilleDuRendu(css, 'diapo')
    expect(diapo).toContain('body { max-width: 52rem; }')
    expect(diapo).not.toContain('--t: 9pt')
    expect(diapo).not.toContain('.c {')
  })
})
