// Seam 4 de la spec #23, côté Composants (#28) : un document assemblé avec les classes `k-` reçoit
// de `katalyx-doc` la feuille des Composants, leur JavaScript d'interactivité et les logos, sans
// réseau. On juge le HTML livré tel qu'un lecteur l'ouvre : à l'écran, puis à l'impression, où
// l'interactivité se dégrade (récit 46, ADR 0016).
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Browser, chromium, type Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { rendre } from './rendre.ts'

const DELAI = 60_000

function documentDEssai(corps: string, { format = '', tete = '' } = {}) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-composants-'))
  const chemin = join(dossier, 'doc.html')
  writeFileSync(
    chemin,
    `<!doctype html>
<html lang="fr"${format ? ` data-k-format="${format}"` : ''}>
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
  <li class="k-frise__etape" id="a" data-debut="0" data-duree="30"><span class="k-frise__quand">9 h 00</span><span class="k-frise__contenu">Une demi-heure</span></li>
  <li class="k-frise__etape" id="b" data-debut="30" data-duree="90"><span class="k-frise__quand">9 h 30</span><span class="k-frise__contenu">Une heure et demie</span></li>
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
