// Les marqueurs d'un document (`data-k-logo`, `data-k-illustration`, `data-k-motif`,
// `data-k-clavier`, `data-k-personnes`) : seuls les vrais éléments comptent, lus comme Chrome les
// lit, et le reste de la source garde ses octets (#134, #136).
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lireLesIllustrations, lireLesLogos, poserLesMarqueurs } from './composants.ts'
import { rendre } from './rendre.ts'

const PAQUET = join(import.meta.dirname, '..', '..')
const DESSINS = { logos: lireLesLogos(PAQUET), illustrations: lireLesIllustrations(PAQUET) }
const poser = (html: string) => poserLesMarqueurs(html, DESSINS)

const niveaux = (contenu: string) =>
  `<figure class="k-schema k-schema--flux"><ol class="k-schema__niveaux">${contenu}</ol></figure>`
const niveau = (nombre: string) =>
  `<li class="k-schema__niveau" data-k-personnes="${nombre}">Direction</li>`

/** Une page fixe où le Motif a sa place (ADR 0021). */
const INTERCALAIRE = '<section class="k-page" data-k-modele="diapositive-intercalaire">'

describe('les marqueurs : ce qui refuse le rendu', () => {
  for (const [cas, source, refus] of [
    [
      'un état inconnu qui commence par un état connu',
      '<div data-k-clavier="partage inconnu"></div>',
      /^clavier inconnu : data-k-clavier="partage inconnu"/,
    ],
    [
      'un état inconnu sur un élément non vide',
      '<div data-k-clavier="bidon">Texte</div>',
      /^clavier inconnu : data-k-clavier="bidon"/,
    ],
    [
      'un état inconnu autour d’un commentaire',
      '<div data-k-clavier="autre"><!-- repère --></div>',
      /^clavier inconnu : data-k-clavier="autre"/,
    ],
    [
      'un état connu sur un élément non vide',
      '<div data-k-clavier="partage">Texte</div>',
      /^data-k-clavier="partage" sur un <div> qui a un contenu/,
    ],
    [
      'une figure de Clavier à laquelle l’auteur a ajouté un texte',
      `${poser('<div data-k-clavier="partage"></div>').html.replace('</figure>', '')}<p>Texte</p></figure>`,
      /^data-k-clavier="partage" sur un <figure> qui a un contenu/,
    ],
    [
      'une illustration sur un élément non vide',
      '<div data-k-illustration="branches">Texte</div>',
      /^data-k-illustration="branches" sur un <div> qui a un contenu/,
    ],
    [
      'un Motif sur un élément non vide',
      `${INTERCALAIRE}<div data-k-motif><p>Texte</p></div></section>`,
      /^data-k-motif sur un <div> qui a un contenu/,
    ],
    [
      'une variante du Motif qui est un nom de JavaScript',
      '<div data-k-motif="constructor"></div>',
      /^motif inconnu : data-k-motif="constructor"/,
    ],
    [
      'deux dessins sur le même élément',
      '<div data-k-illustration="branches" data-k-clavier="partage"></div>',
      /^data-k-illustration et data-k-clavier sur le même <div>/,
    ],
    [
      'des personnes sur un paragraphe hors d’un Schéma',
      '<p class="k-schema__niveau" data-k-personnes="2">Direction</p>',
      /^data-k-personnes="2" refusé/,
    ],
    ['des personnes sur un niveau hors d’un Schéma', niveau('2'), /^data-k-personnes="2" refusé/],
    [
      'des personnes sur un <p> parmi les niveaux',
      niveaux('<p class="k-schema__niveau" data-k-personnes="2">Direction</p>'),
      /^data-k-personnes="2" refusé/,
    ],
    [
      'des personnes dans un Schéma qui n’est pas en deux flux',
      niveaux(niveau('2')).replace('k-schema--flux', 'k-schema--axe'),
      /^data-k-personnes="2" refusé/,
    ],
  ] as const)
    it(cas, () => {
      const pose = poser(source)
      expect(pose.refus[0]).toMatch(refus)
      expect(pose.html).toBe(source)
    })
})

describe('les marqueurs : ce qui n’en est pas un', () => {
  for (const source of [
    '<!-- <div data-k-clavier="partage"></div> -->',
    '<!-- <li data-k-personnes="2"></li> -->',
    '<!-- <img data-k-logo="bidon"> -->',
    '<div title="le data-k-clavier de mon test">Texte</div>',
    '<div title="le data-k-clavier=partage ici"></div>',
    '<div title="un <div data-k-motif></div> cité"></div>',
    `<script>const essai = '<div data-k-clavier="bidon"></div>'</script>`,
    '<style>/* <div data-k-motif></div> */ [data-k-clavier="bidon"] { color: red }</style>',
    '<textarea><div data-k-illustration="bidon"></div></textarea>',
    '<div data-k-clavier-perso="bidon"></div>',
  ])
    it(source, () => {
      expect(poser(source)).toEqual({ html: source, refus: [], marqueurs: new Set() })
    })
})

describe('les marqueurs : la lecture des attributs', () => {
  it('une espace insécable ne sépare pas deux classes, comme dans Chrome', () => {
    const source = niveaux(niveau('2')).replace('k-schema--flux', 'k-schema--flux\u00a0autre')
    expect(poser(source).refus).toHaveLength(1)
  })

  it('un « > », des guillemets et des entités passent dans le nom accessible, et y restent', () => {
    for (const marqueur of ['data-k-clavier="partage"', 'data-k-illustration="branches"']) {
      const une = poser(
        `<div ${marqueur} aria-label="a > b &amp;amp; « c » &quot;d&quot; $& R&D"></div>`,
      )
      expect(une.refus).toEqual([])
      expect(une.html).toContain(
        'aria-label="a &gt; b &amp;amp; « c » &quot;d&quot; $&amp; R&amp;D"',
      )
      expect(poser(une.html)).toEqual(une)
    }
  })

  it('un attribut cité dans la valeur d’un autre n’est pas repris', () => {
    const { html } = poser(
      '<div data-k-clavier="partage" aria-label="Vos équipes id=chef et class=nous"></div>',
    )
    expect(html).toMatch(
      /^<figure class="k-clavier" data-k-clavier="partage"><svg [^>]*aria-label="Vos équipes id=chef et class=nous"/,
    )
  })

  it('un attribut en double : le premier compte, comme dans Chrome', () => {
    const { html, refus } = poser(
      '<div data-k-clavier="katalyx" id="un" data-k-clavier="bidon" id="deux"></div>',
    )
    expect(refus).toEqual([])
    expect(html).toMatch(/^<figure class="k-clavier" id="un" data-k-clavier="katalyx">/)
  })

  it('le logo prend la place du src, sans toucher aux autres attributs', () => {
    const src = DESSINS.logos.get('logo-noir')
    const une = poser(
      `<img alt="a > b src=c" src='vieux.svg' data-src="d"  data-k-logo=logo-noir loading=lazy>`,
    )
    expect(une.html).toBe(
      `<img src="${src}" alt="a > b src=c" data-src="d"  data-k-logo=logo-noir loading=lazy>`,
    )
    expect(poser(une.html)).toEqual(une)
  })
})

describe('les marqueurs : le reste de la source garde ses octets', () => {
  const DESSIN = /<figure class="k-clavier"[\s\S]*?<\/figure>/

  it('BOM, fins de ligne CRLF, balises non fermées, entités et caractères hors du plan de base', () => {
    const avant =
      '\uFEFF<!DOCTYPE html>\r\n<HTML lang=fr>\r\n<head><title>É &eacute; 🎹</title></head>\r\n<body>\r\n<p>Un<p>Deux 🎹\r\n'
    const apres = '\r\n<TABLE><tr><td>x&nbsp;y</table>\r\n<!-- fin --></body>\r\n</HTML>\r\n'
    const une = poser(`${avant}<DIV DATA-K-CLAVIER=partage>\r\n</DIV>${apres}`)
    expect(une.refus).toEqual([])
    expect(une.html.split(DESSIN)).toEqual([avant, apres])
    expect(poser(une.html)).toEqual(une)
  })

  it('un fragment sans <html>, même une ligne de tableau ou un <template>', () => {
    for (const [avant, apres] of [
      ['<style>p { color: red }</style>\n<section>', '</section>'],
      ['<tr><td>', '</td></tr>'],
      ['<template><p>', '</p></template>'],
    ]) {
      const une = poser(`${avant}<span data-k-clavier="partage"></span>${apres}`)
      expect(une.html.split(DESSIN)).toEqual([avant, apres])
      expect(poser(une.html)).toEqual(une)
    }
  })

  it('un élément vide écrit `<div …/>` se remplace, et ce qui le suit reste', () => {
    const { html, refus } = poser(`${INTERCALAIRE}<div data-k-motif/><h2>Partie</h2></section>`)
    expect(refus).toEqual([])
    expect(html).toMatch(
      /^<section [^>]*><svg class="k-motif k-motif--intercalaire"[\s\S]*<\/svg><h2>Partie<\/h2><\/section>$/,
    )
  })

  it('un élément vide écrit `<div …/>` laisse les blancs qui le suivent', () => {
    const { html } = poser(`${INTERCALAIRE}<div data-k-motif/>\r\n</section>`)
    expect(html).toMatch(/<\/svg>\r\n<\/section>$/)
    expect(poser('<p><span data-k-clavier="partage"/></span>x</p>').html).toMatch(
      /<\/figure>x<\/p>$/,
    )
  })

  it('un retour chariot écrit en entité reste une entité', () => {
    const une = poser('<div data-k-clavier="partage" aria-label="a&#13;b"></div>')
    expect(une.html).toContain('aria-label="a&#13;b"')
    expect(poser(une.html)).toEqual(une)
  })

  it('tous les marqueurs d’un document, rendus deux fois', () => {
    const une = poser(
      `<img data-k-logo="logo-noir" alt="Katalyx">${INTERCALAIRE}<div data-k-motif="intercalaire"></div></section><p data-k-illustration="branches" id="b"></p>${niveaux(niveau('2') + niveau('3'))}<div data-k-clavier="katalyx"></div>`,
    )
    expect(une.refus).toEqual([])
    expect([...une.marqueurs]).toEqual([
      'data-k-logo',
      'data-k-motif',
      'data-k-illustration',
      'data-k-personnes',
      'data-k-clavier',
    ])
    expect(poser(une.html)).toEqual(une)
  })
})

describe('la licence de l’icône de Lucide (#136)', () => {
  const notices = (html: string) => html.split('Permission to use, copy, modify').length - 1

  it('une seule notice par document, seulement si l’icône y est, sans doublon au second rendu', () => {
    expect(notices(poser(niveaux('<li class="k-schema__niveau">Direction</li>')).html)).toBe(0)
    const une = poser(niveaux(niveau('2') + niveau('3')) + niveaux(niveau('4')))
    expect(notices(une.html)).toBe(1)
    expect(poser(une.html)).toEqual(une)
  })

  it('elle est celle de Lucide, au mot près', () => {
    const [licence = '?'] = readFileSync(
      join(PAQUET, 'node_modules/lucide-react/LICENSE'),
      'utf8',
    ).split('\n---')
    const mots = (t: string) => t.trim().split(/\s+/).join(' ')
    const [, commentaire = ''] = /<!--([\s\S]*?)-->/.exec(poser(niveaux(niveau('1'))).html) ?? []
    expect(mots(commentaire)).toContain(mots(licence))
  })
})

describe('katalyx-doc : les marqueurs d’un document A4', () => {
  const rendreEnA4 = (corps: string) => {
    const dossier = mkdtempSync(join(tmpdir(), 'katalyx-marqueurs-'))
    const chemin = join(dossier, 'doc.html')
    writeFileSync(
      chemin,
      `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Essai</title></head><body>${corps}</body></html>`,
    )
    return rendre(chemin, { sortie: join(dossier, 'livrable') })
  }

  it('un marqueur en commentaire ou cité dans un attribut ne refuse rien ; la notice est livrée', async () => {
    const rendu = await rendreEnA4(
      `<!-- <div data-k-clavier="partage"></div> --><!-- <li data-k-personnes="2"></li> --><div title="le data-k-clavier de mon test">Texte</div>${niveaux(niveau('2'))}`,
    )
    expect(rendu.erreur).toBeUndefined()
    expect(rendu.ok).toBe(true)
    expect(readFileSync(rendu.html ?? '', 'utf8')).toContain('Lucide Icons and Contributors')
  }, 60_000)

  it('un vrai marqueur y refuse le rendu, même après un attribut qui contient un « > »', async () => {
    const rendu = await rendreEnA4('<div title="a > b" data-k-motif></div>')
    expect(rendu.erreur).toMatch(/^data-k-motif hors de sa place/)
  }, 60_000)
})
