// La présentation commerciale dans la direction D (#143, ADR 0021) : la commande `katalyx-doc` sur les
// Composants que le prototype n'avait pas couverts. On juge le PDF, par les pixels d'une diapositive
// de 1280 × 720 px, et le HTML livré, par la couleur et la place de ses textes.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Browser, chromium, type Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { type Rendu, rendre } from './rendre.ts'

const DELAI = 60_000

const ENCRE = '#161110'
const PAPIER = '#fdfcfc'
const PIERRE = '#d3cec7'
const ORANGE = '#e85431'

let navigateur: Browser
beforeAll(async () => {
  navigateur = await chromium.launch()
})
afterAll(async () => {
  await navigateur?.close()
})

/** Une image unie, en data URI. */
const image = (couleur: string, largeur = 400, hauteur = 400) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}"><rect width="${largeur}" height="${hauteur}" fill="${couleur}"/></svg>`).toString('base64')}`

const PIED = (logo = 'logo-noir') =>
  `<footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="${logo}" alt="Katalyx"></footer>`

async function rendreDEssai(corps: string, densite: string, tete = ''): Promise<Rendu> {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-commerciale-'))
  const chemin = join(dossier, 'essai.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr" data-k-format="presentation"${densite ? ` data-k-densite="${densite}"` : ''}>
<head><meta charset="utf-8"><title>Essai d'une présentation commerciale</title>${tete}</head>
<body>
${corps}
</body>
</html>
`,
  )
  return rendre(chemin, { sortie: join(dossier, 'livrable') })
}

/** Le rendu d'un document accepté. */
async function accepter(corps: string, densite = 'lecture', tete = ''): Promise<Rendu> {
  const rendu = await rendreDEssai(corps, densite, tete)
  expect(rendu.erreur).toBeUndefined()
  expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
  return rendu
}

async function ouvrir(rendu: Rendu): Promise<Page> {
  const page = await navigateur.newPage()
  await page.emulateMedia({ media: 'print' })
  await page.goto(pathToFileURL(rendu.html ?? '').href)
  return page
}

/** La couleur de chaque pixel d'une page du PDF, un pixel par px CSS. */
function lirePage(rendu: Rendu, page = 1) {
  const n = String(page)
  const ppm = execFileSync('pdftoppm', ['-r', '96', '-f', n, '-l', n, rendu.pdf ?? ''], {
    maxBuffer: 1 << 26,
  })
  const entete = ppm.subarray(0, 40).toString('latin1')
  const [tout, largeur] = /^P6\s+(\d+)\s+\d+\s+255\s/.exec(entete) ?? []
  const debut = tout?.length ?? 0
  const couleur = (x: number, y: number) => {
    const i = debut + (y * Number(largeur) + x) * 3
    return `#${ppm.subarray(i, i + 3).toString('hex')}`
  }
  const couleurs = (x: number, y: number, dx: number, dy: number) => {
    const vues = new Set<string>()
    for (let j = y; j < y + dy; j++) for (let i = x; i < x + dx; i++) vues.add(couleur(i, j))
    return [...vues]
  }
  return { couleur, couleurs }
}

/** Le plus grand écart entre deux couleurs, canal par canal. */
const ecart = (a: string, b: string) =>
  Math.max(
    ...[1, 3, 5].map((i) =>
      Math.abs(Number.parseInt(a.slice(i, i + 2), 16) - Number.parseInt(b.slice(i, i + 2), 16)),
    ),
  )

const texteDuPdf = (rendu: Rendu) =>
  execFileSync('pdftotext', [rendu.pdf ?? '', '-'], { encoding: 'utf8' })

describe('le chiffre décisif (récit 6)', () => {
  const chiffre = (valeur: string, suite: string, decisif = false) =>
    `<div class="k-chiffres__chiffre${decisif ? ' k-chiffres__chiffre--decisif k-disque k-disque--accent' : ''}"><p class="k-chiffres__valeur">${valeur}</p><p class="k-chiffres__libelle">${suite}</p><p class="k-chiffres__note">Mesuré à J+30</p></div>`
  const diapo = (autres: string[]) =>
    `<section class="k-page k-page--pierre" data-k-modele="diapositive-pleine-largeur"><p class="k-surtitre">Nos preuves</p><h2>Des résultats mesurés, des engagements tenus</h2><div class="k-chiffres">${chiffre('+5\u00a0h', 'économisées par personne dès le premier mois', true)}${autres.map((v) => chiffre(v, 'des logiciels vous appartiennent')).join('')}</div>${PIED('logo-encre')}</section>`

  for (const densite of ['', 'lecture'])
    for (const autres of [['90\u00a0j', '100\u00a0%', '1'], ['100\u00a0%']])
      it(
        `${densite || 'projection'}, avec ${autres.length} autre(s) : un grand disque orange coupé par le bord, le reste sur l’aplat`,
        async () => {
          const rendu = await accepter(diapo(autres), densite)
          const page = lirePage(rendu)
          // Le bord droit coupe le disque ; l'orange s'arrête là, et ne fait pas un fond.
          expect(page.couleur(1279, 230)).toBe(ORANGE)
          expect(page.couleur(20, 20)).toBe(PIERRE)
          expect(page.couleur(20, 700)).toBe(PIERRE)
          expect(page.couleur(1279, 640)).toBe(PIERRE)
          // L'aplat part du bord gauche.
          expect(page.couleur(10, 400)).toBe(ENCRE)
          expect(page.couleurs(0, 0, 640, 720)).not.toContain(ORANGE)
          expect(texteDuPdf(rendu)).toMatch(/\+5\s*h/)
          const ouvert = await ouvrir(rendu)
          const tailles = await ouvert.$$eval('.k-chiffres__valeur', (es) =>
            es.map((e) => Number.parseFloat(getComputedStyle(e).fontSize)),
          )
          expect(tailles[0]).toBeGreaterThan(2 * (tailles[1] ?? 0))
          await ouvert.close()
        },
        DELAI,
      )

  it(
    'un libellé que le disque recouvrirait refuse le rendu',
    async () => {
      const rendu = await rendreDEssai(
        diapo(['100\u00a0000\u00a0000\u00a0€', '100\u00a0000\u00a0000\u00a0€']),
        'lecture',
      )
      expect(rendu.ok).toBe(false)
      expect(rendu.verifications.flatMap((v) => v.fautes)[0]).toMatchObject({
        regle: 'page-fixe-debordee',
      })
    },
    DELAI,
  )
})

describe('la Comparaison (récit 9)', () => {
  const option = (nom: string, recommandee = false) =>
    `<div class="k-comparaison__option${recommandee ? ' k-comparaison__option--recommandee' : ''}"><p class="k-comparaison__mention">${recommandee ? 'Recommandée' : 'Pour débuter'}</p><h3 class="k-comparaison__titre">${nom}</h3><p>Les bases, puis une heure sur vos propres cas d’usage.</p></div>`
  const diapo = (fond: string, options: string) =>
    `<section class="k-page ${fond}" data-k-modele="diapositive-pleine-largeur"><header class="k-bandeau"><h2>Choisir son parcours</h2></header><div class="k-comparaison">${options}</div>${PIED()}</section>`

  for (const [cas, fond, options, rang] of [
    [
      'au milieu de trois',
      'k-page--pierre',
      [option('Court'), option('Complet', true), option('Bug')],
      1,
    ],
    ['la dernière de deux', '', [option('Court'), option('Complet', true)], 1],
    ['la première de trois', '', [option('Court', true), option('Complet'), option('Bug')], 0],
  ] as const)
    it(
      `l’option recommandée, ${cas}, passe devant les autres, avec son étiquette orange et son ombre`,
      async () => {
        const rendu = await accepter(diapo(fond, options.join('')))
        const ouvert = await ouvrir(rendu)
        const boites = await ouvert.$$eval('.k-comparaison__option', (es) =>
          es.map((e) => {
            const r = e.getBoundingClientRect()
            const texte = document.createRange()
            texte.selectNodeContents(e)
            const lignes = [...texte.getClientRects()].filter((l) => l.width > 0)
            return {
              gauche: r.left,
              droite: r.right,
              haut: r.top,
              bas: r.bottom,
              texteAGauche: Math.min(...lignes.map((l) => l.left)),
              texteADroite: Math.max(...lignes.map((l) => l.right)),
              ombre: getComputedStyle(e).boxShadow !== 'none',
            }
          }),
        )
        const devant = boites[rang]
        if (!devant) throw new Error('option recommandée attendue')
        boites.forEach((b, i) => {
          expect(b.ombre).toBe(i === rang)
          if (i === rang) return
          expect(b.haut).toBeGreaterThan(devant.haut)
          expect(b.bas).toBeLessThan(devant.bas)
          // Ses voisines passent dessous, sans que leur texte soit recouvert.
          if (i === rang - 1) {
            expect(b.droite).toBeGreaterThan(devant.gauche)
            expect(b.texteADroite).toBeLessThanOrEqual(devant.gauche)
          }
          if (i === rang + 1) {
            expect(b.gauche).toBeLessThan(devant.droite)
            expect(b.texteAGauche).toBeGreaterThanOrEqual(devant.droite)
          }
        })
        const page = lirePage(rendu)
        const x = Math.round((devant.gauche + devant.droite) / 2)
        expect(page.couleur(x, Math.round(devant.bas) - 10)).toBe(ENCRE)
        const mention = await ouvert.$eval('.k-comparaison__option--recommandee > p', (e) => {
          const r = e.getBoundingClientRect()
          return [Math.round(r.left) + 4, Math.round(r.top) + 4]
        })
        expect(page.couleur(mention[0] ?? 0, mention[1] ?? 0)).toBe(ORANGE)
        await ouvert.close()
      },
      DELAI,
    )
})

/** Le rapport de contraste de chaque texte d'un bloc avec le fond peint derrière lui. */
const contrastes = (page: Page, selecteur: string) =>
  page.$$eval(selecteur, (blocs) => {
    const canaux = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number)
    const luminance = (c: string) => {
      const [r = 0, v = 0, b = 0] = canaux(c).map((n) => {
        const s = n / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * v + 0.0722 * b
    }
    /** Le fond peint par l'élément, ou par le pseudo-élément qui dessine sa forme. */
    const fondDe = (e: Element) =>
      [getComputedStyle(e), getComputedStyle(e, '::before')]
        .filter((s, i) => i === 0 || (s.position === 'absolute' && s.zIndex === '-1'))
        .map((s) => s.backgroundColor)
        .find((c) => canaux(c)[3] !== 0 && c !== 'transparent')
    return blocs.flatMap((bloc) => {
      const marcheur = document.createTreeWalker(bloc, NodeFilter.SHOW_TEXT)
      const lus: { texte: string; contraste: number }[] = []
      for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
        const parent = n.parentElement
        if (!parent || !n.textContent?.trim()) continue
        let fond: string | undefined
        for (let e: Element | null = parent; e && !fond; e = e.parentElement) fond = fondDe(e)
        const [a = 0, b = 0] = [getComputedStyle(parent).color, fond ?? 'rgb(255, 255, 255)']
          .map(luminance)
          .sort((x, y) => y - x)
        lus.push({ texte: n.textContent.trim(), contraste: (a + 0.05) / (b + 0.05) })
      }
      return lus
    })
  })

const PERSONNE = (nom: string) =>
  `<div class="k-equipe__personne"><img class="k-equipe__portrait" src="${image('#3a7bd5', 700, 819)}" alt="Portrait de ${nom}"><p class="k-surtitre">Associée</p><h3 class="k-equipe__nom">${nom}</h3><p class="k-equipe__phrase">Garante des délais.</p></div>`

const COMPOSANTS: Record<string, string> = {
  'k-equipe': `<div class="k-equipe">${PERSONNE('Anne Roy')}${PERSONNE('Lou Petit')}</div>`,
  'k-schema--flux':
    '<figure class="k-schema k-schema--flux"><div class="k-schema__flux k-schema__flux--descend"><p class="k-schema__sens">La formation descend</p><ol class="k-schema__etapes"><li class="k-schema__etape"><strong class="k-schema__titre">Former</strong> Le cap.</li></ol></div><ol class="k-schema__niveaux"><li class="k-schema__niveau">Direction <span class="k-schema__precision">Le comité</span></li></ol><div class="k-schema__flux k-schema__flux--remonte"><p class="k-schema__sens">Les idées remontent</p><ol class="k-schema__etapes" start="2"><li class="k-schema__etape"><strong class="k-schema__titre">Outiller</strong> Les idées.</li></ol></div><figcaption class="k-schema__legende">Une légende.</figcaption></figure>',
  'k-schema--escalier': `<figure class="k-schema k-schema--escalier"><ol class="k-schema__marches">${['Former', 'Avec vous', 'Pour vous'].map((n) => `<li class="k-schema__marche"><p class="k-schema__mention">Formule</p><h3 class="k-schema__titre">${n}</h3><p>Un texte.</p><p class="k-schema__qui"><strong>Qui fait.</strong> Vous.</p></li>`).join('')}</ol><div class="k-schema__axe"><p class="k-schema__pole">Vous</p><p class="k-schema__pole">Nous</p></div></figure>`,
  'k-schema--axe':
    '<figure class="k-schema k-schema--axe"><p class="k-schema__pole">Vous</p><p class="k-schema__pole">Nous</p><ol class="k-schema__reperes"><li class="k-schema__repere k-schema__repere--accent" style="--k-position: 40%">Ensemble</li></ol></figure>',
  'k-contact':
    '<address class="k-contact k-contact--grand"><p class="k-contact__role">Écrivez-nous</p><p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p></address>',
  'k-citation':
    '<figure class="k-citation"><blockquote class="k-citation__texte"><p>Un passage.</p></blockquote><figcaption class="k-citation__source">Sa source</figcaption></figure>',
  'k-comparaison':
    '<div class="k-comparaison"><div class="k-comparaison__option"><p class="k-comparaison__mention">Pour débuter</p><h3 class="k-comparaison__titre">Court</h3></div><div class="k-comparaison__option k-comparaison__option--recommandee"><p class="k-comparaison__mention">Recommandée</p><h3 class="k-comparaison__titre">Complet</h3></div></div>',
  'k-grille--synthese':
    '<ol class="k-grille k-grille--synthese"><li class="k-grille__cellule"><div class="k-grille__tete"><p class="k-grille__mention">Offre</p><h3>Former</h3></div><p>Pour vous si.</p><p>Contenu.</p><p class="k-grille__resultat"><span class="k-grille__intitule">Résultat</span> Des usages</p></li></ol>',
  'k-grille__mention':
    '<div class="k-grille"><div class="k-grille__cellule"><p class="k-grille__mention">Offre</p><h3>Former</h3></div></div>',
  'k-chiffres':
    '<div class="k-chiffres"><div class="k-chiffres__chiffre"><p class="k-chiffres__valeur">3</p><p class="k-chiffres__libelle">polices</p><p class="k-chiffres__note">du Socle</p></div></div>',
  'k-aplat':
    '<div class="k-aplat"><p class="k-surtitre">Repère</p><p>Un texte, <a href="#a">un lien</a>.</p></div>',
  'k-barres':
    '<figure class="k-barres"><p class="k-barres__titre">Un titre</p><ol class="k-barres__liste"><li class="k-barres__ligne"><span class="k-barres__libelle">Avant</span><span class="k-barres__piste"><span class="k-barres__barre" style="width: 40%"></span></span><span class="k-barres__valeur">4</span></li></ol><figcaption class="k-barres__legende">Une légende.</figcaption></figure>',
  'k-billet':
    '<div class="k-billet"><div class="k-billet__corps"><p class="k-billet__libelle">Offre</p><p class="k-billet__prix">100\u00a0€</p><p class="k-billet__note">par personne</p></div></div>',
  'k-cartouche':
    '<div class="k-cartouche"><p class="k-surtitre">Partie 1</p><h2>Un titre</h2></div>',
  'k-code':
    '<div class="k-code"><div class="k-code__entete"><p class="k-code__titre">La demande</p></div><pre class="k-code__contenu"><code>pnpm rendre</code></pre></div>',
  'k-diffusion': '<p class="k-diffusion">Diffusion libre</p>',
  'k-disque': `<div class="k-disque"><p class="k-disque__chiffre">3</p><p class="k-disque__libelle">séances</p></div>`,
  'k-encadre':
    '<aside class="k-encadre"><p class="k-encadre__titre">Une remarque <span class="k-etiquette">Exemple</span></p><p>Son texte, <a href="#a">un lien</a>.</p></aside>',
  'k-encadre--attention':
    '<aside class="k-encadre k-encadre--attention"><p class="k-encadre__titre">Un risque</p><p>Son texte.</p></aside>',
  'k-etapes':
    '<ol class="k-etapes"><li><strong class="k-etapes__titre">Former</strong> Le cap.</li></ol>',
  'k-etapes--affiche':
    '<ol class="k-etapes k-etapes--affiche"><li><strong class="k-etapes__titre">Former</strong> Le cap.</li><li>Puis.</li></ol>',
  'k-etiquette': '<p>Une tâche <span class="k-etiquette">Exemple</span></p>',
  'k-figure':
    '<figure class="k-figure"><div class="k-figure__emplacement">Capture à venir</div><figcaption class="k-figure__legende">Une légende.<span class="k-figure__note">Une note.</span></figcaption></figure>',
  'k-frise':
    '<ol class="k-frise" data-total="60"><li class="k-frise__etape" data-debut="0" data-duree="30"><span class="k-frise__quand">9\u00a0h\u00a000</span><span class="k-frise__contenu"><span class="k-frise__intitule">Les bases</span></span></li><li class="k-frise__etape k-frise__etape--pause" data-debut="30" data-duree="10"><span class="k-frise__quand">9\u00a0h\u00a030</span><span class="k-frise__contenu">Pause</span></li><li class="k-frise__etape k-frise__etape--en-cours" data-debut="40" data-duree="20"><span class="k-frise__quand">9\u00a0h\u00a040</span><span class="k-frise__contenu">La suite</span></li></ol>',
  'k-grille--fiches':
    '<ol class="k-grille k-grille--fiches"><li class="k-grille__cellule"><h3>Contexte</h3><p>La situation.</p></li></ol>',
  'k-meta':
    '<dl class="k-meta"><div class="k-meta__entree"><dt>Format</dt><dd>En visio</dd></div></dl>',
  'k-phrase':
    '<div class="k-phrase"><p class="k-phrase__intitule">À retenir</p><p class="k-phrase__texte">Une phrase.</p></div>',
  'k-puces': '<ul class="k-puces"><li>Un point, <a href="#a">un lien</a>.</li></ul>',
  'k-surtitre': '<p class="k-surtitre">Repère</p>',
  'k-tableau':
    '<table class="k-tableau"><caption class="k-tableau__legende">Une légende.</caption><thead><tr><th scope="col">Sujet</th><th scope="col">Fait</th></tr></thead><tbody><tr><th scope="row">Un</th><td>Deux</td></tr></tbody></table>',
}

describe('chaque Composant se lit sur le papier, sur Pierre, sur l’encre et sur l’aplat', () => {
  for (const [nom, balisage] of Object.entries(COMPOSANTS))
    it(
      nom,
      async () => {
        const marge = '<style>.essai { padding: 40px 68px; }</style>'
        const rendu = await accepter(
          `<section class="k-page essai">${balisage}</section>
<section class="k-page k-page--pierre essai">${balisage}</section>
<section class="k-page k-page--encre essai">${balisage}</section>
<section class="k-page"><div class="k-aplat">${balisage}</div></section>`,
          'lecture',
          marge,
        )
        const ouvert = await ouvrir(rendu)
        const lus = await contrastes(ouvert, '.k-page')
        expect(lus.length).toBeGreaterThan(0)
        expect(lus.filter((l) => l.contraste < 4.5)).toEqual([])
        await ouvert.close()
      },
      DELAI,
    )

  it(
    'le repère d’un axe est orange sur le papier et sur l’encre, à l’encre sur Pierre',
    async () => {
      const axe = COMPOSANTS['k-schema--axe'] ?? ''
      const rendu = await accepter(
        ['', 'k-page--encre', 'k-page--pierre']
          .map((fond) => `<section class="k-page ${fond} essai">${axe}</section>`)
          .join('\n'),
        'lecture',
        '<style>.essai { padding: 40px 68px; }</style>',
      )
      const orange = (page: number) =>
        lirePage(rendu, page).couleurs(68, 40, 1144, 120).includes(ORANGE)
      expect([orange(1), orange(2), orange(3)]).toEqual([true, true, false])
    },
    DELAI,
  )

  it(
    'la barre d’une pause est au Pierre, sur sa piste de Pierre clair',
    async () => {
      const rendu = await accepter(
        `<section class="k-page"><ol class="k-frise" data-total="10" style="margin: 0 68px"><li class="k-frise__etape k-frise__etape--pause" data-debut="0" data-duree="5"><span class="k-frise__quand">9\u00a0h\u00a030</span><span class="k-frise__contenu">Pause</span></li></ol></section>`,
      )
      const piste = lirePage(rendu).couleurs(820, 0, 390, 60)
      expect(piste).toContain(PIERRE)
      expect(piste).toContain('#ece9e5')
    },
    DELAI,
  )

  it(
    'les logos des Références se voient encore sur l’aplat, posés sur du papier',
    async () => {
      const references = `<ul class="k-references"><li class="k-references__client"><img class="k-references__logo" src="${image('#444444', 120, 40)}" alt="Logo factice" data-accord="2026-12"></li></ul>`
      const rendu = await accepter(
        `<section class="k-page"><div class="k-aplat">${references}</div></section>`,
      )
      const page = lirePage(rendu)
      expect(page.couleurs(0, 0, 400, 160)).toEqual(expect.arrayContaining(['#424242', PAPIER]))
    },
    DELAI,
  )
})

describe('les diapositives de la présentation commerciale', () => {
  const EQUIPE = `<section class="k-page" data-k-modele="diapositive-d-equipe"><header class="k-bandeau"><p class="k-surtitre">Notre histoire</p><h2>Des industriels et des développeurs, pas des convertis de la dernière heure</h2></header><div><p>Un récit court.</p></div><div class="k-equipe">${['Anne Roy', 'Lou Petit', 'Max Denis'].map(PERSONNE).join('')}${PIED('logo-blanc')}</div></section>`
  const CITATION = `<section class="k-page k-page--pierre k-panneau" data-k-modele="diapositive-en-une-phrase"><div class="k-panneau__cadre"><figure class="k-citation k-citation--affiche"><blockquote class="k-citation__texte"><p>«\u00a0Le rôle d'un cabinet, ce n'est pas de rendre votre entreprise plus complexe. C'est de la rendre plus libre.\u00a0»</p></blockquote><figcaption class="k-citation__source">Enguerrand Boulnois, fondateur</figcaption></figure></div><div class="k-panneau__contenu"><p class="k-surtitre">Nos engagements</p><h2>Trois engagements</h2><ul class="k-grille k-grille--liste"><li class="k-grille__cellule"><h3>Un prix ferme</h3><p>Avant de signer.</p></li></ul></div>${PIED('logo-encre')}</section>`
  const CLAVIER = `<section class="k-page k-panneau" data-k-modele="diapositive-en-aplat"><div class="k-panneau__cadre"><p class="k-surtitre">Format 2</p><h2>Vos équipes construisent, nous rendons ça solide</h2><p>Pour les entreprises dont les équipes développent déjà des outils avec l'IA, et qui doivent les faire tenir en production.</p><div data-k-clavier="partage"></div></div><div class="k-panneau__contenu"><h3>Un socle propre</h3><p>Hébergé chez vous ou en Europe.</p></div>${PIED()}</section>`
  const FORMAT = `<section class="k-page k-page--pierre" data-k-modele="diapositive-de-format"><div class="k-aplat"><div><p class="k-surtitre">Format 1</p><h2>Vos équipes apprennent à faire elles-mêmes</h2><p>Le dirigeant ouvre la voie.</p></div><div data-k-clavier="vos-equipes"></div></div><div class="k-feuilles--large"><div class="k-grille"><div class="k-grille__cellule"><h3>4\u00a0h\u00a030</h3><p>Gouvernance.</p></div></div></div>${PIED('logo-encre')}</section>`
  const ESCALIER = `<section class="k-page k-page--pierre" data-k-modele="diapositive-pleine-largeur"><header class="k-bandeau"><h2>Trois façons de travailler avec nous</h2></header>${COMPOSANTS['k-schema--escalier']}${PIED('logo-encre')}</section>`
  const DERNIERE = `<section class="k-page k-page--pierre" data-k-modele="derniere-page"><header class="k-bandeau"><h2>30\u00a0minutes pour savoir par où commencer chez vous</h2></header><ol class="k-etapes k-etapes--affiche"><li><strong class="k-etapes__titre">Échanger</strong> Vos process.</li></ol><div class="k-bandeau k-bandeau--conclusion"><address class="k-contact k-contact--grand k-contact--bandeau"><p><a href="mailto:contact@katalyx.fr">contact@katalyx.fr</a></p><p><a href="tel:+33484496980">04 84 49 69 80</a></p><p class="k-contact__role">Enguerrand Boulnois, fondateur</p><p class="k-contact__role">67 cours Mirabeau, 13100 Aix-en-Provence</p></address></div>${PIED('logo-encre')}</section>`

  it(
    'le numéro et le logo s’y posent sur un fond uni, au centième numéro (récit 15)',
    async () => {
      const cas: [string, string][] = [
        [EQUIPE, ENCRE],
        [CITATION, PIERRE],
        [CLAVIER, PAPIER],
        [FORMAT, PIERRE],
        [ESCALIER, PIERRE],
        [DERNIERE, PIERRE],
      ]
      const rendu = await accepter(
        cas.map(([corps]) => corps).join('\n'),
        'lecture',
        '<style>.k-pied--diapo { visibility: hidden; }</style>',
      )
      cas.forEach(([, fond], i) => {
        const vues = lirePage(rendu, i + 1).couleurs(1280 - 68 - 262, 658, 272, 40)
        // Seule l'ombre d'une feuille s'y fond, sans aucune forme : le Pierre à peine assombri.
        const ombre = cas[i]?.[0] === FORMAT || cas[i]?.[0] === ESCALIER
        if (ombre) expect(Math.max(...vues.map((c) => ecart(c, fond)))).toBeLessThan(40)
        else expect([i, vues]).toEqual([i, [fond]])
      })
    },
    DELAI,
  )

  it(
    'les portraits gardent leurs couleurs, 240 px de haut au moins, et rien ne les recouvre',
    async () => {
      const page = lirePage(await accepter(EQUIPE))
      expect(page.couleurs(700, 200, 570, 216)).toEqual(['#3a7bd5'])
    },
    DELAI,
  )

  it(
    'une photo de groupe garde ses trois visages dans son Disque, au-dessus du bord',
    async () => {
      const rendu = await accepter(
        `<section class="k-page k-page--pierre" data-k-modele="diapositive-d-ouverture"><div data-k-motif></div><figure class="k-disque k-disque--groupe"><img src="${image('#3a7bd5', 1280, 960)}" alt="Les associés de Katalyx"></figure><header class="k-couverture"><h1 class="k-couverture__titre">Un titre</h1></header>${PIED('logo-encre')}</section>`,
      )
      const page = lirePage(rendu)
      // Un groupe de trois visages, en haut de la photo : 470 px de large, à 50 px du bord haut.
      for (const [x, y] of [
        [780, 120],
        [1010, 60],
        [1210, 50],
        [1240, 200],
      ] as const)
        expect(page.couleur(x, y)).toBe('#3a7bd5')
      expect(page.couleurs(740, 0, 540, 720)).toEqual(expect.arrayContaining([PIERRE, '#3a7bd5']))
    },
    DELAI,
  )
})
