// La couture 1 de la spec #140 : la commande `katalyx-doc` sur les formes de la direction D (ADR
// 0021), jugées dans ce que reçoit le lecteur, le PDF et le message d'un refus. Les pixels se lisent
// dans la page rastérisée par poppler, sur la grille de 1280 × 720 px de la diapositive.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { type Rendu, rendre } from './rendre.ts'

const DELAI = 60_000

const ENCRE = '#161110'
const PAPIER = '#fdfcfc'
const PIERRE = '#d3cec7'
const ORANGE = '#e85431'

/** Une image unie, en data URI. */
const image = (couleur: string) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${couleur}"/></svg>`).toString('base64')}`

async function rendreDEssai(
  corps: string,
  { format = 'presentation', densite = '', tete = '' } = {},
): Promise<Rendu> {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-direction-d-'))
  const chemin = join(dossier, 'essai.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr" data-k-format="${format}"${densite ? ` data-k-densite="${densite}"` : ''}>
<head><meta charset="utf-8"><title>Essai de la direction D</title>${tete}</head>
<body>
${corps}
</body>
</html>
`,
  )
  return rendre(chemin, { sortie: join(dossier, 'livrable') })
}

const fautes = (rendu: Rendu) => rendu.verifications.flatMap((v) => v.fautes)

/** Le PDF d'un document accepté. */
async function pdfDe(corps: string, options = {}): Promise<string> {
  const rendu = await rendreDEssai(corps, options)
  expect(rendu.erreur).toBeUndefined()
  expect(fautes(rendu)).toEqual([])
  return rendu.pdf ?? ''
}

/** La couleur de chaque pixel d'une page du PDF, un pixel par px CSS. */
function lirePage(pdf: string, page = 1) {
  const n = String(page)
  const ppm = execFileSync('pdftoppm', ['-r', '96', '-f', n, '-l', n, pdf], { maxBuffer: 2 ** 26 })
  const [, l, h] = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0, 40).toString('latin1')) ?? []
  const [largeur, hauteur] = [Number(l), Number(h)]
  const debut = ppm.length - largeur * hauteur * 3
  const couleur = (x: number, y: number) =>
    `#${ppm.subarray(debut + (y * largeur + x) * 3, debut + (y * largeur + x) * 3 + 3).toString('hex')}`
  /** Les couleurs d'un rectangle, sans doublon. */
  const couleurs = (x: number, y: number, dx: number, dy: number) => {
    const vues = new Set<string>()
    for (let j = y; j < y + dy; j++) for (let i = x; i < x + dx; i++) vues.add(couleur(i, j))
    return [...vues]
  }
  return { couleur, couleurs }
}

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

/** Le plus grand écart entre deux couleurs, canal par canal. */
const ecart = (a: string, b: string) =>
  Math.max(
    ...[1, 3, 5].map((i) =>
      Math.abs(Number.parseInt(a.slice(i, i + 2), 16) - Number.parseInt(b.slice(i, i + 2), 16)),
    ),
  )

const PIED = (logo = 'logo-noir') =>
  `<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="${logo}" alt="Katalyx"></footer>`

describe('les formes plus grandes que la diapositive (récit 30)', () => {
  it(
    'un disque plus haut que la diapositive se rend entier, sur une seule page',
    async () => {
      const rendu = await rendreDEssai(
        `<section class="k-page"><h2>Un titre</h2><div class="k-disque k-disque--accent" data-k-fond-perdu aria-hidden="true" style="position: absolute; z-index: -1; left: 400px; top: -140px; width: 1000px"></div></section>
<section class="k-page"><h2>La suivante</h2></section>`,
      )
      expect(fautes(rendu)).toEqual([])
      expect(rendu.pages).toBe(2)
      const page = lirePage(rendu.pdf ?? '')
      // Le cercle de centre (900, 360) et de rayon 500 : au milieu, il touche x = 400 ; en bas de la
      // diapositive, son bord est à 900 - √(500² - 350²) ≈ 543. Coupé par la pagination, il y restait
      // à 400.
      expect(page.couleur(410, 360)).toBe(ORANGE)
      expect(page.couleur(520, 710)).toBe(PAPIER)
      expect(page.couleur(560, 710)).toBe(ORANGE)
      expect(lirePage(rendu.pdf ?? '', 2).couleur(900, 360)).toBe(PAPIER)
    },
    DELAI,
  )
})

describe('le X du symbole, en pleines formes (récits 1, 3, 33, 38)', () => {
  const page = (modele: string, classe = '', contenu = '') =>
    `<section class="k-page ${classe}" data-k-modele="${modele}"><div data-k-motif></div><h2>Un titre</h2>${contenu}</section>`

  it(
    'il suit sa place : ouverture, intercalaire, phrase-clé et dernière page, à l’encre sur Pierre et au Pierre sur l’encre',
    async () => {
      const pdf = await pdfDe(
        [
          page('diapositive-d-ouverture', 'k-page--pierre'),
          page('diapositive-intercalaire', 'k-page--encre'),
          page('diapositive-en-une-phrase', 'k-page--encre'),
          page('derniere-page', 'k-page--pierre'),
        ].join('\n'),
      )
      // Les diagonales du haut, à gauche et à droite du centre, et la grande diagonale orange.
      const ouverture = lirePage(pdf, 1)
      expect(ouverture.couleur(700, 10)).toBe(ENCRE)
      expect(ouverture.couleur(1180, 10)).toBe(ORANGE)
      expect(ouverture.couleur(20, 700)).toBe(PIERRE)
      const intercalaire = lirePage(pdf, 2)
      expect(intercalaire.couleur(590, 10)).toBe(PIERRE)
      expect(intercalaire.couleur(1070, 10)).toBe(ORANGE)
      expect(intercalaire.couleur(20, 700)).toBe(ENCRE)
      expect(lirePage(pdf, 3).couleurs(700, 0, 580, 720)).toEqual(
        expect.arrayContaining([ENCRE, PIERRE, ORANGE]),
      )
      expect(lirePage(pdf, 4).couleurs(0, 0, 1280, 720)).toEqual(
        expect.arrayContaining([ENCRE, PIERRE, ORANGE]),
      )
    },
    DELAI,
  )

  it(
    'il habille la couverture d’un A4, et reste au-dessus du sommaire',
    async () => {
      const pdf = await pdfDe(page('premiere-page', 'k-page--pierre'), { format: 'a4' })
      const couverture = lirePage(pdf)
      expect(couverture.couleurs(0, 100, 790, 500)).toEqual(
        expect.arrayContaining([ENCRE, PIERRE, ORANGE]),
      )
      expect(couverture.couleurs(0, 730, 790, 380)).toEqual([PIERRE])
    },
    DELAI,
  )

  for (const [cas, corps, format] of [
    ['une diapositive de contenu', page('diapositive-pleine-largeur'), 'presentation'],
    [
      'une diapositive sans Modèle',
      '<section class="k-page"><div data-k-motif></div></section>',
      'presentation',
    ],
    ['une page intérieure d’un A4', '<p>Un texte.</p><div data-k-motif></div>', 'a4'],
    ['la dernière page d’un A4', page('derniere-page'), 'a4'],
    [
      'un Aplat, plutôt que la page',
      '<section class="k-page" data-k-modele="diapositive-intercalaire"><div class="k-aplat"><div data-k-motif></div></div></section>',
      'presentation',
    ],
  ] as const)
    it(
      `il refuse le rendu sur ${cas}`,
      async () => {
        const rendu = await rendreDEssai(corps, { format })
        expect(rendu.ok).toBe(false)
        expect(rendu.erreur).toMatch(/^data-k-motif hors de sa place .*motif-hors-place/)
      },
      DELAI,
    )

  it(
    'le PDF balisé se lit sans les formes décoratives : le X, la bande, les Disques vides et leur numéro',
    async () => {
      const pdf = await pdfDe(
        `<section class="k-page k-page--encre" data-k-modele="diapositive-intercalaire"><div data-k-motif></div><p class="k-disque k-disque--numero" aria-hidden="true">2</p><div class="k-cartouche"><p class="k-surtitre">Partie 2</p><h2>Les bases</h2></div></section>
<section class="k-page"><header class="k-bandeau"><p class="k-surtitre">Repère</p><h2>Le titre</h2></header><p>Le contenu.</p></section>`,
      )
      expect(texteLu(pdf)).toEqual(['Partie 2', 'Les bases', 'Repère', 'Le titre', 'Le contenu.'])
      const balises = execFileSync('pdfinfo', ['-struct', pdf], { encoding: 'utf8' })
      expect(balises).not.toMatch(/Figure/)
    },
    DELAI,
  )
})

describe('un texte trop long pour son bloc est refusé, avec son passage (récit 29)', () => {
  const long = (n: number) => Array.from({ length: n }, () => 'Une phrase de plus.').join(' ')
  const feuilles = (premiere: string) =>
    `<section class="k-page k-page--pierre"><header class="k-bandeau"><h2>Trois idées</h2></header>
<ol class="k-feuilles">${[premiere, 'Court.', 'Court.'].map((t, i) => `<li class="k-feuilles__feuille"><h3>Idée ${i + 1}</h3><p id="p${i + 1}">${t}</p><p class="k-feuilles__pied">Sa conclusion.</p></li>`).join('')}</ol></section>`

  for (const [cas, corps, chemin, extrait] of [
    [
      'une feuille',
      feuilles(long(15)),
      /li:nth-of-type\(1\) > p:nth-of-type\(2\)/,
      /Sa conclusion/,
    ],
    [
      'un bandeau',
      `<section class="k-page"><header class="k-bandeau"><h2>Anticiper collectivement les transformations organisationnelles durables</h2></header><p>Le contenu.</p></section>`,
      /header > h2/,
      /Anticiper/,
    ],
    [
      'un panneau',
      `<section class="k-page k-panneau"><div class="k-panneau__cadre"><h2>Le titre</h2><p>${long(34)}</p></div><div class="k-panneau__contenu"><p>Court.</p></div></section>`,
      /div:nth-of-type\(1\) > p/,
      /Une phrase de plus/,
    ],
    [
      'une colonne',
      `<section class="k-page k-colonnes"><div class="k-colonnes__avant"><h2>Avant</h2><p>${long(37)}</p></div><div class="k-colonnes__apres"><h2>Après</h2></div></section>`,
      /div:nth-of-type\(1\) > /,
      /./,
    ],
    [
      'un bloc que sa hauteur fixe coupe',
      `<section class="k-page"><h2>Titre</h2><div style="height: 60px; overflow: hidden"><p>${long(40)}</p></div></section>`,
      /div > p/,
      /Une phrase de plus/,
    ],
  ] as const)
    it(
      cas,
      async () => {
        const rendu = await rendreDEssai(corps, { densite: 'lecture' })
        expect(rendu.ok).toBe(false)
        const [faute] = fautes(rendu)
        expect(faute).toMatchObject({
          regle: 'page-fixe-debordee',
          message: expect.stringMatching(/texte coupé/),
          passage: {
            chemin: expect.stringMatching(chemin),
            extrait: expect.stringMatching(extrait),
          },
        })
      },
      DELAI,
    )

  it(
    'un texte visible coupé est refusé, même masqué au lecteur d’écran ; une forme sans texte passe',
    async () => {
      const bloc = (contenu: string) =>
        `<section class="k-page"><h2>Titre</h2><div aria-hidden="true" style="width: 300px; height: 40px; overflow: hidden; background: currentColor">${contenu}</div></section>`
      const rendu = await rendreDEssai(bloc(`<p>${long(10)}</p>`))
      expect(rendu.ok).toBe(false)
      expect(fautes(rendu)[0]).toMatchObject({
        regle: 'page-fixe-debordee',
        passage: { extrait: expect.stringMatching(/Une phrase de plus/) },
      })
      await pdfDe(bloc('<div style="width: 400px; height: 200px"></div>'))
    },
    DELAI,
  )

  it(
    'une feuille bien remplie et un titre de deux lignes passent, en lecture comme en projection',
    async () => {
      for (const densite of ['', 'lecture'])
        await pdfDe(
          feuilles(long(5)).replace(
            'Trois idées',
            'Trois causes fragilisent un projet qui grossit',
          ),
          { densite },
        )
    },
    DELAI,
  )
})

describe('l’ouverture et son Disque (récits 1 et 2)', () => {
  const ouverture = (disque: string) =>
    `<section class="k-page k-page--pierre" data-k-modele="diapositive-d-ouverture"><div data-k-motif></div>${disque}<header class="k-couverture"><p class="k-surtitre">Une séance</p><h1 class="k-couverture__titre">Un titre court</h1></header>${PIED('logo-encre')}</section>`

  it(
    'une photo remplit le Disque, que le bord droit coupe, et garde ses couleurs',
    async () => {
      const pdf = await pdfDe(
        ouverture(
          `<figure class="k-disque"><img src="${image('#3a7bd5')}" alt="Une formatrice de Katalyx"></figure>`,
        ),
      )
      const page = lirePage(pdf)
      // Le Disque de 590 px, de centre (1030, 360) ; le bloc du titre s'arrête à 730.
      for (const [x, y] of [
        [1030, 360],
        [800, 360],
        [1270, 360],
        [1030, 75],
      ] as const)
        expect(page.couleur(x, y)).toBe('#3a7bd5')
      expect(page.couleur(745, 75)).not.toBe('#3a7bd5')
      expect(page.couleur(20, 360)).toBe(PAPIER)
    },
    DELAI,
  )

  it(
    'un chiffre et son libellé, ou une illustration, s’y posent sur le papier',
    async () => {
      const pdf = await pdfDe(
        [
          '<div class="k-disque"><p class="k-disque__chiffre">3 h</p><p class="k-disque__libelle">pour les bases</p></div>',
          '<div class="k-disque"><div data-k-illustration="autonomie"></div></div>',
        ]
          .map(ouverture)
          .join('\n'),
      )
      for (const n of [1, 2]) {
        const page = lirePage(pdf, n)
        expect(page.couleur(800, 360)).toBe(PAPIER)
        expect(page.couleurs(900, 200, 260, 300)).toEqual(expect.arrayContaining([ENCRE, PAPIER]))
      }
      expect(texteLu(pdf)).toEqual(expect.arrayContaining(['3 h', 'pour les bases']))
    },
    DELAI,
  )

  it(
    'sur un Panneau d’encre, une masse d’encre ne mord pas le bord du Disque',
    async () => {
      const pdf = await pdfDe(
        '<section class="k-page"><h1>Début</h1></section><section class="k-page k-panneau k-panneau--illustre k-panneau--droite" data-k-modele="diapositive-illustree"><div class="k-panneau__contenu"><h2>Titre</h2></div><div class="k-panneau__cadre"><div class="k-disque"><div data-k-illustration="industrie-et-code"></div></div></div></section>',
      )
      const page = lirePage(pdf, 2)
      // Le Disque de 440 px, de centre (1030, 360) : juste sous son bord, tout autour.
      const bord = Array.from({ length: 72 }, (_, i) => {
        const angle = (i * Math.PI) / 36
        return page.couleur(
          Math.round(1030 + 214 * Math.cos(angle)),
          Math.round(360 + 214 * Math.sin(angle)),
        )
      })
      expect([...new Set(bord)]).toEqual([PIERRE])
    },
    DELAI,
  )

  it(
    'une illustration hors d’un Disque qui sort de la page refuse le rendu',
    async () => {
      const rendu = await rendreDEssai(
        '<section class="k-page"><h1>Titre</h1><div style="width: 400px; margin-left: 1000px"><div data-k-illustration="branches"></div></div></section>',
      )
      expect(rendu.ok).toBe(false)
      expect(fautes(rendu)[0]).toMatchObject({ regle: 'page-fixe-debordee' })
    },
    DELAI,
  )

  it(
    'un libellé que le bord de la page coupe refuse le rendu',
    async () => {
      const rendu = await rendreDEssai(
        ouverture(
          '<div class="k-disque"><p class="k-disque__chiffre">12 345 678</p><p class="k-disque__libelle">visites</p></div>',
        ),
      )
      expect(rendu.ok).toBe(false)
      expect(fautes(rendu)[0]).toMatchObject({
        regle: 'page-fixe-debordee',
        passage: { extrait: expect.stringMatching(/12 345 678/) },
      })
    },
    DELAI,
  )
})

describe('le numéro et le logo se posent sur un fond uni (récit 15)', () => {
  const bandeau =
    '<header class="k-bandeau"><p class="k-surtitre">Repère</p><h2>Un titre</h2></header>'
  const feuille =
    '<li class="k-feuilles__feuille"><h3>Idée</h3><p>Texte.</p><p class="k-feuilles__pied">Conclusion.</p></li>'
  const cadre = '<div class="k-panneau__cadre"><h2>Titre</h2></div>'
  const contenu = '<div class="k-panneau__contenu"><p>Texte.</p></div>'
  const numero = '<p class="k-disque k-disque--numero" aria-hidden="true">1</p>'
  const colonnes =
    '<div class="k-colonnes__avant"><h2>Avant</h2></div><div class="k-colonnes__apres"><h2>Après</h2></div>'
  const phrase =
    '<div class="k-disque k-disque--phrase"><div class="k-phrase k-phrase--affiche"><h2 class="k-phrase__texte">Une phrase.</h2></div></div>'
  const illustre =
    '<div class="k-panneau__cadre"><div class="k-disque"><div data-k-illustration="tests"></div></div></div>'

  // La page, son contenu, et le fond attendu sous le pied.
  const CAS: [string, string, string, string][] = [
    ['diapositive-d-ouverture', 'k-page--pierre', '<div data-k-motif></div>', PIERRE],
    ['diapositive-intercalaire', 'k-page--encre', `<div data-k-motif></div>${numero}`, ENCRE],
    ['diapositive-intercalaire', 'k-page--pierre', `<div data-k-motif></div>${numero}`, PIERRE],
    ['diapositive-en-une-phrase', 'k-page--encre', `<div data-k-motif></div>${phrase}`, ORANGE],
    ['derniere-page', 'k-page--pierre', '<div data-k-motif></div>', PIERRE],
    ['diapositive-pleine-largeur', '', bandeau, PAPIER],
    [
      'diapositive-pleine-largeur',
      'k-page--pierre',
      `${bandeau}<div class="k-bandeau k-bandeau--conclusion"><p>Fin.</p></div>`,
      PIERRE,
    ],
    [
      'diapositive-en-feuilles',
      'k-page--pierre',
      `${bandeau}<ol class="k-feuilles">${feuille.repeat(3)}</ol>`,
      PIERRE,
    ],
    ['diapositive-en-deux-colonnes', 'k-colonnes', colonnes, ENCRE],
    ['diapositive-en-aplat', 'k-panneau', cadre + contenu, PAPIER],
    [
      'diapositive-illustree',
      'k-panneau k-panneau--illustre k-panneau--droite',
      contenu + illustre,
      ENCRE,
    ],
  ]

  it(
    'sur chaque Modèle de séance, au centième numéro',
    async () => {
      // Le pied garde sa place, sans son encre : ce qui reste est le fond.
      const tete =
        '<style>.k-pied--diapo { visibility: hidden; } body > .k-page ~ .k-page .k-pied--diapo::before { content: "100 / 100" !important; }</style>'
      const pdf = await pdfDe(
        `<section class="k-page"><h1>Début</h1></section>${CAS.map(([modele, classe, corps]) => `<section class="k-page ${classe}" data-k-modele="${modele}">${corps}${PIED()}</section>`).join('')}`,
        { tete },
      )
      CAS.forEach(([modele, classe, , fond], i) => {
        const page = lirePage(pdf, i + 2)
        const aGauche = /ouverture|intercalaire|phrase|derniere/.test(modele)
        // Le pied, 270 px sur 34 au plus, et sa marge de 10 px.
        const x = aGauche ? 58 : 1280 - 68 - 270
        const sousLePied = page.couleurs(x, 650, 280, 48)
        // Seule l'ombre d'une feuille s'y fond, sans aucune forme : le Pierre à peine assombri.
        if (modele === 'diapositive-en-feuilles')
          expect(Math.max(...sousLePied.map((c) => ecart(c, fond)))).toBeLessThan(40)
        else expect([modele, classe, sousLePied]).toEqual([modele, classe, [fond]])
      })
    },
    DELAI,
  )
})
