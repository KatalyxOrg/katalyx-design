// La couture 1 de la spec #140 pour un document A4 (#144) : la commande `katalyx-doc`, jugée dans ce
// que reçoit le lecteur, les pixels et l'ordre de lecture du PDF, le HTML livré à l'écran, et le
// message d'un refus. Une page A4 se lit sur sa grille de 794 × 1123 px.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { describe, expect, it } from 'vitest'
import { rendre } from './rendre.ts'

const DELAI = 60_000

const ENCRE = '#161110'
const PAPIER = '#fdfcfc'
const PIERRE = '#d3cec7'
const PIERRE_CLAIR = '#ece9e5'
const ORANGE = '#e85431'
const ATTENTION = '#f0b464'

async function rendreDEssai(corps: string) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-direction-d-a4-'))
  const chemin = join(dossier, 'essai.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Essai en A4</title></head>
<body>
${corps}
</body>
</html>
`,
  )
  return rendre(chemin, { sortie: join(dossier, 'livrable') })
}

/** Le livrable d'un document accepté. */
async function livrer(corps: string) {
  const rendu = await rendreDEssai(corps)
  expect(rendu.erreur).toBeUndefined()
  expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
  return { pdf: rendu.pdf ?? '', html: rendu.html ?? '', pages: rendu.pages ?? 0 }
}

/** Les pixels d'une page du PDF, un par px CSS. */
function lirePage(pdf: string, page = 1) {
  const n = String(page)
  const ppm = execFileSync('pdftoppm', ['-r', '96', '-f', n, '-l', n, pdf], { maxBuffer: 2 ** 26 })
  const [, l, h] = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0, 40).toString('latin1')) ?? []
  const [largeur, hauteur] = [Number(l), Number(h)]
  const debut = ppm.length - largeur * hauteur * 3
  const couleur = (x: number, y: number) =>
    `#${ppm.subarray(debut + (y * largeur + x) * 3, debut + (y * largeur + x) * 3 + 3).toString('hex')}`
  /** Les couleurs d'une colonne de pixels, sans doublon, du haut au bas de la page par défaut. */
  const colonne = (x: number, de = 1, a = hauteur - 2) => [
    ...new Set(Array.from({ length: a - de }, (_, i) => couleur(x, de + i))),
  ]
  /** La première hauteur, depuis `de`, où la colonne `x` prend cette couleur. */
  const chercher = (x: number, voulue: string, de = 0) => {
    for (let y = de; y < hauteur; y++) if (couleur(x, y) === voulue) return y
    return -1
  }
  return { couleur, colonne, chercher, hauteur }
}

const texteDe = (pdf: string, page?: number) =>
  execFileSync(
    'pdftotext',
    [...(page ? ['-f', String(page), '-l', String(page)] : []), '-layout', pdf, '-'],
    { encoding: 'utf8' },
  )

/** Le texte du PDF dans l'ordre de ses balises : celui dans lequel un lecteur d'écran le lit. */
const texteLu = (pdf: string) =>
  [
    ...execFileSync('pdfinfo', ['-struct-text', pdf], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).matchAll(/^\s*"(.*)"$/gm),
  ]
    .map((m) => (m[1] ?? '').trim())
    .filter((t) => t !== '')

const phrases = (n: number) =>
  Array.from({ length: n }, (_, i) => `<p>Une phrase de texte courant, la ${i + 1}.</p>`).join('')

const DESSIN = '<div class="k-disque"><div data-k-illustration="tests"></div></div>'

const section = (numero: number, titre: string, corps: string) =>
  `<section class="k-section" id="s${numero}"><h2 class="k-section__titre"><span class="k-section__numero">${numero}</span> ${titre}</h2>${corps}</section>`

describe('la marge Pierre d’un document A4 (récit 18)', () => {
  it(
    'est continue du haut au bas de chaque page intérieure, avec le numéro, et absente de la couverture',
    async () => {
      const { pdf, pages } = await livrer(
        `<div class="k-page k-page--encre"><h1 style="padding: 60px">Le titre</h1></div>${phrases(70)}`,
      )
      expect(pages).toBeGreaterThan(2)
      expect(lirePage(pdf, 1).colonne(4)).toEqual([ENCRE])
      for (let n = 2; n <= pages; n++) {
        const page = lirePage(pdf, n)
        // À gauche et à droite du numéro, sur toute la hauteur ; puis le papier, sans couture.
        expect([n, page.colonne(4), page.colonne(101)]).toEqual([n, [PIERRE], [PIERRE]])
        expect([n, page.colonne(108)]).toEqual([n, [PAPIER]])
        expect(texteDe(pdf, n)).toMatch(new RegExp(`${n} ?/ ?${pages}\\s+Essai en A4`))
      }
      expect(texteDe(pdf, 1)).not.toContain('Essai en A4')
    },
    DELAI,
  )
})

describe('les blocs d’un document A4 (récits 19 à 25)', () => {
  it(
    'une section s’ouvre par un bandeau à fond perdu, son numéro dans un disque orange, sa bande à droite',
    async () => {
      const { pdf } = await livrer(section(1, 'Un titre', '<p>Le contenu.</p>'))
      const page = lirePage(pdf)
      const haut = page.chercher(4, ENCRE)
      const milieu = haut + 41
      expect(page.couleur(4, milieu)).toBe(ENCRE)
      expect(page.couleur(36, milieu)).toBe(ORANGE)
      expect(page.couleur(500, milieu)).toBe(ENCRE)
      // La diagonale : la bande orange est plus à droite en haut qu'en bas, puis le papier.
      expect(page.couleur(700, haut + 3)).toBe(ORANGE)
      expect(page.couleur(700, haut + 78)).toBe(PAPIER)
      expect(page.couleur(740, milieu)).toBe(PAPIER)
      expect(texteLu(pdf)).toEqual(['1', 'Un titre', 'Le contenu.'])
    },
    DELAI,
  )

  it(
    'un Encadré est sur Pierre ; « attention » est sur l’aplat, dans sa couleur d’état, jamais en orange',
    async () => {
      const { pdf } = await livrer(
        `<aside class="k-encadre"><p class="k-encadre__titre">Une remarque</p><p>Son texte.</p></aside>
<aside class="k-encadre k-encadre--attention"><p class="k-encadre__titre">Un risque</p><p>Son texte.</p></aside>`,
      )
      const page = lirePage(pdf)
      expect(page.colonne(140, 1, 1000)).toEqual([PAPIER, PIERRE, ENCRE])
      const couleurs = new Set(Array.from({ length: 60 }, (_, i) => page.colonne(158 + i)).flat())
      expect(couleurs).toContain(ATTENTION)
      expect(couleurs).not.toContain(ORANGE)
    },
    DELAI,
  )

  it(
    'un bloc coupé par un saut de page garde son fond, et la page sa marge',
    async () => {
      const lignes = Array.from({ length: 90 }, (_, i) => `ligne ${i + 1}`).join('\n')
      for (const [bloc, fond] of [
        [
          `<div class="k-code"><div class="k-code__entete"><p class="k-code__titre">La demande</p></div><pre class="k-code__contenu"><code>${lignes}</code></pre></div>`,
          PIERRE_CLAIR,
        ],
        [`<aside class="k-encadre">${phrases(42)}</aside>`, PIERRE],
      ] as const) {
        const { pdf, pages } = await livrer(bloc)
        expect(pages).toBe(2)
        for (const n of [1, 2]) {
          const page = lirePage(pdf, n)
          expect(page.colonne(4)).toEqual([PIERRE])
          expect(page.couleur(700, 66)).toBe(n === 1 && fond === PIERRE_CLAIR ? ENCRE : fond)
          expect(page.couleur(700, 300)).toBe(fond)
        }
        // La marge intérieure est reprise en haut de la page 2, avant la première ligne.
        expect(lirePage(pdf, 2).colonne(154, 62, 72)).toEqual([fond])
      }
    },
    DELAI,
  )

  it(
    '« À retenir » déborde sur la marge, sur l’aplat',
    async () => {
      const { pdf } = await livrer(
        '<div class="k-phrase"><p class="k-phrase__intitule">À retenir</p><p class="k-phrase__texte">Une phrase.</p></div>',
      )
      const page = lirePage(pdf)
      const y = page.chercher(70, ENCRE)
      expect(y).toBeGreaterThan(0)
      expect(page.couleur(740, y + 10)).toBe(ENCRE)
      expect(page.couleur(20, y + 10)).toBe(PIERRE)
    },
    DELAI,
  )

  it(
    'le chiffre décisif est dans un disque orange, les autres sur l’aplat',
    async () => {
      const chiffre = (classe: string, valeur: string) =>
        `<div class="k-chiffres__chiffre ${classe}"><p class="k-chiffres__valeur">${valeur}</p><p class="k-chiffres__libelle">vérifications</p></div>`
      const { pdf } = await livrer(
        `<div class="k-chiffres">${chiffre('k-chiffres__chiffre--decisif', '13')}${chiffre('', '7')}${chiffre('', '4')}</div>`,
      )
      const page = lirePage(pdf)
      const haut = page.chercher(740, ENCRE)
      const x = Array.from({ length: 794 }, (_, i) => i)
      const y = haut + 20
      const orange = x.filter((i) => page.couleur(i, y) === ORANGE)
      const plusHaut = x.filter((i) => page.couleur(i, haut - 8) === ORANGE)
      // Un rond : il dépasse de l'aplat en haut, où il est plus étroit.
      expect(plusHaut.length).toBeGreaterThan(0)
      expect(plusHaut.length).toBeLessThan(orange.length)
    },
    DELAI,
  )
})

const COUVERTURE = `<div class="k-page k-page--pierre" data-k-modele="premiere-page">
  <div data-k-motif></div>
  <div class="k-disque"><div data-k-illustration="tests"></div></div>
  <header class="k-couverture">
    <p class="k-surtitre">Guide</p>
    <h1 class="k-couverture__titre">Le titre du document</h1>
    <p class="k-couverture__chapo">Ce que le lecteur y trouve.</p>
  </header>
  <nav class="k-sommaire" aria-label="Sommaire">
    <ol class="k-sommaire__liste">
      <li><a class="k-sommaire__lien" href="#s1"><span class="k-sommaire__numero">1</span><span class="k-sommaire__intitule">La première</span></a></li>
      <li><a class="k-sommaire__lien" href="#s2"><span class="k-sommaire__numero">2</span><span class="k-sommaire__intitule">La seconde</span></a></li>
    </ol>
  </nav>
  <div class="k-couverture__bas">
    <img class="k-couverture__logo" data-k-logo="logo-encre" alt="Katalyx">
    <p class="k-diffusion">Diffusion libre</p>
  </div>
</div>`

describe('la couverture d’un document A4 (récits 16 et 17)', () => {
  it(
    'pleine page : le X et le disque en haut, le titre sur l’aplat, le sommaire, puis le logo',
    async () => {
      const { pdf } = await livrer(COUVERTURE + section(1, 'La première', '<p>Un texte.</p>'))
      const page = lirePage(pdf)
      expect(page.couleur(4, 60)).toBe(PIERRE)
      expect(page.colonne(300, 1, 100)).toContain(ENCRE)
      // Le disque, sur le papier ; l'aplat du titre, d'un bord à l'autre ; puis le Pierre.
      expect(page.couleur(516, 120)).toBe(PAPIER)
      expect(page.couleur(4, 560)).toBe(ENCRE)
      expect(page.couleur(790, 560)).toBe(ENCRE)
      expect(page.couleur(4, 1000)).toBe(PIERRE)
      expect(texteLu(pdf).slice(0, 8)).toEqual([
        'Guide',
        'Le titre du document',
        'Ce que le lecteur y trouve.',
        '1',
        'La première',
        '2',
        'La seconde',
        'Diffusion libre',
      ])
    },
    DELAI,
  )

  it(
    'pleine page : un sommaire trop long pour elle refuse le rendu',
    async () => {
      const entree =
        '<li><a class="k-sommaire__lien" href="#s1"><span class="k-sommaire__numero">9</span><span class="k-sommaire__intitule">Une entrée de plus dans le sommaire</span></a></li>'
      const rendu = await rendreDEssai(COUVERTURE.replace('</ol>', `${entree.repeat(40)}</ol>`))
      expect(rendu.ok).toBe(false)
      expect(rendu.verifications.flatMap((v) => v.fautes)[0]?.regle).toBe('page-fixe-debordee')
    },
    DELAI,
  )

  it(
    'en bandeau : l’aplat part du bord haut de la première page, et la marge Pierre le suit',
    async () => {
      const { pdf, pages } = await livrer(
        `<header class="k-couverture"><div class="k-couverture__haut"><img class="k-couverture__logo" data-k-logo="logo-blanc" alt="Katalyx"><p class="k-diffusion">Diffusion libre</p></div><h1 class="k-couverture__titre">Une fiche</h1></header>${phrases(3)}`,
      )
      expect(pages).toBe(1)
      const page = lirePage(pdf)
      expect(page.couleur(4, 1)).toBe(ENCRE)
      const bas = page.chercher(4, PIERRE)
      expect(bas).toBeGreaterThan(80)
      expect(bas).toBeLessThan(330)
      expect(page.colonne(4, bas + 1)).toEqual([PIERRE])
      expect(page.couleur(790, bas + 6)).toBe(PAPIER)
    },
    DELAI,
  )

  it(
    'une illustration se pose aussi à l’ouverture d’une partie, à côté de son texte',
    async () => {
      const { html } = await livrer(
        section(1, 'La première', `${DESSIN}${phrases(1)}`) + section(2, 'La seconde', phrases(1)),
      )
      const navigateur = await chromium.launch()
      try {
        const page = await navigateur.newPage()
        await page.goto(pathToFileURL(html).href)
        const boites = await page.$eval('.k-section > .k-disque', (d) => {
          const r = d.getBoundingClientRect()
          const p = (d.nextElementSibling as Element).getBoundingClientRect()
          return { largeur: r.width, memeHauteur: p.top < r.bottom }
        })
        expect(boites.largeur).toBeGreaterThanOrEqual(160)
        expect(boites.memeHauteur).toBe(true)
        // Le Bandeau de la partie suivante garde sa largeur, sous le dessin.
        const largeurs = await page.$$eval('.k-section__titre', (titres) =>
          titres.map((e) => e.getBoundingClientRect().width),
        )
        expect(largeurs[1]).toBe(largeurs[0])
      } finally {
        await navigateur.close()
      }
    },
    DELAI,
  )

  it(
    'ailleurs dans un A4, une illustration refuse le rendu',
    async () => {
      for (const corps of [
        '<p>Un texte.</p><div data-k-illustration="tests"></div>',
        '<div class="k-page"><h1>Une page</h1><div data-k-illustration="tests"></div></div>',
        section(1, 'La première', `<p>Un texte.</p>${DESSIN}`),
        section(1, 'La première', DESSIN + DESSIN),
        section(1, 'La première', DESSIN.replace(/(<div data.*?<\/div>)/, '$1$1')),
        COUVERTURE.replace(/(<div data-k-illustration.*?<\/div>)/, '$1$1'),
        section(
          1,
          'La première',
          `${DESSIN}<p>Un texte.</p><h2 class="k-section__titre">Un second titre</h2>${DESSIN}`,
        ),
      ]) {
        const rendu = await rendreDEssai(corps)
        expect(rendu.ok).toBe(false)
        expect(rendu.erreur).toMatch(
          /data-k-illustration hors de sa place .*Première page.*Section/,
        )
      }
    },
    DELAI,
  )
})

describe('la couverture est la première page du document, et la seule (récit 33)', () => {
  const page = '<section class="k-page"><h2>Une page</h2></section>'
  for (const [cas, corps] of [
    ['après un texte', `<p>Un texte.</p>${COUVERTURE}`],
    ['après une autre page', page + COUVERTURE],
    ['en double', COUVERTURE + COUVERTURE],
  ] as const)
    it(
      `${cas}, le X et l’illustration sont refusés`,
      async () => {
        const rendu = await rendreDEssai(corps)
        expect(rendu.ok).toBe(false)
        expect(rendu.erreur).toMatch(/data-k-motif hors de sa place/)
        const sansMotif = await rendreDEssai(corps.replaceAll('<div data-k-motif></div>', ''))
        expect(sansMotif.ok).toBe(false)
        expect(sansMotif.erreur).toMatch(/data-k-illustration hors de sa place/)
      },
      DELAI,
    )
})

describe('le blanc sous le Sommaire de la couverture', () => {
  it(
    'le Sommaire garde au moins 32 px avant le logo, aussi long soit-il',
    async () => {
      const sous = (n: number) =>
        `<ol class="k-sommaire__sous-liste">${'<li><a class="k-sommaire__lien" href="#s1"><span class="k-sommaire__numero">1.1</span><span class="k-sommaire__intitule">Un intertitre</span></a></li>'.repeat(n)}</ol>`
      const ecarts: number[] = []
      const navigateur = await chromium.launch()
      try {
        for (let n = 0; n < 12; n++) {
          const rendu = await rendreDEssai(COUVERTURE.replace('</a></li>', `</a>${sous(n)}</li>`))
          if (!rendu.ok) break
          const page = await navigateur.newPage()
          await page.emulateMedia({ media: 'print' })
          await page.goto(pathToFileURL(rendu.html ?? '').href)
          ecarts.push(
            await page.evaluate(() => {
              const boite = (s: string) => document.querySelector(s)?.getBoundingClientRect()
              return (
                (boite('.k-couverture__bas')?.top ?? 0) -
                (boite('.k-page .k-sommaire')?.bottom ?? 0)
              )
            }),
          )
          await page.close()
        }
      } finally {
        await navigateur.close()
      }
      expect(ecarts.length).toBeGreaterThan(1)
      expect(Math.min(...ecarts)).toBeGreaterThanOrEqual(32)
    },
    DELAI,
  )
})

describe('la Comparaison d’un document A4 (récit 9)', () => {
  const option = (nom: string, recommandee = false) =>
    `<div class="k-comparaison__option${recommandee ? ' k-comparaison__option--recommandee' : ''}"><p class="k-comparaison__mention">Voie</p><h3 class="k-comparaison__titre">${nom}</h3><p>Les bases, puis une heure sur vos propres cas d’usage.</p></div>`

  it(
    'l’option recommandée recouvre ses voisines sans couvrir leur texte ; à 390 px, elles s’empilent',
    async () => {
      const navigateur = await chromium.launch()
      try {
        for (const [options, rang] of [
          [[option('Un'), option('Deux', true), option('Trois')], 1],
          [[option('Un', true), option('Deux')], 0],
          [[option('Un'), option('Deux'), option('Trois'), option('Quatre', true)], 3],
        ] as const) {
          const { html } = await livrer(`<div class="k-comparaison">${options.join('')}</div>`)
          for (const [media, largeur] of [
            ['print', 794],
            ['screen', 1280],
            ['screen', 390],
          ] as const) {
            const page = await navigateur.newPage({ viewport: { width: largeur, height: 900 } })
            await page.emulateMedia({ media })
            await page.goto(pathToFileURL(html).href)
            const boites = await page.$$eval('.k-comparaison__option', (es) =>
              es.map((e) => {
                const texte = document.createRange()
                texte.selectNodeContents(e)
                const lignes = [...texte.getClientRects()]
                const { left, right, top, bottom } = e.getBoundingClientRect()
                return {
                  left,
                  right,
                  top,
                  bottom,
                  texteGauche: Math.min(...lignes.map((l) => l.left)),
                  texteDroite: Math.max(...lignes.map((l) => l.right)),
                }
              }),
            )
            const devant = boites[rang]
            const avant = boites[rang - 1]
            const apres = boites[rang + 1]
            if (!devant) throw new Error('option recommandée attendue')
            if (largeur === 390) {
              expect(new Set(boites.map((b) => b.left)).size).toBe(1)
              expect(new Set(boites.map((b) => b.right)).size).toBe(1)
            } else {
              if (avant) {
                expect(avant.right).toBeGreaterThan(devant.left)
                expect(avant.texteDroite).toBeLessThanOrEqual(devant.left)
              }
              if (apres) {
                expect(apres.left).toBeLessThan(devant.right)
                expect(apres.texteGauche).toBeGreaterThanOrEqual(devant.right)
              }
            }
            await page.close()
          }
        }
      } finally {
        await navigateur.close()
      }
    },
    DELAI,
  )
})

describe('un document A4 à l’écran (récit 24)', () => {
  const TABLEAU = `<table class="k-tableau"><caption class="k-tableau__legende">Les exigences</caption><thead><tr>${['Identifiant', 'Intitulé', 'Priorité', 'Critères', 'Responsable'].map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody><tr>${'<td>Indispensable</td>'.repeat(5)}</tr></tbody></table>`

  it(
    'se lit sans défilement horizontal en 1280 et en 390 px ; un Tableau trop large défile dans son cadre',
    async () => {
      const { html } = await livrer(COUVERTURE + section(1, 'La première', TABLEAU))
      const navigateur = await chromium.launch()
      try {
        const page = await navigateur.newPage()
        await page.goto(pathToFileURL(html).href)
        for (const largeur of [1280, 390]) {
          await page.setViewportSize({ width: largeur, height: 900 })
          const depasse = () =>
            page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
          await expect.poll(depasse).toBeLessThanOrEqual(0)
        }
        // Au clavier : le cadre reçoit le focus, et dit son nom.
        const cadre = page.getByRole('region', { name: 'Les exigences' })
        await cadre.focus()
        expect(await cadre.evaluate((e) => e === document.activeElement)).toBe(true)
        expect(await cadre.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true)
        // Le titre de la Section reste entier dans la fenêtre.
        const titre = await page.getByRole('heading', { name: /La première/ }).boundingBox()
        expect((titre?.x ?? 0) + (titre?.width ?? 999)).toBeLessThanOrEqual(390)
      } finally {
        await navigateur.close()
      }
    },
    DELAI,
  )
})
