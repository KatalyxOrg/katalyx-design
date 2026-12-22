// Seam 4 de la spec #23, côté Composants (#28) : un document assemblé avec les classes `k-` reçoit
// de `katalyx-doc` la feuille des Composants, leur JavaScript d'interactivité et les logos, sans
// réseau. On juge le HTML livré tel qu'un lecteur l'ouvre : à l'écran, puis à l'impression, où
// l'interactivité se dégrade (récit 46, ADR 0016).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Browser, chromium, type Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { lireLesIllustrations, poserLesMarqueurs } from './composants.ts'
import { rendre } from './rendre.ts'

const DELAI = 60_000

/** Les marqueurs posés, pour ce qui se juge sans rendre un document. */
const poser = (html: string) =>
  poserLesMarqueurs(html, { logos: new Map(), illustrations: new Map() })

function documentDEssai(corps: string, { format = '', densite = '', tete = '' } = {}) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-composants-'))
  const chemin = join(dossier, 'doc.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr"${format ? ` data-k-format="${format}"` : ''}${densite ? ` data-k-densite="${densite}"` : ''}>
<head>
<meta charset="utf-8">
<title>Essai des Composants</title>
${tete}
</head>
<body>
${corps}
</body>
</html>
`,
  )
  return { chemin, sortie: join(dossier, 'livrable') }
}

let navigateur: Browser
beforeAll(async () => {
  navigateur = await chromium.launch()
})
afterAll(async () => {
  await navigateur?.close()
})

/** Rend le document, puis ouvre le HTML livré dans le média voulu, sans aucun accès au réseau. */
async function ouvrir(corps: string, media: 'screen' | 'print', options = {}): Promise<Page> {
  const { chemin, sortie } = documentDEssai(corps, options)
  const rendu = await rendre(chemin, { sortie })
  expect(rendu.erreur).toBeUndefined()
  expect(rendu.verifications.filter((v) => v.etat === 'echec').flatMap((v) => v.fautes)).toEqual([])
  const page = await navigateur.newPage()
  await page.route(/^(?!file:)/, (route) => route.abort())
  await page.emulateMedia({ media })
  await page.goto(pathToFileURL(rendu.html ?? '').href)
  return page
}

const style = (page: Page, selecteur: string, propriete: string) =>
  page.$eval(selecteur, (e, p) => getComputedStyle(e).getPropertyValue(p), propriete)

/** Le gris (0 à 255) au bord droit de la première page du PDF, à mi-hauteur : une page rastérisée en PGM. */
function grisAuBordDroit(pdf: string): number {
  const pgm = execFileSync('pdftoppm', ['-r', '20', '-gray', '-f', '1', '-l', '1', pdf])
  const [, l, h] = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(pgm.toString('latin1')) ?? []
  const largeur = Number(l)
  const entete = pgm.length - largeur * Number(h)
  return pgm[entete + Math.floor(Number(h) / 2) * largeur + largeur - 2] ?? 255
}

/**
 * Les chiffres seuls en tête de ligne dans le PDF, triés : les numéros que la feuille écrit. Il
 * prouve leur présence, pas leur ordre : voir `texteLuDansLePdf`.
 */
const numerosPresentsDansLePdf = (pdf: string) =>
  [...execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' }).matchAll(/^\d(?=\s|$)/gm)]
    .map((m) => Number(m[0]))
    .sort()

/** Le texte du PDF dans l'ordre de ses balises : celui dans lequel un lecteur d'écran le lit. */
const texteLuDansLePdf = (pdf: string) =>
  [
    ...execFileSync('pdfinfo', ['-struct-text', pdf], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).matchAll(/^\s*"(.*)"$/gm),
  ].map((m) => (m[1] ?? '').trim())

describe('katalyx-doc : la feuille et le JavaScript des Composants', () => {
  it(
    'le HTML livré porte la feuille des Composants : le numéro de Section est un carré noir',
    async () => {
      const page = await ouvrir(
        `<section class="k-section" id="contexte">
  <h2 class="k-section__titre"><span class="k-section__numero">01</span> Le contexte</h2>
  <p>Un paragraphe.</p>
</section>`,
        'print',
      )
      expect(await style(page, '.k-section__numero', 'background-color')).toBe('rgb(22, 17, 16)')
      expect(await style(page, '.k-section__numero', 'color')).toBe('rgb(253, 252, 252)')
      expect(await page.$('script[data-katalyx]')).not.toBeNull()
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : l’interactivité se dégrade à l’impression (récit 46)', () => {
  const BLOC = `<div class="k-code">
  <div class="k-code__entete"><p class="k-code__titre">La commande</p></div>
  <pre class="k-code__contenu"><code>pnpm katalyx-doc memo.html</code></pre>
</div>`

  it(
    'Bloc à copier : un bouton « Copier » à l’écran, retiré à l’impression',
    async () => {
      const ecran = await ouvrir(BLOC, 'screen')
      const bouton = ecran.getByRole('button', { name: 'Copier : La commande' })
      await expect(bouton.isVisible()).resolves.toBe(true)
      await ecran.close()
      const papier = await ouvrir(BLOC, 'print')
      await expect(papier.getByRole('button').isVisible()).resolves.toBe(false)
      await papier.close()
    },
    DELAI,
  )

  it(
    'Encadré repliable : fermé à l’écran, déplié à l’impression',
    async () => {
      const corps = `<details class="k-encadre k-encadre--repliable">
  <summary class="k-encadre__titre">Ce que la chaîne ne vérifie pas</summary>
  <p id="cache">Le sens du texte reste l’affaire de la relecture.</p>
</details>`
      const ecran = await ouvrir(corps, 'screen')
      await expect(ecran.locator('#cache').isVisible()).resolves.toBe(false)
      await ecran.close()
      const papier = await ouvrir(corps, 'print')
      await expect(papier.locator('#cache').isVisible()).resolves.toBe(true)
      await papier.close()
    },
    DELAI,
  )

  it(
    'Frise en direct : l’étape de l’heure du poste en aplat à l’écran, plus rien à l’impression',
    async () => {
      const maintenant = new Date()
      const heure = (decalage: number) => {
        const d = new Date(maintenant.getTime() + decalage * 60_000)
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      }
      // Trois étapes de 20 minutes ; la deuxième encadre l'heure du poste.
      const corps = `<ol class="k-frise k-frise--direct" data-total="60">
  <li class="k-frise__etape" data-heure="${heure(-30)}" data-debut="0" data-duree="20"><span class="k-frise__quand">Avant</span><span class="k-frise__contenu">Première</span></li>
  <li class="k-frise__etape" id="en-cours" data-heure="${heure(-10)}" data-debut="20" data-duree="20"><span class="k-frise__quand">Pendant</span><span class="k-frise__contenu">Deuxième</span></li>
  <li class="k-frise__etape" data-heure="${heure(10)}" data-debut="40" data-duree="20"><span class="k-frise__quand">Après</span><span class="k-frise__contenu">Troisième</span></li>
</ol>`
      // Autour de minuit, les heures ne se suivent plus : le test n'a alors rien à dire.
      if (heure(-30) > heure(10)) return
      const ecran = await ouvrir(corps, 'screen')
      await expect(ecran.locator('#en-cours').getAttribute('aria-current')).resolves.toBe('step')
      expect(await style(ecran, '#en-cours', 'background-color')).toBe('rgb(22, 17, 16)')
      await ecran.close()
      const papier = await ouvrir(corps, 'print')
      expect(await style(papier, '#en-cours', 'background-color')).toBe('rgba(0, 0, 0, 0)')
      await papier.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : ce que les Composants montrent plutôt que dire (récit 52)', () => {
  it(
    'Barre des statuts : calculée à partir du Tableau qu’elle résume',
    async () => {
      const ligne = (etat: string, libelle: string) =>
        `<tr><td>Un fait</td><td><span class="k-statut k-statut--${etat}">${libelle}</span></td></tr>`
      const corps = `<div class="k-barre-statuts" data-k-tableau="faits"></div>
<table class="k-tableau" id="faits"><thead><tr><th>Sujet</th><th>Statut</th></tr></thead><tbody>
${ligne('succes', 'Connu')}${ligne('succes', 'Connu')}${ligne('succes', 'Connu')}${ligne('attention', 'Hypothèse')}
</tbody></table>`
      const page = await ouvrir(corps, 'print')
      const legende = await page.locator('.k-barre-statuts__legende li').allTextContents()
      expect(legende).toEqual(['Connu 3', 'Hypothèse 1'])
      // Le nombre de chaque segment, dans l'ordre de la légende : il se lit en noir et blanc (#41).
      const nombres = await page.locator('.k-barre-statuts__segment').allTextContents()
      expect(nombres).toEqual(['3', '1'])
      const largeurs = await page
        .locator('.k-barre-statuts__segment')
        .evaluateAll((s) => s.map((e) => e.getBoundingClientRect().width))
      expect(largeurs).toHaveLength(2)
      expect((largeurs[0] ?? 0) / (largeurs[1] ?? 1)).toBeCloseTo(3, 1)
      await page.close()
    },
    DELAI,
  )

  it(
    'Frise : chaque barre est proportionnelle à la durée de son étape, et commence à son début',
    async () => {
      const corps = `<ol class="k-frise" data-total="120">
  <li class="k-frise__etape" id="a" data-debut="0" data-duree="30"><span class="k-frise__quand">9\u00a0h\u00a000</span><span class="k-frise__contenu">Une demi-heure</span></li>
  <li class="k-frise__etape" id="b" data-debut="30" data-duree="90"><span class="k-frise__quand">9\u00a0h\u00a030</span><span class="k-frise__contenu">Une heure et demie</span></li>
</ol>`
      const page = await ouvrir(corps, 'print')
      const barre = (id: string) =>
        page.$eval(`#${id}`, (e) => {
          const s = getComputedStyle(e, '::after')
          return { largeur: Number.parseFloat(s.width), debut: Number.parseFloat(s.marginLeft) }
        })
      const a = await barre('a')
      const b = await barre('b')
      expect(a.debut).toBe(0)
      expect(b.largeur / a.largeur).toBeCloseTo(3, 1)
      expect(b.debut).toBeCloseTo(a.largeur, 0)
      await page.close()
    },
    DELAI,
  )
})

/** Le numéro de la page du PDF où se lit chaque texte. */
async function pagesDe(corps: string, textes: RegExp[]): Promise<number[]> {
  const { chemin, sortie } = documentDEssai(corps)
  const rendu = await rendre(chemin, { sortie })
  expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
  const pages = execFileSync('pdftotext', [rendu.pdf ?? '', '-'], { encoding: 'utf8' }).split('\f')
  return textes.map((t) => pages.findIndex((p) => t.test(p)) + 1)
}
const espace = (mm: number) => `<div style="height: ${mm}mm"></div>`

describe('katalyx-doc : les coupures de page (#41)', () => {
  it(
    'un Encadré long se coupe entre deux pages au lieu de laisser un blanc ; un court reste entier',
    async () => {
      const encadre = (n: number) =>
        `<aside class="k-encadre"><p class="k-encadre__titre">Le titre</p>${Array.from({ length: n }, (_, i) => `<p>Paragraphe ${i + 1}.</p>`).join('')}</aside>`
      expect(await pagesDe(espace(170) + encadre(20), [/Le titre/, /Paragraphe 20\./])).toEqual([
        1, 2,
      ])
      // Le titre et son seul paragraphe : jamais séparés, où que tombe la fin de la page.
      for (const mm of [220, 228, 236, 244]) {
        const [titre, texte] = await pagesDe(espace(mm) + encadre(1), [
          /Le titre/,
          /Paragraphe 1\./,
        ])
        expect(titre).toBe(texte)
      }
    },
    DELAI,
  )

  it(
    'la Barre des statuts reste sur la page du début de son Tableau',
    async () => {
      const lignes = Array.from(
        { length: 12 },
        (_, i) =>
          `<tr><td>Fait ${i + 1}.</td><td><span class="k-statut k-statut--succes">Connu</span></td></tr>`,
      ).join('')
      for (const mm of [215, 225, 232, 238]) {
        const [barre, tableau] = await pagesDe(
          `${espace(mm)}<div class="k-barre-statuts" data-k-tableau="faits"></div><table class="k-tableau" id="faits"><thead><tr><th scope="col">Sujet</th><th scope="col">Statut</th></tr></thead><tbody>${lignes}</tbody></table>`,
          [/Connu/, /Fait 1\./],
        )
        expect(barre).toBe(tableau)
      }
    },
    DELAI,
  )
})

describe('katalyx-doc : les Composants élargis pour un mémo (#38, #40)', () => {
  it(
    'les chiffres ne sont tabulaires que dans les cellules de nombres',
    async () => {
      const page = await ouvrir(
        '<table class="k-tableau"><tbody><tr><td id="texte">0,5\u00a0jour</td><td class="k-tableau__nombre" id="nombre">12,50</td></tr></tbody></table>',
        'print',
      )
      expect(await style(page, '#texte', 'font-variant-numeric')).toBe('normal')
      expect(await style(page, '#nombre', 'font-variant-numeric')).toBe('tabular-nums')
      expect(await style(page, '#nombre', 'white-space')).toBe('nowrap')
      await page.close()
    },
    DELAI,
  )

  it(
    'un Surtitre dans la Couverture se pose juste au-dessus du titre, en bas de l’aplat',
    async () => {
      const page = await ouvrir(
        '<header class="k-couverture"><p class="k-surtitre">Mémo d’analyse</p><h1 class="k-couverture__titre">Le titre</h1></header>',
        'screen',
      )
      const boite = async (s: string) =>
        (await page.locator(s).boundingBox()) ?? { y: 0, height: 0 }
      const surtitre = await boite('.k-surtitre')
      const titre = await boite('.k-couverture__titre')
      const couverture = await boite('.k-couverture')
      expect(titre.y - (surtitre.y + surtitre.height)).toBeLessThan(16)
      expect(surtitre.y - couverture.y).toBeGreaterThan(couverture.height / 2)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : le numéro des diapositives (#88)', () => {
  it(
    'une diapositive masquée n’est ni numérotée ni comptée dans N',
    async () => {
      const diapo = (titre: string, style = '') =>
        `<section class="k-page"${style}><h2>${titre}</h2><footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer></section>`
      const { chemin, sortie } = documentDEssai(
        [diapo('Ouverture'), diapo('Masquée', ' style="display: none"'), diapo('Fin')].join('\n'),
        { format: 'presentation' },
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
      const pages = execFileSync('pdftotext', [rendu.pdf ?? '', '-'], { encoding: 'utf8' })
      expect(pages.replace(/ /g, '')).toContain('2/2')
      expect(pages.replace(/ /g, '')).not.toContain('/3')
    },
    DELAI,
  )

  it(
    'chaque diapositive porte « n / N » dans son pied, sauf la première, à l’écran et dans le PDF',
    async () => {
      const diapo = (titre: string) =>
        `<section class="k-page"><h2>${titre}</h2><footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer></section>`
      const { chemin, sortie } = documentDEssai(
        ['Ouverture', 'Deuxième', 'Troisième'].map(diapo).join('\n'),
        { format: 'presentation' },
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
      const pages = execFileSync('pdftotext', [rendu.pdf ?? '', '-'], { encoding: 'utf8' })
        .split('\f')
        .slice(0, 3)
      // pdftotext resserre les espaces autour de la barre oblique.
      expect(pages.map((p) => /\d+ ?\/ ?\d+/.exec(p)?.[0].replace(/ /g, '') ?? null)).toEqual([
        null,
        '2/3',
        '3/3',
      ])

      const page = await navigateur.newPage()
      await page.route(/^(?!file:)/, (route) => route.abort())
      await page.goto(pathToFileURL(rendu.html ?? '').href)
      const numeros = await page.$$eval('.k-pied--diapo', (pieds) =>
        pieds.map((p) => getComputedStyle(p, '::before').content),
      )
      expect(numeros[0]).toBe('none')
      expect(numeros.slice(1).every((n) => n.includes('" / 3"'))).toBe(true)
      expect(await style(page, 'section:nth-of-type(2) .k-pied--diapo', 'color')).toBe(
        await page.$eval(
          'section:nth-of-type(2) .k-pied--diapo',
          (p) => getComputedStyle(p, '::before').color,
        ),
      )
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : le Schéma (#90)', () => {
  it(
    'deux flux : la colonne qui remonte se lit de bas en haut, chaque étape face à son niveau',
    async () => {
      const etape = (id: string) =>
        `<li class="k-schema__etape" id="${id}"><strong class="k-schema__titre">Étape ${id}</strong></li>`
      const page = await ouvrir(
        `<figure class="k-schema k-schema--flux">
  <div class="k-schema__flux k-schema__flux--descend"><p class="k-schema__sens">Descend</p><ol class="k-schema__etapes">${['d1', 'd2', 'd3'].map(etape).join('')}</ol></div>
  <ol class="k-schema__niveaux"><li class="k-schema__niveau" id="n1">Haut</li><li class="k-schema__niveau" id="n2">Milieu</li><li class="k-schema__niveau" id="n3">Bas</li></ol>
  <div class="k-schema__flux k-schema__flux--remonte"><p class="k-schema__sens">Remonte</p><ol class="k-schema__etapes" start="4">${['r4', 'r5', 'r6'].map(etape).join('')}</ol></div>
</figure>`,
        'print',
      )
      const haut = async (id: string) => (await page.locator(`#${id}`).boundingBox())?.y ?? 0
      // La première étape qui remonte est en bas, face au dernier niveau ; la dernière en haut.
      expect(await haut('r4')).toBeCloseTo(await haut('n3'), 0)
      expect(await haut('r6')).toBeCloseTo(await haut('n1'), 0)
      expect(await haut('d1')).toBeCloseTo(await haut('n1'), 0)
      const numero = (id: string) =>
        page.$eval(`#${id}`, (e) => getComputedStyle(e, '::before').content)
      expect(await numero('r4')).toBe('counter(list-item)')
      await page.close()
    },
    DELAI,
  )

  it(
    'deux flux : sur un écran étroit, tout s’empile sur une colonne, dans l’ordre du document',
    async () => {
      const page = await ouvrir(
        `<figure class="k-schema k-schema--flux">
  <div class="k-schema__flux k-schema__flux--descend"><p class="k-schema__sens" id="s1">Descend</p><ol class="k-schema__etapes" id="e1"><li class="k-schema__etape">Un</li></ol></div>
  <ol class="k-schema__niveaux" id="n"><li class="k-schema__niveau">Haut</li></ol>
  <div class="k-schema__flux k-schema__flux--remonte"><p class="k-schema__sens" id="s2">Remonte</p><ol class="k-schema__etapes" id="e2"><li class="k-schema__etape">Deux</li></ol></div>
</figure>`,
        'screen',
      )
      await page.setViewportSize({ width: 360, height: 800 })
      const boites = await Promise.all(
        ['s1', 'e1', 'n', 's2', 'e2'].map(
          async (id) => (await page.locator(`#${id}`).boundingBox()) ?? { x: 0, y: 0 },
        ),
      )
      expect(new Set(boites.map((b) => Math.round(b.x))).size).toBe(1)
      for (let i = 1; i < boites.length; i++)
        expect(boites[i]?.y ?? 0).toBeGreaterThan(boites[i - 1]?.y ?? 0)
      await page.close()
    },
    DELAI,
  )

  it(
    'axe : un libellé sur trois lignes agrandit l’axe, et la légende passe dessous, sur toute la largeur',
    async () => {
      const page = await ouvrir(
        `<figure class="k-schema k-schema--axe">
  <p class="k-schema__pole">Vos équipes font</p><p class="k-schema__pole">Nous faisons</p>
  <ol class="k-schema__reperes">
    <li class="k-schema__repere" id="long" style="--k-position: 50%">Un libellé assez long pour tenir sur trois lignes au moins, sans plus de place</li>
  </ol>
  <figcaption class="k-schema__legende" id="legende">La légende.</figcaption>
</figure>`,
        'print',
      )
      const boite = async (s: string) =>
        (await page.locator(s).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }
      const long = await boite('#long')
      const legende = await boite('#legende')
      const schema = await boite('.k-schema')
      expect(legende.y).toBeGreaterThanOrEqual(long.y + long.height)
      expect(legende.x).toBeCloseTo(schema.x, 0)
      expect(legende.width).toBeCloseTo(schema.width, 0)
      await page.close()
    },
    DELAI,
  )

  it(
    'axe : un repère à 100 % ne réduit pas la page du PDF (bande blanche à droite)',
    async () => {
      const { chemin, sortie } = documentDEssai(
        `<section class="k-page diapo"><figure class="k-schema k-schema--axe">
  <p class="k-schema__pole">Vos équipes font</p><p class="k-schema__pole">Nous faisons</p>
  <ol class="k-schema__reperes">
    <li class="k-schema__repere" style="--k-position: 0%">Former<br>Do it yourself</li>
    <li class="k-schema__repere" style="--k-position: 100%">Faire pour vous<br>Done for you</li>
  </ol>
</figure></section>`,
        {
          format: 'presentation',
          tete: '<style>.diapo { padding: 0 var(--k-marge-page); background: var(--k-aplat); color: var(--k-sur-aplat); }</style>',
        },
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.erreur).toBeUndefined()
      // L'aplat plein cadre doit toucher le bord droit.
      expect(grisAuBordDroit(rendu.pdf ?? '')).toBeLessThan(80)
    },
    DELAI,
  )

  it(
    'axe : un repère se pose à sa position, son libellé reste dans l’axe',
    async () => {
      const page = await ouvrir(
        `<figure class="k-schema k-schema--axe">
  <p class="k-schema__pole">Vos équipes font</p><p class="k-schema__pole">Nous faisons</p>
  <ol class="k-schema__reperes">
    <li class="k-schema__repere" id="debut" style="--k-position: 0%">Former</li>
    <li class="k-schema__repere k-schema__repere--accent" id="milieu" style="--k-position: 50%">Faire avec vous</li>
    <li class="k-schema__repere" id="fin" style="--k-position: 100%">Faire pour vous</li>
  </ol>
</figure>`,
        'print',
      )
      const boite = async (s: string) =>
        (await page.locator(s).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }
      const axe = await boite('.k-schema__reperes')
      const debut = await boite('#debut')
      const milieu = await boite('#milieu')
      const fin = await boite('#fin')
      expect(debut.x).toBeCloseTo(axe.x, 0)
      expect(milieu.x + milieu.width / 2).toBeCloseTo(axe.x + axe.width / 2, 0)
      expect(fin.x + fin.width).toBeCloseTo(axe.x + axe.width, 0)
      // Un libellé tient sur une ligne : il n'est pas serré contre le bout de l'axe.
      expect(fin.height).toBeLessThan(debut.height * 1.5)
      // Le carré du repère qui compte est orange (une image de fond du repère, voir k-schema.css).
      expect(await page.$eval('#milieu', (e) => getComputedStyle(e).backgroundImage)).toContain(
        'rgb(232, 84, 49)',
      )
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : la pyramide du Schéma en deux flux (#136)', () => {
  const etapes = (debut: number) =>
    [0, 1, 2]
      .map(
        (i) =>
          `<li class="k-schema__etape"><strong class="k-schema__titre">Étape ${debut + i}</strong> Ce que chacun y fait.</li>`,
      )
      .join('')
  const flux = (niveaux: string[]) => `<figure class="k-schema k-schema--flux">
  <div class="k-schema__flux k-schema__flux--descend"><p class="k-schema__sens">Descend</p><ol class="k-schema__etapes">${etapes(1)}</ol></div>
  <ol class="k-schema__niveaux">${niveaux.join('')}</ol>
  <div class="k-schema__flux k-schema__flux--remonte"><p class="k-schema__sens">Remonte</p><ol class="k-schema__etapes" start="4">${etapes(4)}</ol></div>
</figure>`
  const NUS = ['Direction', 'Managers', 'Terrain'].map(
    (n) => `<li class="k-schema__niveau">${n}</li>`,
  )
  const LONGS = [
    ['2', 'Direction générale', 'Dirigeants, comité de direction'],
    ['5', 'Responsables intermédiaires', "Responsables d'équipe et de site"],
    ['10', 'Collaborateurs et partenaires du terrain', "Celles et ceux qui s'en servent"],
  ].map(
    ([n, nom, precision]) =>
      `<li class="k-schema__niveau" data-k-personnes="${n}">${nom} <span class="k-schema__precision">${precision}</span></li>`,
  )
  const TETE = '<style>.diapo { padding: var(--k-espace-8) var(--k-marge-page); }</style>'

  /** De combien chaque ligne de texte ou rangée d'icônes sort du trapèze de la pyramide. */
  const debords = (page: Page) =>
    page.$eval('.k-schema__niveaux', (pyramide) => {
      const cadre = pyramide.getBoundingClientRect()
      return [...pyramide.querySelectorAll('.k-schema__niveau')].flatMap((niveau) => {
        const boite = niveau.getBoundingClientRect()
        // Chaque niveau a sa découpe : son retrait en haut, puis le dernier sommet, celui du bas.
        const decoupe = getComputedStyle(niveau).clipPath
        const haut = (Number(/polygon\(([\d.]+)%/.exec(decoupe)?.[1]) / 100) * cadre.width
        const bas = (Number(/([\d.]+)% 100%\)$/.exec(decoupe)?.[1]) / 100) * cadre.width
        const plage = document.createRange()
        plage.selectNodeContents(niveau)
        return [...plage.getClientRects()].map((r) => {
          const bord = haut + ((bas - haut) * (r.top - boite.top)) / boite.height
          return Math.max(
            cadre.left + bord - r.left,
            r.right - (cadre.right - bord),
            boite.top - r.top,
            r.bottom - boite.bottom,
          )
        })
      })
    })

  for (const [rendu, media, options] of [
    ['écran', 'screen', {}],
    ['A4', 'print', {}],
    ['diapositive', 'print', { format: 'presentation', tete: TETE }],
    ['diapositive en lecture', 'print', { format: 'presentation', densite: 'lecture', tete: TETE }],
  ] as const)
    it(
      `${rendu} : aucun texte ne sort du trapèze, avec un nom seul ou un nom long`,
      async () => {
        for (const niveaux of [NUS, LONGS]) {
          const corps = flux(niveaux)
          const page = await ouvrir(
            'format' in options ? `<section class="k-page diapo">${corps}</section>` : corps,
            media,
            options,
          )
          const mesures = await debords(page)
          expect(mesures.length).toBeGreaterThanOrEqual(3)
          expect(Math.max(...mesures)).toBeLessThanOrEqual(0.5)
          // Une étape fait face à son niveau, même quand les textes n'ont pas la même longueur.
          const hauts = (s: string) =>
            page.$$eval(s, (es) => es.map((e) => Math.round(e.getBoundingClientRect().top)))
          const attendus = await hauts('.k-schema__niveau')
          expect(await hauts('.k-schema__flux--descend .k-schema__etape')).toEqual(attendus)
          expect(await hauts('.k-schema__flux--remonte .k-schema__etape')).toEqual(
            attendus.toReversed(),
          )
          await page.close()
        }
      },
      DELAI,
    )

  it(
    'sur un écran étroit, les niveaux empilés ne sont plus coupés en trapèze',
    async () => {
      const page = await ouvrir(flux(LONGS), 'screen')
      await page.setViewportSize({ width: 360, height: 800 })
      expect(await style(page, '.k-schema__niveau', 'clip-path')).toBe('none')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        360,
      )
      await page.close()
    },
    DELAI,
  )

  const LONGUE =
    'La direction fixe les règles et les priorités avec les responsables opérationnels de chaque établissement.'
  /** Un Schéma en deux flux de `n` niveaux ; les étapes de `longues` (de 1 à 2n) portent un long texte. */
  const fluxDe = (n: number, longues: number[] = []) => {
    const etape = (i: number) =>
      `<li class="k-schema__etape"><strong class="k-schema__titre">Étape ${i}</strong> ${longues.includes(i) ? LONGUE : 'En bref.'}</li>`
    const rangs = Array.from({ length: n }, (_, i) => i + 1)
    return `<figure class="k-schema k-schema--flux">
  <div class="k-schema__flux k-schema__flux--descend"><p class="k-schema__sens">Descend</p><ol class="k-schema__etapes">${rangs.map(etape).join('')}</ol></div>
  <ol class="k-schema__niveaux">${rangs.map((i) => `<li class="k-schema__niveau">Niveau ${i}</li>`).join('')}</ol>
  <div class="k-schema__flux k-schema__flux--remonte"><p class="k-schema__sens">Remonte</p><ol class="k-schema__etapes" start="${n + 1}">${rangs.map((i) => etape(n + i)).join('')}</ol></div>
</figure>`
  }
  const boites = (page: Page, selecteur: string) =>
    page.$$eval(selecteur, (es) =>
      es.map((e) => {
        const r = e.getBoundingClientRect()
        return { haut: Math.round(r.top), hauteur: Math.round(r.height) }
      }),
    )
  const hautsDes = async (page: Page, selecteur: string) =>
    (await boites(page, selecteur)).map((b) => b.haut)

  for (const longue of [1, 2, 3, 4, 5, 6])
    it(
      `une étape longue à la place ${longue} n’agrandit que son niveau : la diapositive tient, et tout se fait face`,
      async () => {
        const page = await ouvrir(
          `<section class="k-page diapo"><p class="k-surtitre">La méthode</p><h2>Comment la formation et les idées circulent dans votre entreprise</h2>${fluxDe(3, [longue])}</section>`,
          'print',
          { format: 'presentation', tete: TETE },
        )
        const niveaux = await boites(page, '.k-schema__niveau')
        const hauts = niveaux.map((b) => b.haut)
        expect(await hautsDes(page, '.k-schema__flux--descend .k-schema__etape')).toEqual(hauts)
        expect(await hautsDes(page, '.k-schema__flux--remonte .k-schema__etape')).toEqual(
          hauts.toReversed(),
        )
        const rang = longue <= 3 ? longue - 1 : 6 - longue
        for (const [i, b] of niveaux.entries())
          if (i !== rang) expect(b.hauteur).toBeLessThan((niveaux[rang]?.hauteur ?? 0) * 0.7)
        expect(Math.max(...(await debords(page)))).toBeLessThanOrEqual(0.5)
        await page.close()
      },
      DELAI,
    )

  it(
    'quand la hauteur le permet, les trois niveaux sont égaux',
    async () => {
      const page = await ouvrir(`<section class="k-page diapo">${fluxDe(3)}</section>`, 'print', {
        format: 'presentation',
        densite: 'lecture',
        tete: TETE,
      })
      const hauteurs = (await boites(page, '.k-schema__niveau')).map((b) => b.hauteur)
      expect(Math.max(...hauteurs) - Math.min(...hauteurs)).toBeLessThanOrEqual(1)
      expect(await page.$eval('.k-schema__niveaux', (e) => e.clientHeight)).toBeGreaterThan(280)
      await page.close()
    },
    DELAI,
  )

  for (const n of [5, 7, 12])
    for (const [rendu, media, largeur] of [
      ['A4', 'print', 1280],
      ['écran', 'screen', 1280],
      ['écran étroit', 'screen', 360],
    ] as const)
      it(
        `${n} niveaux, ${rendu} : la colonne qui remonte se lit de bas en haut, sans exception`,
        async () => {
          const page = await ouvrir(fluxDe(n), media)
          await page.setViewportSize({ width: largeur, height: 800 })
          const croissants = (l: number[]) => [...l].sort((a, b) => a - b)
          const niveaux = await hautsDes(page, '.k-schema__niveau')
          const descend = await hautsDes(page, '.k-schema__flux--descend .k-schema__etape')
          const remonte = await hautsDes(page, '.k-schema__flux--remonte .k-schema__etape')
          expect(new Set(remonte).size).toBe(n)
          expect(descend).toEqual(croissants(descend))
          expect(remonte.toReversed()).toEqual(croissants(remonte))
          if (largeur > 640) {
            expect(descend).toEqual(niveaux)
            expect(remonte.toReversed()).toEqual(niveaux)
          }
          await page.close()
        },
        DELAI,
      )

  it('un niveau reçoit autant d’icônes « user » de Lucide que de personnes, décoratives', () => {
    const source = '<li class="k-schema__niveau" data-k-personnes="3">Direction</li>'
    const { html, refus } = poser(flux([source]))
    expect(refus).toEqual([])
    expect(html).toMatch(
      /<li [^>]*data-k-personnes="3"><svg class="k-schema__personnes"[^>]* aria-hidden="true"/,
    )
    // Le tracé exact de Lucide, tel que lucide-react le publie.
    const lucide = readFileSync(
      join(import.meta.dirname, '../../node_modules/lucide-react/dist/esm/icons/user.mjs'),
      'utf8',
    )
    const [, d = '?'] = /d: "([^"]+)"/.exec(lucide) ?? []
    const [, cx, cy, r] = /cx: "(\d+)", cy: "(\d+)", r: "(\d+)"/.exec(lucide) ?? []
    expect(html.split(`<path d="${d}"/><circle cx="${cx}" cy="${cy}" r="${r}"/>`)).toHaveLength(4)
    // Rendre deux fois donne le même HTML ; sans marqueur, rien ne change.
    expect(poser(html).html).toBe(html)
    expect(poser(flux(NUS)).html).toBe(flux(NUS))
  })

  it(
    'un nombre de personnes absurde, ou posé ailleurs que sur un niveau, refuse le rendu',
    async () => {
      for (const valeur of ['0', '-2', 'cinq', '2.5', '11', ''])
        expect(
          poser(flux([`<li class="k-schema__niveau" data-k-personnes="${valeur}">A</li>`])).refus,
        ).toEqual([expect.stringContaining(`data-k-personnes="${valeur}" refusé`)])
      expect(poser('<p data-k-personnes="3">A</p>').refus).toHaveLength(1)
      const { chemin, sortie } = documentDEssai(
        flux(['<li class="k-schema__niveau" data-k-personnes="400">Terrain</li>']),
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(rendu.erreur).toContain('data-k-personnes="400"')
      expect(rendu.erreur).toContain('de 1 à 10')
    },
    DELAI,
  )

  it(
    'le PDF garde sa page entière : ni débord, ni bande blanche à droite',
    async () => {
      const { chemin, sortie } = documentDEssai(
        `<section class="k-page diapo">${flux(LONGS)}</section>`,
        {
          format: 'presentation',
          densite: 'lecture',
          tete: `${TETE}<style>.diapo { background: var(--k-aplat); color: var(--k-sur-aplat); }</style>`,
        },
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
      expect(rendu.pages).toBe(1)
      expect(numerosPresentsDansLePdf(rendu.pdf ?? '')).toEqual([1, 2, 3, 4, 5, 6])
      expect(grisAuBordDroit(rendu.pdf ?? '')).toBeLessThan(80)
    },
    DELAI,
  )

  it(
    'le PDF se lit dans l’ordre des étapes, alors que la colonne qui remonte s’affiche de bas en haut',
    async () => {
      let n = 0
      const { chemin, sortie } = documentDEssai(
        flux(NUS).replace(/Ce que chacun y fait\./g, () => `Détail ${++n}`),
      )
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.erreur).toBeUndefined()
      const lu = texteLuDansLePdf(rendu.pdf ?? '')
      const suite = ['Détail 1', 'Détail 2', 'Détail 3', 'Direction', 'Managers', 'Terrain']
      suite.push('Détail 4', 'Détail 5', 'Détail 6')
      expect(lu.filter((t) => suite.includes(t))).toEqual(suite)
    },
    DELAI,
  )
})

describe('katalyx-doc : l’escalier des offres (#135)', () => {
  const marche = (nom: string) =>
    `<li class="k-schema__marche"><p class="k-schema__mention">Formule</p><h3 class="k-schema__titre">${nom}</h3><p>Vos équipes construisent leurs outils avec l'IA. Nous les rendons fiables.</p><p class="k-schema__qui"><strong>Qui fait\u00a0: vos équipes.</strong> Sans engagement.</p></li>`
  const escalier = (tete = '') => `<figure class="k-schema k-schema--escalier">${tete}
  <ol class="k-schema__marches">${['Former', 'Faire avec vous', 'Faire pour vous'].map(marche).join('')}</ol>
  <div class="k-schema__axe"><p class="k-schema__pole">Vos équipes font</p><p class="k-schema__pole">Nous faisons</p></div>
</figure>`
  const TITRE =
    '<header class="k-schema__tete"><p class="k-surtitre">Nos formats</p><h2>Trois façons de travailler avec nous, vous choisissez</h2></header>'
  const TETE =
    '<style>.diapo { display: grid; grid-template-rows: auto 1fr; padding: var(--k-espace-8) var(--k-marge-page) calc(var(--k-espace-9) + var(--k-espace-5)); }</style>'
  const boites = (page: Page, selecteur: string) =>
    page.$$eval(selecteur, (es) =>
      es.map((e) => {
        const r = e.getBoundingClientRect()
        return { haut: r.top, bas: r.bottom, gauche: r.left, droite: r.right }
      }),
    )
  const PRESENTATION = { format: 'presentation', tete: TETE }

  for (const [rendu, media, options] of [
    ['écran', 'screen', {}],
    ['A4', 'print', {}],
    ['diapositive', 'print', PRESENTATION],
    ['diapositive en lecture', 'print', { ...PRESENTATION, densite: 'lecture' }],
  ] as const)
    it(
      `${rendu} : trois marches qui montent, sur la même base, en trois tons`,
      async () => {
        const corps = escalier()
        const page = await ouvrir(
          'format' in options
            ? `<section class="k-page diapo"><h2>Nos formats</h2>${corps}</section>`
            : corps,
          media,
          options,
        )
        const [une, deux, trois] = await boites(page, '.k-schema__marche')
        if (!une || !deux || !trois) throw new Error('trois marches attendues')
        expect(une.haut - deux.haut).toBeGreaterThan(20)
        expect(deux.haut - trois.haut).toBeGreaterThan(20)
        expect(deux.bas).toBeCloseTo(une.bas, 0)
        expect(trois.bas).toBeCloseTo(une.bas, 0)
        expect(deux.gauche).toBeCloseTo(une.droite, 0)
        const fonds = await page.$$eval('.k-schema__marche', (es) =>
          es.map((e) => getComputedStyle(e).backgroundColor),
        )
        expect(fonds).toEqual(['rgb(253, 252, 252)', 'rgb(240, 237, 236)', 'rgb(22, 17, 16)'])
        // Le numéro à la taille affiche, celle du rendu.
        const numero = await page.$eval('.k-schema__marche', (e) => {
          const s = getComputedStyle(e, '::before')
          return [s.content, s.fontSize]
        })
        expect(numero).toEqual([
          'counter(list-item)',
          'densite' in options ? '88px' : 'format' in options ? '44px' : '32px',
        ])
        // Les deux pôles sous les marches, chacun à son bout.
        const [gauche, droite] = await boites(page, '.k-schema__pole')
        expect(gauche?.haut).toBeGreaterThan(une.bas)
        expect(gauche?.gauche).toBeCloseTo(une.gauche, 0)
        expect(droite?.droite).toBeCloseTo(trois.droite, 0)
        await page.close()
      },
      DELAI,
    )

  for (const densite of ['', 'lecture'])
    it(
      `${densite || 'projection'} : avec le titre dans le Schéma, la dernière marche monte à côté de lui`,
      async () => {
        const { chemin, sortie } = documentDEssai(
          `<section class="k-page diapo">${escalier(TITRE)}</section>`,
          { ...PRESENTATION, densite },
        )
        const rendu = await rendre(chemin, { sortie })
        expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
        expect(rendu.pages).toBe(1)
        expect(numerosPresentsDansLePdf(rendu.pdf ?? '')).toEqual([1, 2, 3])
        const page = await navigateur.newPage()
        await page.goto(pathToFileURL(rendu.html ?? '').href)
        const [une, deux, trois] = await boites(page, '.k-schema__marche')
        const [titre] = await boites(page, '.k-schema__tete')
        const [h2] = await boites(page, 'h2')
        expect(trois?.haut).toBeCloseTo(titre?.haut ?? 0, 0)
        expect(h2?.droite).toBeLessThanOrEqual(trois?.gauche ?? 0)
        expect(h2?.bas).toBeLessThan(deux?.haut ?? 0)
        expect(deux?.haut).toBeLessThan(une?.haut ?? 0)
        // L'axe finit au-dessus de la place du Pied de page (#138).
        const [pole] = await boites(page, '.k-schema__pole')
        const [diapo] = await boites(page, '.k-page')
        expect((pole?.bas ?? 0) - (diapo?.haut ?? 0)).toBeLessThanOrEqual(640)
        await page.close()
      },
      DELAI,
    )

  it(
    'sur un écran étroit, les marches s’empilent entre les deux pôles',
    async () => {
      const page = await ouvrir(escalier(TITRE), 'screen')
      await page.setViewportSize({ width: 360, height: 800 })
      const marches = await boites(page, '.k-schema__marche')
      const [haut, bas] = await boites(page, '.k-schema__pole')
      const [titre] = await boites(page, '.k-schema__tete')
      const suite = [titre, haut, ...marches, bas]
      for (let i = 1; i < suite.length; i++)
        expect(suite[i]?.haut).toBeGreaterThanOrEqual(suite[i - 1]?.bas ?? 0)
      expect(new Set(marches.map((m) => m.gauche)).size).toBe(1)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : la synthèse en Grille (#135)', () => {
  // L'exemple de la Fiche, tel que le Site de documentation le montre.
  const [, synthese = ''] =
    /<!-- fragment synthese\b[^>]*-->([\s\S]*?)(?=<!-- fragment|$)/.exec(
      readFileSync(join(import.meta.dirname, '../../../../site/fragments/grille.html'), 'utf8'),
    ) ?? []
  const TETE = '<style>.diapo { padding: var(--k-espace-8) var(--k-marge-page); }</style>'

  for (const [rendu, media, options] of [
    ['écran', 'screen', {}],
    ['A4', 'print', {}],
    ['diapositive en lecture', 'print', { format: 'presentation', densite: 'lecture', tete: TETE }],
  ] as const)
    it(
      `${rendu} : trois colonnes sans aplat, dont les lignes s’alignent, en 150 mots`,
      async () => {
        const page = await ouvrir(
          'format' in options
            ? `<section class="k-page diapo"><h2>Quel format pour bien commencer chez vous\u00a0?</h2>${synthese}</section>`
            : synthese,
          media,
          options,
        )
        const cellules = await page.$$eval('.k-grille__cellule', (es) =>
          es.map((e) => ({
            fond: getComputedStyle(e).backgroundColor,
            hauts: [...e.children].map((c) => Math.round(c.getBoundingClientRect().top)),
          })),
        )
        expect(cellules).toHaveLength(3)
        for (const c of cellules) {
          expect(c.fond).toBe('rgba(0, 0, 0, 0)')
          expect(c.hauts).toHaveLength(4)
          expect(c.hauts).toEqual(cellules[0]?.hauts)
        }
        const mots = await page.$eval(
          'format' in options ? '.k-page' : 'body',
          (e) =>
            (e as HTMLElement).innerText.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length,
        )
        expect(mots).toBeLessThanOrEqual(150)
        await page.close()
      },
      DELAI,
    )

  it(
    'une liste ordonnée numérote ses offres',
    async () => {
      const { chemin, sortie } = documentDEssai(synthese)
      const rendu = await rendre(chemin, { sortie })
      expect(numerosPresentsDansLePdf(rendu.pdf ?? '')).toEqual([1, 2, 3])
    },
    DELAI,
  )

  it(
    'sur un écran étroit, les colonnes s’empilent',
    async () => {
      const page = await ouvrir(synthese, 'screen')
      await page.setViewportSize({ width: 360, height: 800 })
      const gauches = await page.$$eval('.k-grille__cellule', (es) =>
        es.map((e) => e.getBoundingClientRect().left),
      )
      expect(new Set(gauches).size).toBe(1)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : la Grille et les Étapes sur un écran étroit (#135)', () => {
  for (const [format, largeur, colonnes] of [
    ['', 700, [3, 2, 4, 2]],
    ['', 360, [1, 1, 1, 1]],
    ['presentation', 360, [3, 2, 4, 2]],
  ] as const)
    it(
      `${format || 'document continu'}, ${largeur} px : ${colonnes.join(', ')} colonnes`,
      async () => {
        const page = await ouvrir(
          [
            'k-grille',
            'k-grille k-grille--2',
            'k-grille k-grille--4',
            'k-etapes k-etapes--colonnes',
          ]
            .map((classes) => `<ol class="${classes}"><li>A</li><li>B</li></ol>`)
            .join(''),
          'screen',
          { format },
        )
        await page.setViewportSize({ width: largeur, height: 800 })
        const lues = await page.$$eval('ol', (es) =>
          es.map((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length),
        )
        expect(lues).toEqual(colonnes)
        await page.close()
      },
      DELAI,
    )
})

describe('katalyx-doc : une présentation plus large que l’écran (#135)', () => {
  it(
    'les deux bords de la diapositive restent accessibles en défilant',
    async () => {
      const page = await ouvrir('<section class="k-page"><p>Texte</p></section>', 'screen', {
        format: 'presentation',
      })
      await page.addStyleTag({ content: '.k-page { width: 1280px; height: 720px }' })
      await page.setViewportSize({ width: 360, height: 800 })
      const bords = (x: number) =>
        page.evaluate((x) => {
          scrollTo(x, 0)
          const { left, right } = document.querySelector('.k-page')?.getBoundingClientRect() ?? {}
          return { gauche: left ?? Number.NaN, droite: right ?? Number.NaN }
        }, x)
      expect((await bords(-1e5)).gauche).toBeGreaterThanOrEqual(0)
      expect((await bords(1e5)).droite).toBeLessThanOrEqual(360)
      await page.setViewportSize({ width: 1600, height: 800 })
      const { gauche, droite } = await bords(0)
      expect(Math.abs(gauche - (1600 - droite))).toBeLessThanOrEqual(1)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : les Références (#94)', () => {
  it(
    'des logos de formats différents, à hauteur égale et en niveaux de gris, entre deux filets',
    async () => {
      const svg = (l: number, h: number) =>
        `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><rect width="${l}" height="${h}" fill="#1a73e8"/></svg>`).toString('base64')}`
      const page = await ouvrir(
        `<ul class="k-references">
  <li class="k-references__client"><img class="k-references__logo" src="${svg(200, 50)}" alt="Logo factice A, pour l’exemple" data-accord="2026-11"></li>
  <li class="k-references__client"><img class="k-references__logo" src="${svg(60, 60)}" alt="Logo factice B, pour l’exemple" data-accord="2026-09"></li>
</ul>`,
        'print',
      )
      const hauteurs = await page
        .locator('.k-references__logo')
        .evaluateAll((l) => l.map((i) => i.getBoundingClientRect().height))
      expect(hauteurs[0]).toBeGreaterThan(0)
      expect(hauteurs[0]).toBe(hauteurs[1])
      expect(await style(page, '.k-references__logo', 'filter')).toBe('grayscale(1)')
      expect(await style(page, '.k-references', 'border-top-style')).toBe('solid')
      expect(await style(page, '.k-references', 'border-bottom-style')).toBe('solid')
      await page.close()
    },
    DELAI,
  )
})

/** Les lignes de texte d'un élément, et sa boîte : ce que le lecteur voit, pas la largeur du bloc. */
const encombrement = (page: Page, selecteur: string) =>
  page.$eval(selecteur, (e) => {
    const lignes = document.createRange()
    lignes.selectNodeContents(e)
    const boites = [...lignes.getClientRects()].filter((r) => r.width > 0)
    const cadre = e.getBoundingClientRect()
    return {
      haut: cadre.top,
      bas: cadre.bottom,
      gauche: cadre.left,
      droite: cadre.right,
      texteADroite: Math.max(...boites.map((r) => r.right)),
      texteEnBas: Math.max(...boites.map((r) => r.bottom)),
    }
  })

describe('katalyx-doc : la Diapositive d’ouverture et la photo à fond perdu (#92, #95, #138)', () => {
  const PHOTO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#777"/></svg>').toString('base64')}`
  const couverture = (titre: string) => `<section class="k-page">
  <header class="k-couverture">
    <div class="k-couverture__haut"><img class="k-couverture__logo" data-k-logo="logo-blanc" alt="Katalyx"></div>
    <p class="k-surtitre">Présentation de Katalyx</p>
    <h1 class="k-couverture__titre">${titre}</h1>
    <figure class="k-figure k-figure--fond-perdu k-couverture__photo" style="--k-point-focal: 50% 20%"><img src="${PHOTO}" alt="Les trois associés de Katalyx"></figure>
  </header>
</section>`

  for (const densite of ['', 'lecture'])
    for (const titre of [
      'Faire entrer l’IA dans votre entreprise, à votre façon',
      // Un mot plus large que la colonne : il se coupe, il ne passe pas sur la photo.
      'Anticonstitutionnellement-intergouvernementales',
    ])
      it(
        `${densite || 'projection'} : la photo prend 52 % de la diapositive, « ${titre.slice(0, 12)}… » reste à côté`,
        async () => {
          const page = await ouvrir(couverture(titre), 'print', { format: 'presentation', densite })
          const diapo = await encombrement(page, '.k-page')
          const aplat = await encombrement(page, '.k-couverture')
          const image = await page.$eval('.k-couverture__photo img', (e) => {
            const r = e.getBoundingClientRect()
            return { gauche: r.left, droite: r.right, largeur: r.width, hauteur: r.height }
          })
          expect(aplat.bas - aplat.haut).toBeCloseTo(720, 0)
          expect(image.hauteur).toBeCloseTo(720, 0)
          expect(image.droite).toBeCloseTo(diapo.droite, 0)
          expect(image.largeur / 1280).toBeCloseTo(0.52, 2)
          const h1 = await encombrement(page, '.k-couverture__titre')
          expect(h1.texteADroite).toBeLessThanOrEqual(image.gauche - 16)
          expect(await style(page, '.k-couverture__titre', 'font-size')).toBe('56px')
          expect(await style(page, '.k-couverture__photo img', 'object-position')).toBe('50% 20%')
          expect(await style(page, '.k-couverture__photo img', 'object-fit')).toBe('cover')
          await page.close()
        },
        DELAI,
      )

  it(
    'hors d’une présentation, la photo garde 42 % de la Couverture',
    async () => {
      const page = await ouvrir(couverture('Un mémo'), 'print')
      const aplat = await encombrement(page, '.k-couverture')
      const photo = await encombrement(page, '.k-couverture__photo')
      expect((photo.droite - photo.gauche) / (aplat.droite - aplat.gauche)).toBeCloseTo(0.42, 2)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : la Citation en affiche et sa liste (#138)', () => {
  const DIAPO = `<section class="k-page diapo">
  <div class="k-aplat">
    <figure class="k-citation k-citation--affiche">
      <blockquote class="k-citation__texte"><p>«&nbsp;Le rôle d’un cabinet, ce n’est pas de rendre votre entreprise plus complexe. C’est de la rendre plus libre.&nbsp;»</p></blockquote>
      <figcaption class="k-citation__source">Enguerrand Boulnois, fondateur</figcaption>
    </figure>
  </div>
  <div class="droite">
    <h2>Trois engagements</h2>
    <ul class="k-grille k-grille--liste">
      <li class="k-grille__cellule"><h3>Un prix ferme</h3><p>Avant de signer.</p></li>
      <li class="k-grille__cellule"><h3>Vos données en Europe</h3><p>Et le code est à vous.</p></li>
      <li class="k-grille__cellule"><h3>Un avis franc</h3><p>Si nous ne sommes pas les mieux placés.</p></li>
    </ul>
  </div>
  <footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer>
</section>`
  const TETE =
    '<style>.diapo { display: grid; grid-template-columns: 58% 1fr; } .diapo > .k-aplat { margin: 0; padding: var(--k-espace-8) var(--k-espace-8) var(--k-espace-8) var(--k-marge-page); } .droite { padding: var(--k-espace-8); }</style>'

  for (const densite of ['', 'lecture'])
    it(
      `${densite || 'projection'} : la phrase centrée et sa source en bas de l’aplat, la liste sur le fond`,
      async () => {
        const page = await ouvrir(DIAPO, 'print', { format: 'presentation', densite, tete: TETE })
        const aplat = await encombrement(page, '.k-aplat')
        const phrase = await encombrement(page, '.k-citation__texte')
        const source = await encombrement(page, '.k-citation__source')
        expect(aplat.bas - aplat.haut).toBeCloseTo(720, 0)
        expect(await style(page, '.k-citation__texte', 'font-size')).toBe('44px')
        expect(await style(page, '.k-citation', 'border-left-width')).toBe('0px')
        expect(phrase.gauche).toBeCloseTo(68, 0)
        expect(phrase.texteADroite).toBeLessThanOrEqual(aplat.droite - 48)
        // La phrase est au milieu de la hauteur, la source au bord bas.
        expect(Math.abs((phrase.haut + phrase.bas) / 2 - 360)).toBeLessThan(40)
        expect(source.bas).toBeCloseTo(720 - 48, 0)
        expect(phrase.bas).toBeLessThan(source.haut)
        // Sur l'aplat, la source prend la couleur claire.
        expect(await style(page, '.k-citation__source', 'color')).toBe('rgb(203, 198, 197)')
        const cellules = await page.$$eval('.k-grille--liste > li', (es) =>
          es.map((e) => {
            const r = e.getBoundingClientRect()
            const s = getComputedStyle(e)
            return { haut: r.top, bas: r.bottom, gauche: r.left, filet: s.borderTopWidth }
          }),
        )
        for (const [i, c] of cellules.entries()) {
          expect(c.gauche).toBeGreaterThan(aplat.droite)
          expect(c.filet).toBe('1px')
          if (i > 0) expect(c.haut).toBeCloseTo(cellules[i - 1]?.bas ?? 0, 0)
        }
        await page.close()
      },
      DELAI,
    )
})

describe('katalyx-doc : la Dernière page et son Contact en bandeau (#138)', () => {
  const diapo = (role: string) => `<section class="k-page diapo">
  <div class="haut">
    <h2>30&nbsp;minutes pour savoir par où commencer chez vous</h2>
    <ol class="k-etapes k-etapes--affiche">
      <li><strong class="k-etapes__titre">Échanger</strong> Vos process, vos outils.</li>
      <li><strong class="k-etapes__titre">Recevoir</strong> Trois pistes priorisées, avec une estimation du gain pour chacune.</li>
      <li><strong class="k-etapes__titre">Choisir</strong> Votre format, ou aucun.</li>
    </ol>
  </div>
  <div class="k-aplat">
    <address class="k-contact k-contact--grand k-contact--bandeau">
      <p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p>
      <p><a href="tel:+33484496980">04 84 49 69 80</a></p>
      <p class="k-contact__role">${role}</p>
      <p class="k-contact__role">67 cours Mirabeau, 13100 Aix-en-Provence</p>
    </address>
    <footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-blanc" alt="Katalyx"></footer>
  </div>
</section>`
  const TETE =
    '<style>.diapo { display: grid; grid-template-rows: 1fr auto; } .haut { padding: var(--k-espace-8) var(--k-marge-page); }</style>'

  for (const densite of ['', 'lecture'])
    for (const role of [
      'Enguerrand Boulnois, fondateur',
      'Marie-Christine Vandenbroucke-Castelnaudary, directrice du développement commercial',
    ])
      it(
        `${densite || 'projection'}, « ${role.slice(0, 10)}… » : le bandeau tient en bas, le pied dedans, sans rien recouvrir`,
        async () => {
          // La deuxième diapositive porte un numéro : le pied est à sa plus grande largeur.
          const page = await ouvrir(
            `<section class="k-page"><h1>Essai</h1></section>${diapo(role)}`,
            'print',
            { format: 'presentation', densite, tete: TETE },
          )
          const cadre = await encombrement(page, '.diapo')
          const bandeau = await encombrement(page, '.k-aplat')
          const pied = await encombrement(page, '.k-pied')
          expect(bandeau.gauche).toBeCloseTo(cadre.gauche, 0)
          expect(bandeau.droite).toBeCloseTo(cadre.droite, 0)
          expect(bandeau.bas).toBeCloseTo(cadre.bas, 0)
          // Sobre : un bandeau, pas un aplat plein cadre.
          expect(bandeau.bas - bandeau.haut).toBeLessThan(260)
          expect(pied.haut).toBeGreaterThanOrEqual(bandeau.haut + 16)
          expect(pied.bas).toBeLessThanOrEqual(bandeau.bas - 16)
          expect((pied.haut + pied.bas) / 2).toBeCloseTo((bandeau.haut + bandeau.bas) / 2, 0)
          expect(pied.droite).toBeCloseTo(cadre.droite - 68, 0)
          const contact = await encombrement(page, '.k-contact')
          expect(contact.gauche).toBeCloseTo(cadre.gauche + 68, 0)
          expect(contact.texteADroite).toBeLessThan(pied.gauche)
          expect(contact.texteEnBas).toBeLessThanOrEqual(bandeau.bas - 16)
          // Le titre au corps d'un titre de niveau 1, les coordonnées en grand.
          expect(await style(page, 'h2', 'font-size')).toBe('56px')
          expect(await style(page, '.k-contact a', 'font-size')).toBe('24px')
          expect(await style(page, '.k-contact a', 'color')).toBe('rgb(253, 252, 252)')
          await page.close()
        },
        DELAI,
      )

  for (const [densite, taille] of [
    ['', '44px'],
    ['lecture', '88px'],
  ] as const)
    it(
      `${densite || 'projection'} : les Étapes en affiche, en colonnes égales, numérotées en grand sans carré`,
      async () => {
        const page = await ouvrir(diapo('Enguerrand Boulnois, fondateur'), 'print', {
          format: 'presentation',
          densite,
          tete: TETE,
        })
        const etapes = await page.$$eval('.k-etapes > li', (es) =>
          es.map((e) => {
            const r = e.getBoundingClientRect()
            const s = getComputedStyle(e, '::before')
            return {
              haut: Math.round(r.top),
              largeur: Math.round(r.width),
              gauche: r.left,
              numero: [s.fontSize, s.backgroundColor, s.position],
            }
          }),
        )
        expect(new Set(etapes.map((e) => e.haut)).size).toBe(1)
        expect(new Set(etapes.map((e) => e.largeur)).size).toBe(1)
        for (const e of etapes) expect(e.numero).toEqual([taille, 'rgba(0, 0, 0, 0)', 'static'])
        await page.close()
      },
      DELAI,
    )
})

describe('katalyx-doc : les listes des diapositives en densité « lecture » (#138)', () => {
  const PRESENTATION = { format: 'presentation', densite: 'lecture' }

  it(
    'sur un Aplat, le carré des Étapes s’inverse et le trait de la Phrase-clé se voit',
    async () => {
      const page = await ouvrir(
        `<section class="k-page"><div class="k-aplat">
  <ol class="k-etapes"><li><strong class="k-etapes__titre">Formation</strong></li></ol>
  <div class="k-phrase k-phrase--seule"><p class="k-phrase__texte">Notre réussite&nbsp;: le jour où vous n’avez plus besoin de nous.</p></div>
</div></section>`,
        'print',
        PRESENTATION,
      )
      const carre = await page.$eval('.k-etapes > li', (e) => {
        const s = getComputedStyle(e, '::before')
        return [s.backgroundColor, s.color]
      })
      expect(carre).toEqual(['rgb(253, 252, 252)', 'rgb(22, 17, 16)'])
      expect(await style(page, '.k-phrase', 'border-top-color')).toBe('rgb(253, 252, 252)')
      expect(await style(page, '.k-phrase__texte', 'font-size')).toBe('24px')
      expect(await style(page, '.k-phrase__texte', 'font-family')).toContain('Bricolage')
      await page.close()
    },
    DELAI,
  )

  it(
    'les Métadonnées en lignes : l’intitulé à gauche, les valeurs alignées à droite de lui',
    async () => {
      const page = await ouvrir(
        `<section class="k-page"><dl class="k-meta k-meta--lignes">
  <div class="k-meta__entree"><dt>Direction</dt><dd>Décider, rencontrer</dd></div>
  <div class="k-meta__entree"><dt>Équipes de terrain</dt><dd>Être avec les clients</dd></div>
</dl></section>`,
        'print',
        PRESENTATION,
      )
      const lignes = await page.$$eval('.k-meta__entree', (es) =>
        es.map((e) => {
          const [dt, dd] = [...e.children].map((c) => c.getBoundingClientRect())
          return { haut: e.getBoundingClientRect().top, dt: dt?.right ?? 0, dd: dd?.left ?? 0 }
        }),
      )
      expect(lignes[1]?.haut).toBeGreaterThan(lignes[0]?.haut ?? 0)
      expect(lignes[0]?.dd).toBeCloseTo(lignes[1]?.dd ?? 0, 0)
      for (const l of lignes) expect(l.dd).toBeGreaterThan(l.dt)
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : l’Équipe et sa diapositive (#137)', () => {
  const PORTRAIT = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="819"><rect width="700" height="819" fill="#777"/></svg>').toString('base64')}`
  // Quatre personnes d'essai, aux noms longs : aucune n'existe.
  const PERSONNES = [
    ['Fondatrice', 'Marie-Christine Vandenbroucke', 'Ingénieure, dix ans en aéronautique.'],
    ['Associé', 'Maximilien Montgolfier', 'Développeur, architecte de nos agents IA.'],
    ['Responsable formation', 'Anne-Sophie Castelnaudary', 'Informatique et finance.'],
    ['Associé', 'Paul Roy', 'Garant des délais.'],
  ]
  const equipe = (nombre: number, pied = '') =>
    `<div class="k-equipe">${PERSONNES.slice(0, nombre)
      .map(
        ([role, nom, phrase], i) =>
          `<div class="k-equipe__personne"><img class="k-equipe__portrait" style="--k-point-focal: 50% ${20 + i}%" src="${PORTRAIT}" alt="Portrait de ${nom}"><p class="k-surtitre">${role}</p><h3 class="k-equipe__nom">${nom}</h3><p class="k-equipe__phrase">${phrase}</p></div>`,
      )
      .join('')}${pied}</div>`
  const diapo = (nombre: number) =>
    `<section class="k-page diapo-equipe"><div><h2>Notre histoire</h2><p>Un récit court.</p></div>${equipe(nombre, '<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-blanc" alt="Katalyx"></footer>')}</section>`
  const DISPOSITION =
    '<style>.diapo-equipe { display: grid; grid-template-columns: 1fr 1fr; } .diapo-equipe > .k-equipe { margin: 0; }</style>'

  /** La boîte de l'Équipe, et pour chaque personne : sa colonne, son portrait, les lignes de son texte. */
  const mesurer = (page: Page) =>
    page.$eval('.k-equipe', (e) => {
      const boite = (r: DOMRect) => ({ x: r.left, y: r.top, droite: r.right, bas: r.bottom })
      return {
        equipe: boite(e.getBoundingClientRect()),
        personnes: [...e.querySelectorAll('.k-equipe__personne')].map((p) => {
          const portrait = p.querySelector('.k-equipe__portrait') as HTMLElement
          const style = getComputedStyle(portrait)
          return {
            colonne: boite(p.getBoundingClientRect()),
            portrait: boite(portrait.getBoundingClientRect()),
            nom: (p.querySelector('.k-equipe__nom') as HTMLElement).getBoundingClientRect().top,
            lignes: [...p.querySelectorAll('p, h3')].flatMap((t) => {
              const texte = document.createRange()
              texte.selectNodeContents(t)
              return [...texte.getClientRects()].map(boite)
            }),
            motsCoupes: (() => {
              const nom = p.querySelector('.k-equipe__nom')?.firstChild as Text
              return [...nom.data.matchAll(/[^\s-]+/g)]
                .filter((m) => {
                  const mot = document.createRange()
                  mot.setStart(nom, m.index)
                  mot.setEnd(nom, m.index + m[0].length)
                  return mot.getClientRects().length > 1
                })
                .map((m) => m[0])
            })(),
            focal: style.objectPosition,
            forme: [style.objectFit, style.borderRadius, style.boxShadow],
          }
        }),
      }
    })
  type Mesures = Awaited<ReturnType<typeof mesurer>>

  /** Côte à côte et à fond perdu, de même hauteur, chaque texte dans sa colonne et dans l'Équipe. */
  const verifierLaRangee = ({ equipe, personnes }: Mesures) => {
    expect(personnes[0]?.colonne.x).toBeCloseTo(equipe.x, 0)
    expect(personnes.at(-1)?.colonne.droite).toBeCloseTo(equipe.droite, 0)
    for (const [i, p] of personnes.entries()) {
      if (i > 0) expect(p.colonne.x).toBeCloseTo(personnes[i - 1]?.colonne.droite ?? 0, 0)
      expect(p.portrait.x).toBeCloseTo(p.colonne.x, 0)
      expect(p.portrait.droite).toBeCloseTo(p.colonne.droite, 0)
      expect(p.portrait.y).toBeCloseTo(equipe.y, 0)
      expect(p.portrait.bas).toBeCloseTo(personnes[0]?.portrait.bas ?? 0, 0)
      expect(p.nom).toBeCloseTo(personnes[0]?.nom ?? 0, 0)
      expect(p.motsCoupes).toEqual([])
      expect(p.focal).toBe(`50% ${20 + i}%`)
      expect(p.forme).toEqual(['cover', '0px', 'none'])
      for (const l of p.lignes) {
        expect(l.x).toBeGreaterThanOrEqual(p.colonne.x + 4)
        expect(l.droite).toBeLessThanOrEqual(p.colonne.droite)
        expect(l.y).toBeGreaterThanOrEqual(p.portrait.bas)
        expect(l.bas).toBeLessThanOrEqual(equipe.bas)
      }
    }
  }

  for (const densite of ['', 'lecture'])
    for (const nombre of [2, 3, 4])
      it(
        `${nombre} personnes en demi-diapositive, ${densite || 'projection'} : le texte tient dans sa colonne, au-dessus du pied`,
        async () => {
          const page = await ouvrir(diapo(nombre), 'print', {
            format: 'presentation',
            densite,
            tete: DISPOSITION,
          })
          const mesures = await mesurer(page)
          verifierLaRangee(mesures)
          expect(mesures.equipe.bas - mesures.equipe.y).toBeCloseTo(720, 0)
          const pied = await page.locator('.k-pied').boundingBox()
          for (const p of mesures.personnes) {
            expect(p.portrait.bas - p.portrait.y).toBeGreaterThanOrEqual(240)
            for (const l of p.lignes) expect(l.bas).toBeLessThanOrEqual(pied?.y ?? 0)
          }
          // Le pied tombe sur l'encre : le numéro prend la couleur claire de l'aplat.
          expect(pied?.x).toBeGreaterThan(mesures.equipe.x)
          expect(await style(page, '.k-equipe', 'background-color')).toBe('rgb(22, 17, 16)')
          expect(await style(page, '.k-pied', 'color')).toBe(
            await style(page, '.k-equipe .k-surtitre', 'color'),
          )
          expect(await style(page, '.k-equipe__nom', 'color')).toBe('rgb(253, 252, 252)')
          await page.close()
        },
        DELAI,
      )

  for (const nombre of [2, 3, 4])
    it(
      `${nombre} personnes en A4 : la rangée tient dans la colonne`,
      async () => {
        const page = await ouvrir(equipe(nombre), 'print')
        // La largeur utile d'une page A4, aux marges de la feuille.
        await page.setViewportSize({ width: 658, height: 1000 })
        verifierLaRangee(await mesurer(page))
        await page.close()
      },
      DELAI,
    )

  it(
    'à l’écran étroit, les personnes s’empilent, chacune sous son portrait',
    async () => {
      const page = await ouvrir(equipe(3), 'screen')
      await page.setViewportSize({ width: 375, height: 800 })
      const { equipe: cadre, personnes } = await mesurer(page)
      for (const [i, p] of personnes.entries()) {
        expect(p.colonne.x).toBeCloseTo(cadre.x, 0)
        expect(p.colonne.droite).toBeCloseTo(cadre.droite, 0)
        if (i > 0) expect(p.portrait.y).toBeGreaterThanOrEqual(personnes[i - 1]?.colonne.bas ?? 0)
        expect(p.portrait.bas - p.portrait.y).toBeCloseTo(320, 0)
        for (const l of p.lignes) {
          expect(l.y).toBeGreaterThanOrEqual(p.portrait.bas)
          expect(l.bas).toBeLessThanOrEqual(p.colonne.bas - 16)
        }
      }
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : le Surtitre balisé (#86)', () => {
  it(
    'un passage balisé (lang, strong, lien) garde l’espace normale, et le carré reste sur la première ligne',
    async () => {
      const surtitres = [
        '<p class="k-surtitre" id="brut">Format 1, do it yourself</p>',
        '<p class="k-surtitre" id="lang">Format 1, <span lang="en">do it yourself</span></p>',
        '<p class="k-surtitre" id="fort">Format 1, <strong>do it yourself</strong></p>',
        '<p class="k-surtitre" id="lien">Format 1, <a href="https://katalyx.fr">do it yourself</a></p>',
        '<div class="k-aplat"><p class="k-surtitre" id="aplat">Format 1, <span lang="en">do it yourself</span></p></div>',
      ].join('\n')
      const page = await ouvrir(surtitres, 'print')
      /** L'abscisse du « d » de « do », relative au Surtitre, et le carré. */
      const mesure = (id: string) =>
        page.$eval(`#${id}`, (p) => {
          const marcheur = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
          for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
            const i = (n as Text).data.indexOf('do')
            if (i < 0) continue
            const r = document.createRange()
            r.setStart(n, i)
            r.setEnd(n, i + 1)
            const carre = getComputedStyle(p, '::before')
            return {
              d: r.getBoundingClientRect().left - p.getBoundingClientRect().left,
              carre: { largeur: carre.width, fond: carre.backgroundColor },
            }
          }
          throw new Error('« do » introuvable')
        })
      const brut = await mesure('brut')
      expect(brut.carre.fond).toBe('rgb(232, 84, 49)')
      for (const id of ['lang', 'fort', 'lien', 'aplat']) {
        const m = await mesure(id)
        // La graisse est la même partout (le Surtitre est en grasse) : le « d » tombe au même endroit.
        expect(m.d, id).toBeCloseTo(brut.d, 0)
        expect(m.carre, id).toEqual(brut.carre)
      }
      await page.close()
    },
    DELAI,
  )
})

describe('katalyx-doc : l’échelle de la densité « lecture » (#132)', () => {
  const DIAPO =
    '<section class="k-page"><h1>Titre</h1><h2>Sous-titre</h2><h3>Niveau 3</h3><p>Texte.</p><p class="k-surtitre">Surtitre</p><table class="k-tableau"><tbody><tr><td>Cellule</td></tr></tbody></table><blockquote class="k-citation__texte">Chapo</blockquote></section>'
  for (const [densite, attendu] of [
    ['', [56, 44, 24, 24, 20, 20, 44]],
    ['lecture', [56, 44, 24, 18, 16, 16, 88]],
  ] as const)
    it(
      `${densite || 'projection'} : les tailles à l’écran et à l’impression`,
      async () => {
        for (const media of ['screen', 'print'] as const) {
          const page = await ouvrir(DIAPO, media, { format: 'presentation', densite })
          const tailles = []
          for (const s of ['h1', 'h2', 'h3', 'p', '.k-surtitre', 'td'])
            tailles.push(Number.parseFloat(await style(page, s, 'font-size')))
          // `--k-rendu-affiche` sert aux chiffres clés et aux grands numéros.
          tailles.push(
            await page.evaluate(() => {
              const temoin = document.body.appendChild(document.createElement('i'))
              temoin.style.fontSize = 'var(--k-rendu-affiche)'
              return Number.parseFloat(getComputedStyle(temoin).fontSize)
            }),
          )
          expect(tailles).toEqual(attendu)
          await page.close()
        }
      },
      DELAI,
    )
})

describe('katalyx-doc : les Chiffres clés en affiche, en densité « lecture » (#133)', () => {
  const chiffre = (valeur: string, decisif = false) =>
    `<div class="k-chiffres__chiffre${decisif ? ' k-chiffres__chiffre--decisif' : ''}"><p class="k-chiffres__valeur">${valeur}</p><p class="k-chiffres__libelle">des logiciels vous appartiennent</p><p class="k-chiffres__note">Une note, sur une ligne ou deux</p></div>`
  const diapo = (valeurs: string[]) =>
    `<section class="k-page diapo"><h2>Des résultats mesurés</h2><div class="k-chiffres">${valeurs.map((v, i) => chiffre(v, i === 0)).join('')}</div></section>`
  const options = (densite: string) => ({
    format: 'presentation',
    densite,
    tete: '<style>.diapo { padding: var(--k-espace-9) var(--k-marge-page); }</style>',
  })
  /** Les boîtes des chiffres et de leurs parties, et la largeur du texte de chaque valeur. */
  const mesurer = (page: Page) =>
    page.$$eval('.k-chiffres__chiffre', (chiffres) =>
      chiffres.map((c) => {
        const boite = (e: Element | null) => {
          const r = e?.getBoundingClientRect() ?? new DOMRect()
          return { x: r.x, y: r.y, droite: r.right, bas: r.bottom, l: r.width, h: r.height }
        }
        const valeur = c.querySelector('.k-chiffres__valeur') as HTMLElement
        const texte = document.createRange()
        texte.selectNodeContents(valeur)
        return {
          corps: getComputedStyle(valeur).fontSize,
          chiffre: boite(c),
          valeur: boite(valeur),
          libelle: boite(c.querySelector('.k-chiffres__libelle')),
          note: boite(c.querySelector('.k-chiffres__note')),
          droiteDuTexte: texte.getBoundingClientRect().right,
          lignes: texte.getClientRects().length,
        }
      }),
    )

  for (const valeurs of [
    ['+5 h', '90 j', '100 %', '1'],
    ['100 %', '90 j', '100 %', '1'],
    ['100 %', '90 j', '1'],
    ['+5 h', '90 j'],
  ])
    it(
      `${valeurs.join(', ')} : une rangée, rien ne déborde, le décisif sous 12 % de la diapositive`,
      async () => {
        const page = await ouvrir(
          diapo(valeurs.map((v) => v.replace(' ', '\u00a0'))),
          'print',
          options('lecture'),
        )
        const mesures = await mesurer(page)
        for (const m of mesures) {
          // La même taille pour tous ; la valeur en haut, le libellé et la note en bas.
          expect(m.corps).toBe('88px')
          expect(m.lignes).toBe(1)
          expect(m.droiteDuTexte).toBeLessThanOrEqual(m.chiffre.droite - 16)
          expect(m.chiffre.y).toBeCloseTo(mesures[0]?.chiffre.y ?? 0, 0)
          expect(m.valeur.y - m.chiffre.y).toBeLessThan(40)
          expect(m.libelle.y - m.valeur.bas).toBeGreaterThan(40)
          expect(m.chiffre.bas - m.note.bas).toBeLessThan(40)
          expect(m.chiffre.droite).toBeLessThanOrEqual(1280 - 68 + 1)
        }
        const decisif = mesures[0]?.chiffre
        expect(((decisif?.l ?? 0) * (decisif?.h ?? 0)) / (1280 * 720)).toBeLessThan(0.12)
      },
      DELAI,
    )

  it(
    'quatre valeurs de la largeur de « 100 % » tiennent sur une rangée',
    async () => {
      for (const valeur of ['100\u00a0%', '99\u00a0M€']) {
        const page = await ouvrir(
          diapo([valeur, valeur, valeur, valeur]),
          'print',
          options('lecture'),
        )
        const mesures = await mesurer(page)
        expect(new Set(mesures.map((m) => Math.round(m.chiffre.y))).size).toBe(1)
        for (const m of mesures) {
          expect(m.corps).toBe('88px')
          expect(m.droiteDuTexte).toBeLessThanOrEqual(m.chiffre.droite - 16)
          expect(Math.abs(m.chiffre.l - (1280 - 2 * 68) / 4)).toBeLessThanOrEqual(1)
        }
        await page.close()
      }
    },
    DELAI,
  )

  // Ce que la feuille tient, et ce qu'elle ne peut pas tenir (ADR 0020) : la hauteur suit le texte.
  for (const [texte, lignes, min, max] of [
    ['sept lignes, la limite de la Fiche', [3, 4], 0.09, 0.101],
    ['neuf lignes', [4, 5], 0.101, 0.12],
    ['dix lignes, dont cinq de libellé, passent la borne', [5, 5], 0.12, 0.123],
  ] as const)
    it(
      `la hauteur du bloc orange suit le libellé et la note : ${texte}`,
      async () => {
        const [libelle, note] = lignes.map((n) => Array(n).fill('mot').join('<br>'))
        const corps = diapo(['+5\u00a0h', '90\u00a0j', '100\u00a0%', '1'])
          .replace('des logiciels vous appartiennent', libelle ?? '')
          .replace('Une note, sur une ligne ou deux', note ?? '')
        const page = await ouvrir(corps, 'print', options('lecture'))
        const [m] = await mesurer(page)
        const surface = ((m?.chiffre.l ?? 0) * (m?.chiffre.h ?? 0)) / (1280 * 720)
        expect(surface).toBeGreaterThan(min)
        expect(surface).toBeLessThan(max)
        await page.close()
      },
      DELAI,
    )

  it(
    'une note de trente-deux mots reste sous 12 %, et la rangée grandit au lieu de couper le texte',
    async () => {
      const corps = diapo(['+5\u00a0h', '90\u00a0j', '100\u00a0%', '1']).replace(
        'Une note, sur une ligne ou deux',
        'Mesure effectuée sur les projets de développement de logiciels de gestion des interventions de septembre à décembre après analyse des résultats et entretiens avec les responsables de production des trois sites industriels.',
      )
      const page = await ouvrir(corps, 'print', options('lecture'))
      const [m] = await mesurer(page)
      expect(m?.chiffre.h ?? 0).toBeGreaterThan(324)
      expect(m?.note.bas ?? 0).toBeLessThanOrEqual((m?.chiffre.bas ?? 0) - 24 + 0.5)
      expect(((m?.chiffre.l ?? 0) * (m?.chiffre.h ?? 0)) / (1280 * 720)).toBeLessThan(0.12)
      await page.close()
    },
    DELAI,
  )

  it(
    'un libellé de dix mots et une note de quatorze mots tiennent dans les 324 px de la rangée',
    async () => {
      const corps = diapo(['+5\u00a0h', '90\u00a0j', '100\u00a0%', '1'])
        .replaceAll(
          'des logiciels vous appartiennent',
          'gagnées par personne et par semaine dans les équipes formées',
        )
        .replaceAll(
          'Une note, sur une ligne ou deux',
          'Mesurées à trente jours sur les projets de nos clients, avec chaque responsable',
        )
      const page = await ouvrir(corps, 'print', options('lecture'))
      for (const m of await mesurer(page)) expect(m.chiffre.h).toBeCloseTo(324, 0)
      await page.close()
    },
    DELAI,
  )

  it(
    'sans densité, la rangée garde sa disposition',
    async () => {
      const page = await ouvrir(diapo(['+5\u00a0h', '90\u00a0j']), 'print', options(''))
      const [m] = await mesurer(page)
      expect(m?.corps).toBe('44px')
      expect(await style(page, '.k-chiffres', 'display')).toBe('grid')
      expect((m?.libelle.y ?? 0) - (m?.valeur.bas ?? 0)).toBeCloseTo(8, 0)
    },
    DELAI,
  )
})

describe('katalyx-doc : les logos du paquet', () => {
  it(
    'un <img data-k-logo> reçoit le logo en data URI, et le X géant de la Couverture aussi',
    async () => {
      const corps = `<header class="k-couverture">
  <div class="k-couverture__haut"><img class="k-couverture__logo" data-k-logo="logo-blanc" alt="Katalyx"></div>
  <h1 class="k-couverture__titre">Une seule chaîne</h1>
</header>`
      const page = await ouvrir(corps, 'print')
      const logo = await page.$eval('img', (i) => ({ src: i.src, largeur: i.naturalWidth }))
      expect(logo.src).toMatch(/^data:image\/svg\+xml;base64,/)
      expect(logo.largeur).toBeGreaterThan(0)
      const x = await page.$eval(
        '.k-couverture',
        (e) => getComputedStyle(e, '::before').backgroundImage,
      )
      expect(x).toMatch(/^url\("data:image\/svg\+xml;base64,/)
      await page.close()
    },
    DELAI,
  )

  it(
    'un logo inconnu est une erreur de contrat',
    async () => {
      const { chemin, sortie } = documentDEssai('<img data-k-logo="logo-orange" alt="Katalyx">')
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(rendu.erreur).toMatch(/logo inconnu : data-k-logo="logo-orange"/)
    },
    DELAI,
  )
})

describe('katalyx-doc : les illustrations du paquet (#126)', () => {
  it(
    'un data-k-illustration devient le SVG en ligne, qui suit currentColor : texte sur le fond, sur-aplat dans un Aplat',
    async () => {
      const page = await ouvrir(
        `<section class="k-page">
  <div id="fond" class="cadre" data-k-illustration="branches"></div>
  <div class="k-aplat"><span id="aplat" data-k-illustration="branches" aria-label="Deux branches qui se rejoignent"></span></div>
</section>`,
        'print',
        // La disposition d'un Modèle donne sa taille à l'illustration, qui remplit sinon la largeur.
        { format: 'presentation', tete: '<style>.k-illustration { width: 160px; }</style>' },
      )
      const fond = await page.$eval('svg#fond', (svg) => {
        const calcule = (s: string) => getComputedStyle(svg.querySelector(s) as Element)
        return {
          classe: svg.getAttribute('class'),
          cache: svg.getAttribute('aria-hidden'),
          role: svg.getAttribute('role'),
          viewBox: svg.getAttribute('viewBox'),
          couleur: getComputedStyle(svg).color,
          trait: calcule('path').stroke,
          largeurDuTrait: calcule('path').strokeWidth,
          effet: calcule('path').getPropertyValue('vector-effect'),
          plein: calcule('.plein').fill,
          accent: calcule('.accent').fill,
          traitDeLAccent: calcule('.accent').stroke,
        }
      })
      expect(fond).toEqual({
        classe: 'k-illustration cadre',
        cache: 'true',
        role: null,
        viewBox: '0 0 200 200',
        couleur: 'rgb(22, 17, 16)',
        trait: 'rgb(22, 17, 16)',
        largeurDuTrait: '4px',
        effet: 'non-scaling-stroke',
        plein: 'rgb(22, 17, 16)',
        accent: 'rgb(232, 84, 49)',
        traitDeLAccent: 'none',
      })
      const aplat = await page.$eval('svg#aplat', (svg) => ({
        cache: svg.getAttribute('aria-hidden'),
        role: svg.getAttribute('role'),
        nom: svg.getAttribute('aria-label'),
        trait: getComputedStyle(svg.querySelector('path') as Element).stroke,
      }))
      expect(aplat).toEqual({
        cache: null,
        role: 'img',
        nom: 'Deux branches qui se rejoignent',
        trait: 'rgb(253, 252, 252)',
      })
      expect(await page.$$('[data-k-illustration]:not(svg)')).toEqual([])
      await page.close()
    },
    DELAI,
  )

  it(
    'la planche de relecture : chaque illustration du paquet, sur le fond puis sur l’aplat, se rend sans faute',
    async () => {
      const noms = [...lireLesIllustrations(join(import.meta.dirname, '..', '..')).keys()]
      expect(noms).not.toEqual([])
      const diapositive = (nom: string, aplat: boolean) =>
        `<section class="k-page" style="display: grid; place-items: center"><div${aplat ? ' class="k-aplat" style="margin: 0"' : ''}><div data-k-illustration="${nom}" style="width: 360px"></div></div></section>`
      const page = await ouvrir(
        noms.flatMap((nom) => [diapositive(nom, false), diapositive(nom, true)]).join('\n'),
        'print',
        { format: 'presentation' },
      )
      expect(await page.$$eval('svg.k-illustration', (s) => s.length)).toBe(noms.length * 2)
      await page.close()
    },
    DELAI,
  )

  it(
    'une illustration inconnue est une erreur de contrat, qui donne les noms du paquet',
    async () => {
      const { chemin, sortie } = documentDEssai('<div data-k-illustration="licorne"></div>')
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(rendu.erreur).toMatch(
        /^illustration inconnue : data-k-illustration="licorne" \(les illustrations du paquet sont [a-z, -]*branches/,
      )
    },
    DELAI,
  )
})

describe('katalyx-doc : le Motif du symbole (#127)', () => {
  it(
    'un data-k-motif devient le motif en ligne, à fond perdu, caché aux lecteurs d’écran, dans la moitié droite ou dans un coin',
    async () => {
      const page = await ouvrir(
        `<section class="k-page" id="droite"><div data-k-motif></div><h2>Partie 1</h2></section>
<section class="k-page" id="coin"><div data-k-motif="coin"></div><h2>Partie 2</h2></section>
<section class="k-page" id="aplat"><div class="k-aplat" style="height: 100%; margin: 0"><div data-k-motif="droite"></div><h2>Partie 3</h2></div></section>`,
        'print',
        { format: 'presentation' },
      )
      const motif = (id: string) =>
        page.$eval(`#${id}`, (diapositive) => {
          const svg = diapositive.querySelector('svg.k-motif') as SVGSVGElement
          const cadre = diapositive.getBoundingClientRect()
          const r = svg.getBoundingClientRect()
          const forme = svg.querySelector('.k-motif__forme') as Element
          const disques = svg.querySelectorAll('.k-motif__disque')
          return {
            cache: svg.getAttribute('aria-hidden'),
            fondPerdu: svg.hasAttribute('data-k-fond-perdu'),
            disques: disques.length,
            forme: getComputedStyle(forme).fill,
            disque: getComputedStyle(disques[0] as Element).fill,
            gauche: (r.left - cadre.left) / cadre.width,
            haut: (r.top - cadre.top) / cadre.height,
            droite: (cadre.right - r.right) / cadre.width,
            bas: (cadre.bottom - r.bottom) / cadre.height,
          }
        })
      const droite = await motif('droite')
      expect(droite).toMatchObject({
        cache: 'true',
        fondPerdu: true,
        disques: 1,
        disque: 'rgb(232, 84, 49)',
        gauche: 0.5,
        haut: 0,
        droite: 0,
        bas: 0,
      })
      // Le `texte` du fond à 7 % : une encre légère, jamais un aplat.
      expect(droite.forme).toMatch(
        /^(color\(srgb 0\.0[0-9]+ 0\.0[0-9]+ 0\.0[0-9]+ \/ 0\.07\)|rgba\(22, 17, 16, 0\.07\))$/,
      )

      const coin = await motif('coin')
      expect(coin).toMatchObject({ droite: 0, bas: 0 })
      expect(coin.gauche).toBeGreaterThan(0.5)
      expect(coin.haut).toBeGreaterThan(0.3)

      // Sur l'aplat, le `sur-aplat` à 9 %.
      const aplat = await motif('aplat')
      expect(aplat.forme).toMatch(
        /^(color\(srgb 0\.9[0-9]+ 0\.9[0-9]+ 0\.9[0-9]+ \/ 0\.09\)|rgba\(253, 252, 252, 0\.09\))$/,
      )
      await page.close()
    },
    DELAI,
  )

  it(
    'une variante inconnue est une erreur de contrat, qui donne les variantes',
    async () => {
      const { chemin, sortie } = documentDEssai('<div data-k-motif="gauche"></div>')
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(rendu.erreur).toBe(
        'motif inconnu : data-k-motif="gauche" (les variantes du Motif sont droite, coin)',
      )
    },
    DELAI,
  )
})

describe('katalyx-doc : le Clavier (#134, ADR 0020)', () => {
  const clavier = (etat: string, attributs = '') =>
    `<div data-k-clavier="${etat}"${attributs}></div>`

  it('rendre deux fois donne le même HTML, avec le nom, l’id et les classes de la source', () => {
    for (const source of [
      clavier('vos-equipes'),
      clavier('partage', ' class="diapo-format__clavier" id="qui-fait"'),
      clavier('katalyx', ` aria-label="Nous codons « l'agent », vous validez"`),
    ]) {
      const une = poser(`<p>Avant</p>${source}<p>Après</p>`)
      expect(une.refus).toEqual([])
      expect(une.html).toMatch(/^<p>Avant<\/p><figure class="k-clavier.*<\/figure><p>Après<\/p>$/s)
      expect(poser(une.html)).toEqual(une)
    }
  })

  it('un état changé dans un HTML déjà rendu redonne son dessin, sa légende et son nom', () => {
    const rendu = poser(clavier('partage')).html
    const change = rendu.replace('data-k-clavier="partage"', 'data-k-clavier="katalyx"')
    expect(poser(change).html).toBe(poser(clavier('katalyx')).html)
  })

  it(
    'trois états : la légende ne liste que les touches présentes, la hauteur double la couleur',
    async () => {
      const page = await ouvrir(
        ['vos-equipes', 'partage', 'katalyx']
          .map(
            (etat) =>
              `<section class="k-page"><div class="k-aplat">${clavier(etat, ` id="${etat}" class="cadre"`)}</div></section>`,
          )
          .join('\n'),
        'print',
        { format: 'presentation', tete: '<style>.cadre { width: 600px; }</style>' },
      )
      const lire = (etat: string) =>
        page.$eval(`figure#${etat}`, (figure) => {
          const svg = figure.querySelector('svg') as SVGSVGElement
          const dessus = (t: string) => [
            ...svg.querySelectorAll(`.k-clavier__touche--${t} > .k-clavier__face--dessus`),
          ]
          const premiere = (t: string) =>
            svg.querySelector(`.k-clavier__touche--${t} > .k-clavier__face--gauche`)
          // La hauteur d'une touche : la première arête verticale de sa face gauche.
          const hauteur = (t: string) => {
            const n = premiere(t)
              ?.getAttribute('d')
              ?.match(/-?[\d.]+/g)
              ?.map(Number)
            return n ? Math.round(((n[5] ?? 0) - (n[3] ?? 0)) / 0.46) / 100 : undefined
          }
          const compte = (t: string) => dessus(t).length
          return {
            nom: svg.getAttribute('aria-label'),
            role: svg.getAttribute('role'),
            legende: [...figure.querySelectorAll('figcaption li')].map((l) => l.textContent),
            touches: ['equipes', 'katalyx', 'validation'].map(compte),
            hauteurs: ['equipes', 'katalyx', 'validation'].map(hauteur),
            largeur: figure.getBoundingClientRect().width,
          }
        })
      const total = 14 + 14 + 13 + 12 + 8
      expect(await lire('vos-equipes')).toEqual({
        nom: 'Vos équipes tiennent tout le clavier, et la touche Entrée est votre validation',
        role: 'img',
        legende: ['Vos équipes', 'Votre validation'],
        touches: [total - 1, 0, 1],
        hauteurs: [0.5, undefined, 0.95],
        largeur: 600,
      })
      const partage = await lire('partage')
      expect(partage.legende).toEqual(['Vos équipes', 'Katalyx', 'Votre validation'])
      expect(partage.hauteurs).toEqual([0.5, 0.16, 0.95])
      expect(partage.touches[2]).toBe(1)
      expect((partage.touches[0] ?? 0) / total).toBeGreaterThan(0.5)
      expect((partage.touches[0] ?? 0) / total).toBeLessThan(0.7)
      const katalyx = await lire('katalyx')
      expect(katalyx.legende).toEqual(['Katalyx', 'Votre validation'])
      expect(katalyx.touches).toEqual([0, total - 1, 1])
      await page.close()
    },
    DELAI,
  )

  it(
    'les teintes viennent des rôles : le dessus de la touche de Katalyx est le rôle dont la paire est déclarée',
    async () => {
      const page = await ouvrir(
        `<section class="k-page"><div class="k-aplat"><h2>Nous faisons</h2>${clavier('partage', ' class="cadre"')}</div></section>`,
        'print',
        { format: 'presentation', tete: '<style>.cadre { width: 592px; }</style>' },
      )
      const lu = await page.$eval('figure.k-clavier', (figure) => {
        const teinte = (couleur: string) => {
          const essai = document.createElement('i')
          essai.style.color = couleur
          figure.append(essai)
          const calculee = getComputedStyle(essai).color
          essai.remove()
          return calculee
        }
        const canal = (c: string) => {
          const n = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
          return n.map((v) => Math.round(c.startsWith('color(') ? v * 255 : v))
        }
        const dessus = (t: string) =>
          canal(
            getComputedStyle(
              figure.querySelector(
                `.k-clavier__touche--${t} > .k-clavier__face--dessus`,
              ) as Element,
            ).fill,
          )
        const cle = (t: string) =>
          canal(
            getComputedStyle(figure.querySelector(`.k-clavier__cle--${t}`) as Element, '::before')
              .backgroundColor,
          )
        const noms = ['equipes', 'katalyx', 'validation']
        // La surface des trois faces de la touche Entrée, à la taille d'affichage.
        const svg = figure.querySelector('svg') as SVGSVGElement
        const echelle = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
        const aire = [...svg.querySelectorAll('.k-clavier__touche--validation path')]
          .map((p) => {
            const n = (p.getAttribute('d')?.match(/-?[\d.]+/g) ?? []).map(Number)
            let double = 0
            for (let i = 0; i < n.length; i += 2) {
              const [x1, y1] = [n[i] ?? 0, n[i + 1] ?? 0]
              const [x2, y2] = [n[(i + 2) % n.length] ?? 0, n[(i + 3) % n.length] ?? 0]
              double += x1 * y2 - x2 * y1
            }
            return Math.abs(double) / 2
          })
          .reduce((a, b) => a + b, 0)
        return {
          roles: ['--k-sur-aplat', '--k-touche-katalyx', '--k-accent'].map((r) =>
            canal(teinte(`var(${r})`)),
          ),
          touches: noms.map(dessus),
          cles: noms.map(cle),
          part: (aire * echelle * echelle) / (1280 * 720),
          titre: getComputedStyle(document.querySelector('h2') as Element).fontSize,
        }
      })
      expect(lu.touches).toEqual(lu.roles)
      expect(lu.cles).toEqual(lu.roles)
      // Un seul bloc orange, loin sous les 5 % d'`orange-plafond`.
      expect(lu.part).toBeGreaterThan(0)
      expect(lu.part).toBeLessThan(0.01)
      // À côté d'un Clavier, le titre de la diapositive prend le corps d'un titre de niveau 1.
      expect(lu.titre).toBe('56px')
      await page.close()
    },
    DELAI,
  )

  for (const densite of ['', 'lecture'])
    it(
      `${densite || 'projection'} : un segment insécable trop long se coupe, aucune ligne ne passe sur le clavier`,
      async () => {
        const produit = 'Microsoft\u00a0Dynamics\u00a0365\u00a0Business\u00a0Central'
        const page = await ouvrir(
          `<section class="k-page diapo-format"><div class="k-aplat">
  <div class="propos"><p class="k-surtitre">${produit}\u00a0:\u00a0former\u00a0et\u00a0accompagner\u00a0vos\u00a0équipes</p><h2>Vos équipes maîtrisent ${produit}</h2><p id="texte">Pour ${produit}\u00a0et\u00a0ses\u00a0extensions\u00a0métier.</p></div>
  ${clavier('partage')}
</div></section>`,
          'print',
          {
            format: 'presentation',
            densite,
            // La grille du Modèle Diapositive de format.
            tete: '<style>.diapo-format > .k-aplat { display: grid; grid-template-columns: minmax(0, 1fr) 600px; column-gap: var(--k-espace-5); padding: 0 var(--k-marge-page); }</style>',
          },
        )
        const gauche = await page.$eval('.k-clavier', (e) => e.getBoundingClientRect().left)
        for (const selecteur of ['.k-surtitre', 'h2', '#texte']) {
          const lignes = await page.$eval(selecteur, (e) => {
            const plage = document.createRange()
            plage.selectNodeContents(e)
            return [...plage.getClientRects()].map((r) => r.right)
          })
          expect(lignes.length).toBeGreaterThan(1)
          expect(Math.max(...lignes)).toBeLessThanOrEqual(gauche - 24 + 0.5)
        }
        await page.close()
      },
      DELAI,
    )

  it(
    'un état inconnu ou absent est une erreur de contrat, qui donne les états',
    async () => {
      for (const etat of ['client', '']) {
        const { chemin, sortie } = documentDEssai(clavier(etat), { format: 'presentation' })
        const rendu = await rendre(chemin, { sortie })
        expect(rendu.ok).toBe(false)
        expect(rendu.erreur).toBe(
          `clavier inconnu : data-k-clavier="${etat}" (les états du Clavier sont vos-equipes, partage, katalyx)`,
        )
      }
    },
    DELAI,
  )
})
