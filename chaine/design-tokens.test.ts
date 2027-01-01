// Seam 1 de la spec #23 : `pnpm design:tokens`. À partir d'une source DTCG copiée dans un dossier
// d'essai (la vraie, puis faussée exprès), on juge les fichiers produits et les contrôles qui
// refusent d'écrire. Le test de dérive, sur le dépôt lui-même, est dans `derive.test.ts`.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contraste } from './contraste.ts'
import { designTokens } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')

/** Un dépôt d'essai : la vraie source des jetons, sans doc, sans logos, sans polices. */
function essai(): string {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-usine-'))
  cpSync(join(DEPOT, 'tokens'), join(racine, 'tokens'), { recursive: true })
  return racine
}

const lire = (racine: string, chemin: string) => readFileSync(join(racine, chemin), 'utf8')
const ecrireFichier = (racine: string, chemin: string, contenu: string) => {
  mkdirSync(dirname(join(racine, chemin)), { recursive: true })
  writeFileSync(join(racine, chemin), contenu)
}

/** Modifie un fichier JSON de la source d'essai. */
function fausser(racine: string, fichier: string, modifier: (json: any) => void) {
  const chemin = join(racine, 'tokens', fichier)
  const json = JSON.parse(readFileSync(chemin, 'utf8'))
  modifier(json)
  writeFileSync(chemin, JSON.stringify(json))
}

const SORTIES = [
  'produit.css',
  'tailwind.css',
  'editorial.css',
  'editorial-web.css',
  'tailwind-editorial.css',
].map((f) => `packages/design/${f}`)

/**
 * Compile `tailwind.css` tel quel, comme la feuille unique d'un Support (récit 68) : `tailwindcss`
 * se résout vers le paquet installé, un chemin relatif vers le dossier de la feuille. Le `@source`
 * est retiré : les classes à produire sont données à `build`.
 */
async function compilerLePont(racine: string, pont = 'tailwind.css') {
  const { compile } = await import('tailwindcss')
  const tailwind = join(DEPOT, 'node_modules/tailwindcss')
  const dossier = join(racine, 'packages/design')
  const feuille = lire(racine, `packages/design/${pont}`).replace(/@source[^;]*;/, '')
  return compile(feuille, {
    base: dossier,
    loadStylesheet: async (id: string, depuis: string) => {
      const chemin = id.startsWith('tailwindcss')
        ? join(
            tailwind,
            id === 'tailwindcss' ? 'index.css' : `${id.slice('tailwindcss/'.length)}.css`,
          )
        : join(depuis, id)
      return { path: chemin, base: dirname(chemin), content: readFileSync(chemin, 'utf8') }
    },
  })
}

describe('pnpm design:tokens : les sorties', () => {
  it('écrit produit.css, tailwind.css et editorial.css dans le paquet', async () => {
    const racine = essai()
    const resultat = await designTokens(racine)
    expect(resultat.fautes).toEqual([])
    for (const chemin of SORTIES) expect(existsSync(join(racine, chemin))).toBe(true)
  })

  it('produit.css : les rôles en clair sous :root, en hex, jamais un primitif', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const racineClaire = /:root \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(racineClaire).toContain('--k-fond: #f8f5f4;')
    expect(racineClaire).toContain('--k-texte: #161110;')
    expect(racineClaire).toContain('--k-accent: #e85431;')
    expect(racineClaire).toContain('--k-sur-accent: #161110;')
    expect(racineClaire).toContain('--k-accent-texte: #b53a1c;')
    expect(racineClaire).toContain('--k-rayon: 4px;')
    expect(racineClaire).toContain('--k-police-texte: "Schibsted Grotesk";')
    expect(css).not.toMatch(/--k-couleur|--k-police\.|--k-dimension|oklch/)
  })

  it('produit.css : le sombre ne reprend que ce qui change, sous l’attribut et sous Système', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const attribut = /:root\[data-theme="sombre"\] \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(attribut).toContain('color-scheme: dark;')
    expect(attribut).toContain('--k-fond: #251f1d;')
    expect(attribut).toContain('--k-surface-relevee: #524b49;')
    expect(attribut).toContain('--k-accent-texte: #fb906a;')
    expect(attribut).toContain('--k-erreur: #e7809b;')
    // L'orange et l'aplat ne changent pas en sombre : ils ne sont pas réécrits.
    expect(attribut).not.toContain('--k-accent:')
    expect(attribut).not.toContain('--k-aplat:')
    const systeme =
      /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="clair"\]\) \{([^}]*)\}/.exec(
        css,
      )?.[1] ?? ''
    const net = (t: string) => t.replace(/\s+/g, ' ').trim()
    expect(net(systeme)).toBe(net(attribut))
  })

  it('produit.css : l’impression reste en clair quel que soit le thème', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const impression = /@media print \{([\s\S]*)\}\s*$/.exec(css)?.[1] ?? ''
    expect(impression).toContain('color-scheme: light;')
    expect(impression).toContain('--k-fond: #f8f5f4;')
    expect(impression).toContain('--k-accent-texte: #b53a1c;')
  })

  it('produit.css : l’ombre du flottant en clair, aucune en sombre (#26, ELE-1)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const racineClaire = /:root \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(racineClaire).toContain('--k-ombre-flottant: 0 2px 8px 0 rgba(22, 17, 16, 0.16);')
    const attribut = /:root\[data-theme="sombre"\] \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(attribut).toContain('--k-ombre-flottant: none;')
    expect(attribut).toContain('--k-focus: #fb906a;')
    expect(attribut).toContain('--k-selection: #3a221b;')
    expect(attribut).toContain('--k-trait-flottant: #6b6463;')
  })

  it('produit.css : en mouvement réduit, les durées moyenne et lente tombent à 0 (#26, MOU-3)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const racineClaire = /:root \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(racineClaire).toContain('--k-duree-rapide: 100ms;')
    expect(racineClaire).toContain('--k-duree-lente: 280ms;')
    expect(racineClaire).toContain('--k-courbe-entree: cubic-bezier(0.2, 0, 0, 1);')
    const reduit =
      /@media \(prefers-reduced-motion: reduce\) \{\s*:root \{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(reduit).toContain('--k-duree-moyenne: 0s;')
    expect(reduit).toContain('--k-duree-lente: 0s;')
    // Le fondu d'opacité de `duree.rapide` reste permis.
    expect(reduit).not.toContain('--k-duree-rapide')
  })

  it('editorial.css : les rôles d’Éditorial en clair seulement, sans mise en page', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/editorial.css')
    expect(css).toContain('--k-fond: #fdfcfc;')
    expect(css).toContain('--k-rayon: 0;')
    expect(css).not.toMatch(/sombre|dark|@page|--k-surface/)
  })

  it('tailwind.css : un pont @theme inline qui vide les namespaces par défaut et porte son @source', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/tailwind.css')
    expect(css).toContain('@source "./dist/react";')
    expect(css).toContain('@theme inline {')
    expect(css).toContain('--color-*: initial;')
    expect(css).toContain('--color-fond: var(--k-fond);')
    expect(css).toContain('--font-titre: var(--k-police-titre);')
    expect(css).not.toMatch(/@variant dark|#[0-9a-f]{6}/)
  })

  it('tailwind.css seul suffit : il importe Tailwind et les variables de Produit (récit 68)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = (await compilerLePont(racine)).build(['bg-fond', 'p-4'])
    // Le preflight de Tailwind, les variables de produit.css, en clair et en sombre, et le pont.
    expect(css).toContain('box-sizing: border-box')
    expect(css).toMatch(/:root \{[^}]*--k-fond: #f8f5f4;/)
    expect(css).toContain(':root[data-theme="sombre"]')
    expect(css).toMatch(/\.bg-fond \{\s*background-color: var\(--k-fond\)/)
    expect(css).toMatch(/\.p-4 \{\s*padding: var\(--k-espace-4\)/)
  })

  it('tailwind.css, compilé par Tailwind : bg-blue-500 ne produit rien, bg-fond suit la variable', async () => {
    const racine = essai()
    await designTokens(racine)
    const compilateur = await compilerLePont(racine)
    const css = compilateur.build([
      'bg-blue-500',
      'text-white',
      'bg-fond',
      'font-titre',
      'rounded-k',
      'shadow-flottant',
      'ease-entree',
      'shadow-lg',
    ])
    expect(css).not.toMatch(/\.bg-blue-500|\.text-white/)
    expect(css).toMatch(/\.bg-fond \{\s*background-color: var\(--k-fond\)/)
    expect(css).toMatch(/\.font-titre \{\s*font-family: var\(--k-police-titre\)/)
    expect(css).toMatch(/\.rounded-k \{\s*border-radius: var\(--k-rayon\)/)
    expect(css).toMatch(/\.shadow-flottant \{[^}]*var\(--k-ombre-flottant\)/)
    expect(css).toMatch(/\.ease-entree \{[^}]*var\(--k-courbe-entree\)/)
    expect(css).not.toMatch(/\.shadow-lg/)
  })

  it('tailwind.css, compilé : l’espacement, la typographie et la rotation de Produit (#31)', async () => {
    const racine = essai()
    await designTokens(racine)
    const compilateur = await compilerLePont(racine)
    const css = compilateur.build([
      'p-4',
      'm-0',
      'inset-y-0',
      'gap-9',
      'p-10',
      'h-controle',
      'h-ligne',
      'min-h-cible',
      'text-corps',
      'text-titre-1',
      'text-lg',
      'leading-corps',
      'font-demi-grasse',
      'font-medium',
      'tracking-titre',
      'bg-voile',
      'border-trait-controle',
      'bg-surface-flottante',
      'animate-tourner',
      'animate-spin',
    ])
    // L'échelle du Socle par son cran : `p-4` vaut 16 px, et rien n'existe au-delà du 9e cran.
    expect(css).toMatch(/\.p-4 \{\s*padding: var\(--k-espace-4\)/)
    expect(css).toMatch(/\.gap-9 \{\s*gap: var\(--k-espace-9\)/)
    expect(css).not.toMatch(/\.p-10/)
    // Le cran zéro existe : sans lui, `m-0`, `p-0`, `inset-0` ne produiraient rien.
    expect(css).toMatch(/\.m-0 \{\s*margin: 0px/)
    expect(css).toMatch(/\.inset-y-0 \{\s*inset-block: 0px/)
    expect(css).toMatch(/\.h-controle \{\s*height: var\(--k-hauteur-controle\)/)
    expect(css).toMatch(/\.h-ligne \{\s*height: var\(--k-hauteur-ligne\)/)
    expect(css).toMatch(/\.min-h-cible \{\s*min-height: var\(--k-cible-minimale\)/)
    expect(css).toMatch(/\.text-corps \{\s*font-size: var\(--k-taille-corps\)/)
    expect(css).toMatch(/\.text-titre-1 \{\s*font-size: var\(--k-taille-titre-1\)/)
    expect(css).not.toMatch(/\.text-lg|\.font-medium|\.animate-spin/)
    expect(css).toMatch(/\.leading-corps \{[^}]*line-height: var\(--k-interligne-corps\)/)
    expect(css).toMatch(/\.font-demi-grasse \{[^}]*font-weight: var\(--k-graisse-demi-grasse\)/)
    // Le crénage sort sans unité, comme dans la source et dans Éditorial : le pont le multiplie par 1em.
    expect(css).toMatch(
      /\.tracking-titre \{[^}]*letter-spacing: calc\(var\(--k-crenage-titre\) \* 1em\)/,
    )
    expect(css).toMatch(/\.bg-voile \{\s*background-color: var\(--k-voile\)/)
    expect(css).toMatch(/\.border-trait-controle \{\s*border-color: var\(--k-trait-controle\)/)
    expect(css).toMatch(/\.bg-surface-flottante \{/)
    expect(css).toMatch(/\.animate-tourner \{[^}]*animation:/)
    expect(css).toMatch(/@keyframes tourner/)

    // Les tailles de texte sortent en rem (WCAG 1.4.4), le crénage sans unité, l'espacement en px.
    const produit = lire(racine, 'packages/design/produit.css')
    expect(produit).toContain('--k-taille-corps: 0.8125rem;')
    expect(produit).toContain('--k-crenage-titre: -0.02;')
    expect(produit).toContain('--k-espace-4: 16px;')
    expect(produit).toContain('--k-interligne-corps: 1.45;')
    expect(produit).toContain('--k-graisse-demi-grasse: 600;')
  })

  it('tailwind.css, compilé : chaque taille de texte pose l’interligne de son rôle (#51)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = (await compilerLePont(racine)).build([
      'text-legende',
      'text-corps',
      'text-chapo',
      'text-titre-3',
      'text-titre-2',
      'text-titre-1',
      'text-chiffre',
    ])
    // La colonne « Interface dense » de la Fiche Typographie : une taille, son interligne.
    const attendus = {
      legende: 'corps',
      corps: 'corps',
      chapo: 'corps',
      'titre-3': 'sous-titre',
      'titre-2': 'titre',
      'titre-1': 'titre',
      chiffre: 'serre',
    }
    for (const [taille, interligne] of Object.entries(attendus))
      expect(css).toMatch(
        new RegExp(
          `\\.text-${taille} \\{[^}]*line-height: var\\(--tw-leading, var\\(--k-interligne-${interligne}\\)\\)`,
        ),
      )
  })

  it('produit.css : body prend le fond, le texte, la police et l’interligne de Produit (#44)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const base = /@layer base \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    const body = /\bbody \{([^}]*)\}/.exec(base)?.[1] ?? ''
    expect(body).toContain('background-color: var(--k-fond);')
    expect(body).toContain('color: var(--k-texte);')
    expect(body).toContain('font-family: var(--k-police-texte);')
    expect(body).toContain('line-height: var(--k-interligne-corps);')
  })

  it('produit.css : un bloc sous data-theme reprend le thème demandé, au milieu de l’autre (#52)', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, 'packages/design/produit.css')
    const net = (t: string) => t.replace(/\s+/g, ' ').trim()
    const bloc = (selecteur: string) =>
      net(new RegExp(`\\n${selecteur} \\{([^}]*)\\}`).exec(css)?.[1] ?? '')
    const sombre = net(/:root\[data-theme="sombre"\] \{([^}]*)\}/.exec(css)?.[1] ?? '')
    expect(bloc('\\[data-theme="sombre"\\]:not\\(:root\\)')).toBe(sombre)
    const clair = bloc('\\[data-theme="clair"\\]:not\\(:root\\)')
    expect(clair).toContain('color-scheme: light;')
    expect(clair).toContain('--k-fond: #f8f5f4;')
    expect(clair).toContain('--k-accent-texte: #b53a1c;')
    // Le texte hérité est calculé dans le thème de la page : le bloc le repose dans le sien.
    const base = /@layer base \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    expect(net(base)).toContain('[data-theme]:not(:root) { color: var(--k-texte); }')
    // À l'impression, un bloc sombre repasse en clair.
    const impression = /@media print \{([\s\S]*)\}\s*$/.exec(css)?.[1] ?? ''
    expect(impression).toContain('[data-theme="sombre"]:not(:root)')
  })

  it('n’émet jamais la permutation (Éditorial, sombre)', async () => {
    const racine = essai()
    await designTokens(racine)
    // Les valeurs sombres de Produit n'atteignent jamais la feuille d'Éditorial.
    const editorial = lire(racine, 'packages/design/editorial.css')
    for (const sombre of ['#251f1d', '#38312f', '#fb906a', '#e7809b', '#79c685'])
      expect(editorial).not.toContain(sombre)
  })
})

/** Les deux feuilles d'Éditorial qui portent ses rôles, et celles de Produit, qui n'en ont aucun. */
const DES_DOCUMENTS = 'packages/design/editorial.css'
const DU_WEB = 'packages/design/editorial-web.css'
const DE_PRODUIT = ['packages/design/produit.css', 'packages/design/tailwind.css']

describe('les moyens de la direction D (#141, #142, #149, ADR 0021, 0023)', () => {
  it('sortent dans la feuille des documents et dans celle du web, jamais dans celles de Produit', async () => {
    const racine = essai()
    expect((await designTokens(racine)).fautes).toEqual([])
    for (const feuille of [DES_DOCUMENTS, DU_WEB])
      for (const ligne of [
        '--k-fond-pierre: #d3cec7;',
        '--k-fond-pierre-clair: #ece9e5;',
        '--k-sur-pierre-secondaire: #524b49;',
        '--k-ombre-recouvrement: 0 18px 40px 0 rgba(22, 17, 16, 0.22), 0 3px 8px 0 rgba(22, 17, 16, 0.15);',
        '--k-pente: 32.2deg;',
      ])
        expect(lire(racine, feuille), feuille).toContain(ligne)
    for (const feuille of DE_PRODUIT)
      expect(lire(racine, feuille), feuille).not.toMatch(
        /pierre|#d3cec7|#ece9e5|recouvrement|pente/,
      )
  })

  it('laissent aux seuls documents leur échelle, leur crénage et leur Encadré « attention »', async () => {
    const racine = essai()
    await designTokens(racine)
    // L'Encadré « attention » d'un document passe sur l'aplat (#144).
    expect(lire(racine, DES_DOCUMENTS)).toContain('--k-sur-aplat-attention: #f0b464;')
    for (const feuille of SORTIES.filter((f) => f !== DES_DOCUMENTS))
      expect(lire(racine, feuille), feuille).not.toMatch(
        /sur-aplat-attention|crenage-document|taille-intercalaire|taille-phrase/,
      )
  })

  it('tiennent leurs seuils sur le web, texte et anneau de focus compris', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = lire(racine, DU_WEB)
    const role = (nom: string) => {
      const valeur = new RegExp(`--k-${nom}: (#[0-9a-f]{6});`).exec(css)?.[1]
      expect(valeur, nom).toBeDefined()
      return valeur as string
    }
    for (const [dessus, fond, seuil] of [
      ['texte', 'fond-pierre', 4.5],
      ['sur-pierre-secondaire', 'fond-pierre', 4.5],
      ['texte', 'fond-pierre-clair', 4.5],
      ['texte-secondaire', 'fond-pierre-clair', 4.5],
      ['accent', 'fond-pierre-clair', 3],
      ['focus', 'fond-pierre-clair', 3],
      // L'anneau : orange sur le papier et sur l'encre, à l'encre sur Pierre et sur l'orange.
      ['focus', 'fond', 3],
      ['focus', 'aplat', 3],
      ['texte', 'fond-pierre', 3],
      ['sur-accent', 'accent', 4.5],
    ] as const)
      expect(contraste(role(dessus), [role(fond)]), `${dessus} sur ${fond}`).toBeGreaterThanOrEqual(
        seuil,
      )
  })
})

describe('tailwind-editorial.css : le pont d’un Support Éditorial web (#109)', () => {
  /**
   * Les rôles d'Éditorial qu'aucun utilitaire ne porte : ceux de l'impression et de la diapositive,
   * et la durée, que Tailwind n'a pas en thème (Produit ne l'expose pas non plus).
   */
  const HORS_DU_PONT =
    /^(taille-.*-(a4|diapo|diapo-lecture|ecran)|marge-page|epaisseur-.*|logo-largeur|focus-(epaisseur|decalage)|duree-.*)$/

  it('expose chaque rôle Éditorial, sauf ceux de l’impression et de la diapositive', async () => {
    const racine = essai()
    await designTokens(racine)
    const pont = lire(racine, 'packages/design/tailwind-editorial.css')
    const roles = [
      ...lire(racine, 'packages/design/editorial-web.css').matchAll(/^\s+--k-([a-z0-9-]+):/gm),
    ].map((m) => m[1] as string)
    expect(roles.length).toBeGreaterThan(40)
    const absents = roles.filter((r) => !HORS_DU_PONT.test(r) && !pont.includes(`var(--k-${r})`))
    expect(absents).toEqual([])
    // Ni rendu d'impression, ni rôle de Produit.
    expect(pont).not.toMatch(/--k-taille-[a-z0-9-]+-(a4|diapo|diapo-lecture|ecran)\)/)
    expect(pont).toContain('@import "./editorial-web.css";')
    expect(pont).not.toContain('produit.css')
  })

  it('compilé : les noms du pont Produit, l’échelle web, l’intervalle de section et les crans', async () => {
    const racine = essai()
    await designTokens(racine)
    const css = (await compilerLePont(racine, 'tailwind-editorial.css')).build([
      'bg-fond',
      'bg-aplat',
      'text-sur-aplat',
      'bg-fond-discret',
      'text-texte',
      'rounded-k',
      'font-titre',
      'font-extra-grasse',
      'text-corps',
      'text-titre-1',
      'text-chiffre',
      'text-cellule',
      'leading-ample',
      'tracking-affiche',
      'p-5',
      'p-10',
      'py-section',
      'py-section-ample',
      'outline-focus',
      'bg-fond-pierre',
      'bg-fond-pierre-clair',
      'text-sur-pierre-secondaire',
      'shadow-recouvrement',
      '-skew-x-pente',
      'rounded-full',
      'bg-blue-500',
      'text-5xl',
      'rounded-lg',
    ])
    expect(css).toMatch(/\.bg-aplat \{\s*background-color: var\(--k-aplat\)/)
    expect(css).toMatch(/\.bg-fond-discret \{/)
    expect(css).toMatch(/\.rounded-k \{\s*border-radius: var\(--k-rayon\)/)
    expect(css).toMatch(/\.font-extra-grasse \{[^}]*font-weight: var\(--k-graisse-extra-grasse\)/)
    // Le texte courant prend le nom de Produit : `text-corps`.
    expect(css).toMatch(
      /\.text-corps \{\s*font-size: var\(--k-taille-texte-web\);\s*line-height: var\(--tw-leading, var\(--k-interligne-corps\)\)/,
    )
    expect(css).toMatch(
      /\.text-titre-1 \{\s*font-size: var\(--k-taille-titre-1-web\);\s*line-height: var\(--tw-leading, var\(--k-interligne-serre\)\)/,
    )
    expect(css).toMatch(/\.text-chiffre \{\s*font-size: var\(--k-taille-chiffre-web\)/)
    expect(css).toMatch(/\.text-cellule \{\s*font-size: var\(--k-taille-cellule-web\)/)
    expect(css).toMatch(/\.tracking-affiche \{[^}]*calc\(var\(--k-crenage-affiche\) \* 1em\)/)
    // L'espacement par cran, comme en Produit : `p-10` ne produit rien.
    expect(css).toMatch(/\.p-5 \{\s*padding: var\(--k-espace-5\)/)
    expect(css).not.toMatch(/\.p-10/)
    expect(css).toMatch(/\.py-section \{\s*padding-block: var\(--k-intervalle-section\)/)
    expect(css).toMatch(
      /\.py-section-ample \{\s*padding-block: var\(--k-intervalle-section-ample\)/,
    )
    expect(css).toMatch(/\.outline-focus \{\s*outline-color: var\(--k-focus\)/)
    // Les moyens de la direction D (#149).
    expect(css).toMatch(/\.bg-fond-pierre \{\s*background-color: var\(--k-fond-pierre\)/)
    expect(css).toMatch(
      /\.bg-fond-pierre-clair \{\s*background-color: var\(--k-fond-pierre-clair\)/,
    )
    expect(css).toMatch(/\.text-sur-pierre-secondaire \{\s*color: var\(--k-sur-pierre-secondaire\)/)
    expect(css).toMatch(/\.shadow-recouvrement \{[^}]*var\(--k-ombre-recouvrement\)/)
    expect(css).toMatch(/\.-skew-x-pente \{[^}]*skewX\(calc\(var\(--k-pente\) \* -1\)\)/)
    expect(css).toMatch(/\.rounded-full \{/)
    expect(css).not.toMatch(/\.bg-blue-500|\.text-5xl|\.rounded-lg/)
  })
})

describe('pnpm design:tokens : les contrôles refusent d’écrire', () => {
  async function refuse(racine: string, faute: RegExp) {
    const resultat = await designTokens(racine)
    expect(resultat.fautes.join('\n')).toMatch(faute)
    expect(resultat.ecrits).toEqual([])
    for (const chemin of SORTIES) expect(existsSync(join(racine, chemin))).toBe(false)
  }

  it('un nom hors du français ASCII en kebab-case', async () => {
    const racine = essai()
    fausser(racine, 'produit.tokens.json', (j) => {
      j.texteFort = j.texte
    })
    await refuse(racine, /texteFort : nom hors du français ASCII en kebab-case/)
  })

  it('un rôle sans $description, sans usage ou sans eviter', async () => {
    const racine = essai()
    fausser(racine, 'editorial.tokens.json', (j) => {
      delete j.fond.$description
      delete j.texte.$extensions['fr.katalyx.design'].eviter
    })
    await refuse(racine, /fond : \$description absente[\s\S]*texte : eviter absent/)
  })

  it('un rôle fluide qui ne va pas d’un primitif du Socle à un autre (#109)', async () => {
    const racine = essai()
    fausser(racine, 'editorial.tokens.json', (j) => {
      j['taille-titre-1-web'].$extensions['fr.katalyx.design'].fluide = 'taille-titre-1-ecran'
      j['taille-titre-2-web'].$value = { value: 60, unit: 'px' }
    })
    await refuse(
      racine,
      /taille-titre-2-web : un rôle fluide va d’un primitif[\s\S]*taille-titre-1-web : un rôle fluide va d’un primitif/,
    )
  })

  it('un rôle fluide dont les bornes ne sont pas deux dimensions en px, croissantes (#109)', async () => {
    const racine = essai()
    fausser(racine, 'editorial.tokens.json', (j) => {
      j['taille-titre-1-web'].$extensions['fr.katalyx.design'].fluide = 'couleur.orange.aplat'
      j['taille-titre-2-web'].$extensions['fr.katalyx.design'].fluide = 'dimension.taille-texte-12'
    })
    await refuse(
      racine,
      /taille-titre-2-web : un rôle fluide va d’une dimension en px[\s\S]*taille-titre-1-web : un rôle fluide va d’une dimension en px/,
    )
  })

  it('une couleur hors sRGB ou sans hex', async () => {
    const racine = essai()
    fausser(racine, 'socle.tokens.json', (j) => {
      delete j.couleur.orange.aplat.$value.hex
    })
    await refuse(racine, /couleur\.orange\.aplat : couleur hors sRGB ou sans hex/)
  })

  it('un rôle de couleur de Produit sans valeur sombre écrite à la main', async () => {
    const racine = essai()
    fausser(racine, 'produit-sombre.tokens.json', (j) => {
      delete j.surface
    })
    await refuse(racine, /surface : sans valeur sombre dans produit-sombre\.tokens\.json/)
  })

  it('une paire de contraste sous son seuil, dans le thème fautif', async () => {
    const racine = essai()
    fausser(racine, 'produit-sombre.tokens.json', (j) => {
      j['texte-secondaire'].$value = '{couleur.neutre.600}'
    })
    await refuse(racine, /texte-secondaire sur surface \(sombre, produit\) : [\d.]+:1 sous 4\.5:1/)
  })

  it('une paire interdite sur Pierre, dès qu’un rôle la déclare (#141)', async () => {
    for (const [role, min, ratio] of [
      ['texte-secondaire', 4.5, '3.70'],
      ['accent', 3, '2.34'],
    ] as const) {
      const racine = essai()
      fausser(racine, 'editorial.tokens.json', (j) => {
        j[role].$extensions['fr.katalyx.design'].contraste.push({ sur: 'fond-pierre', min })
      })
      await refuse(
        racine,
        new RegExp(`${role} sur fond-pierre \\(clair, editorial\\) : ${ratio}:1 sous ${min}:1`),
      )
    }
  })

  it('un rôle de couleur sans paires de contraste déclarées', async () => {
    const racine = essai()
    fausser(racine, 'editorial.tokens.json', (j) => {
      delete j.trait.$extensions['fr.katalyx.design'].contraste
    })
    await refuse(racine, /trait : paires de contraste non déclarées/)
  })

  it('une valeur sombre pour un jeton d’Éditorial : la permutation est exclue', async () => {
    const racine = essai()
    fausser(racine, 'editorial.tokens.json', (j) => {
      j['texte-editorial'] = j.texte
    })
    fausser(racine, 'produit-sombre.tokens.json', (j) => {
      j['texte-editorial'] = { $value: '{couleur.neutre.50}' }
    })
    await refuse(
      racine,
      /texte-editorial : valeur sombre d’un jeton d’Éditorial, permutation exclue/,
    )
  })

  it('un primitif noir ou blanc pur dans la source', async () => {
    const racine = essai()
    fausser(racine, 'socle.tokens.json', (j) => {
      j.couleur.neutre['0'].$value = {
        colorSpace: 'srgb',
        components: [1, 1, 1],
        alpha: 1,
        hex: '#ffffff',
      }
    })
    await refuse(racine, /couleur\.neutre\.0 : noir ou blanc purs \(noir-ou-blanc-purs\)/)
  })

  it('une Fiche qui nomme un jeton absent de la source', async () => {
    const racine = essai()
    ecrireFichier(
      racine,
      'docs/design-system/socle/fondations/couleur.md',
      '<!-- jetons:debut neutres -->\n| Jeton | Valeur |\n|---|---|\n| `couleur.neutre.25` | ? |\n<!-- jetons:fin -->\n',
    )
    await refuse(
      racine,
      /couleur\.md : neutres : `couleur\.neutre\.25` n’est pas un jeton de la source/,
    )
  })
})

describe('pnpm design:tokens : la doc', () => {
  it('réécrit les colonnes de valeurs entre les balises, sans toucher au texte rédigé', async () => {
    const racine = essai()
    const fiche = [
      '# Couleur',
      '',
      'Valeur hors balises : `#000000`.',
      '',
      '<!-- jetons:debut roles -->',
      '| Jeton | Clair | Sombre | Usage |',
      '|---|---|---|---|',
      '| `texte` | ? | ? | texte courant, rédigé |',
      '<!-- jetons:fin -->',
      '',
    ].join('\n')
    ecrireFichier(racine, 'docs/design-system/produit/fondations/couleur.md', fiche)
    ecrireFichier(
      racine,
      'docs/design-system/socle/fondations/rayon.md',
      '<!-- jetons:debut rayons -->\n| Jeton | Valeur |\n|---|---|\n| `dimension.rayon-petit` | ? |\n<!-- jetons:fin -->\n',
    )
    await designTokens(racine)
    expect(lire(racine, 'docs/design-system/produit/fondations/couleur.md')).toBe(
      fiche.replace('| `texte` | ? | ? |', '| `texte` | `#161110` | `#f8f5f4` |'),
    )
    expect(lire(racine, 'docs/design-system/socle/fondations/rayon.md')).toContain(
      '| `dimension.rayon-petit` | 4 px |',
    )
  })

  it('une Fiche du Socle nomme les primitifs de toutes les Fondations, qui ne sortent jamais en variable', async () => {
    const racine = essai()
    const lignes = [
      'duree.rapide',
      'courbe.entree',
      'graisse.normale',
      'interligne.corps',
      'ombre.flottant',
    ]
    ecrireFichier(
      racine,
      'docs/design-system/socle/fondations/mouvement.md',
      `<!-- jetons:debut divers -->\n| Jeton | Valeur |\n|---|---|\n${lignes.map((n) => `| \`${n}\` | ? |`).join('\n')}\n<!-- jetons:fin -->\n`,
    )
    expect((await designTokens(racine)).fautes).toEqual([])
    const fiche = lire(racine, 'docs/design-system/socle/fondations/mouvement.md')
    expect(fiche).toContain('| `duree.rapide` | 100 ms |')
    expect(fiche).toContain('| `courbe.entree` | `cubic-bezier(0.2, 0, 0, 1)` |')
    expect(fiche).toContain('| `graisse.normale` | 400 |')
    expect(fiche).toContain('| `interligne.corps` | 1.45 |')
    expect(fiche).toContain('| `ombre.flottant` | `0 2px 8px 0 rgba(22, 17, 16, 0.16)` |')
    for (const sortie of SORTIES)
      expect(lire(racine, sortie)).not.toMatch(/--k-(duree|courbe|graisse|interligne|ombre)\./)
  })

  it('calcule les ratios d’un tableau de paires de contraste, et dit si la paire tient son seuil', async () => {
    const racine = essai()
    const fiche = [
      '<!-- jetons:debut contraste -->',
      '| Jeton | Sur | Seuil | Ratio | Tient | Emploi |',
      '|---|---|---|---|---|---|',
      '| `couleur.orange.texte-sombre` | `couleur.neutre.900` | 4,5:1 | ? | ? | texte orange sur le fond sombre |',
      '| `couleur.orange.texte-sombre` | `couleur.neutre.700` | 4,5:1 | ? | ? | rédigé |',
      '| `couleur.orange.aplat` | `couleur.neutre.0` | 3:1 | ? | ? | rédigé |',
      '<!-- jetons:fin -->',
      '',
    ].join('\n')
    ecrireFichier(racine, 'docs/design-system/socle/fondations/couleur.md', fiche)
    expect((await designTokens(racine)).fautes).toEqual([])
    const ecrite = lire(racine, 'docs/design-system/socle/fondations/couleur.md')
    // Ratios calculés à part (WCAG 2), tronqués au centième : jamais arrondis vers le haut.
    expect(ecrite).toContain(
      '| `couleur.orange.texte-sombre` | `couleur.neutre.900` | 4,5:1 | 7,19:1 | oui | texte orange sur le fond sombre |',
    )
    expect(ecrite).toContain(
      '| `couleur.orange.texte-sombre` | `couleur.neutre.700` | 4,5:1 | 3,77:1 | non | rédigé |',
    )
    expect(ecrite).toContain(
      '| `couleur.orange.aplat` | `couleur.neutre.0` | 3:1 | 3,57:1 | oui | rédigé |',
    )
  })

  it('une paire de contraste sur un jeton inconnu, ou sans seuil lisible', async () => {
    const racine = essai()
    ecrireFichier(
      racine,
      'docs/design-system/socle/fondations/couleur.md',
      '<!-- jetons:debut contraste -->\n| Jeton | Sur | Seuil | Ratio | Tient |\n|---|---|---|---|---|\n| `couleur.neutre.950` | `couleur.neutre.25` | 4,5:1 | ? | ? |\n| `couleur.neutre.950` | `couleur.neutre.0` | beaucoup | ? | ? |\n<!-- jetons:fin -->\n',
    )
    const { fautes, ecrits } = await designTokens(racine)
    expect(fautes.join('\n')).toMatch(
      /contraste : `couleur\.neutre\.25` n’est pas un jeton de la source/,
    )
    expect(fautes.join('\n')).toMatch(/contraste : seuil « beaucoup » illisible/)
    expect(ecrits).toEqual([])
  })

  it('copie la doc dans le skill design-system, et retire ce qui n’y est plus', async () => {
    const racine = essai()
    ecrireFichier(racine, 'docs/design-system/socle/regles.md', '# Règles du Socle\n')
    ecrireFichier(racine, 'skills/design-system/doc/ancienne.md', 'retirée\n')
    ecrireFichier(racine, 'skills/design-system/SKILL.md', '---\nname: design-system\n---\n')
    await designTokens(racine)
    expect(lire(racine, 'skills/design-system/doc/socle/regles.md')).toBe('# Règles du Socle\n')
    expect(existsSync(join(racine, 'skills/design-system/doc/ancienne.md'))).toBe(false)
    expect(lire(racine, 'skills/design-system/SKILL.md')).toContain('name: design-system')
  })

  it('ne plante pas sans doc ni skill', async () => {
    const racine = essai()
    const resultat = await designTokens(racine)
    expect(resultat.fautes).toEqual([])
    expect(existsSync(join(racine, 'skills'))).toBe(false)
  })
})

describe('pnpm design:tokens : les logos déclinés', () => {
  it('écrit les SVG déclinés, aux identifiants internes uniques, et le PNG des e-mails sur papier', async () => {
    const racine = essai()
    cpSync(join(DEPOT, 'assets/logos'), join(racine, 'assets/logos'), { recursive: true })
    await designTokens(racine)
    const noir = lire(racine, 'packages/design/logos/symbole-noir.svg')
    const blanc = lire(racine, 'packages/design/logos/symbole-blanc.svg')
    const ids = (svg: string) => [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1])
    expect(ids(noir)).not.toEqual([])
    expect(ids(noir).filter((id) => ids(blanc).includes(id))).toEqual([])
    for (const id of ids(noir)) expect(noir).toContain(`url(#${id})`)
    // Le logo tout encre (#141) : le dessin du logo noir, d'une seule couleur.
    const encre = lire(racine, 'packages/design/logos/logo-encre.svg')
    expect(new Set([...encre.matchAll(/fill="(#[^"]+)"/g)].map((m) => m[1]))).toEqual(
      new Set(['#1B1B1E']),
    )
    const traces = (svg: string) => [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
    expect(traces(encre)).toEqual(traces(lire(racine, 'packages/design/logos/logo-noir.svg')))
    const png = readFileSync(join(racine, 'packages/design/logos/logo-email.png'))
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    // Largeur 320 px (affiché à 160 px, au-dessus du minimum de 140 px), sans transparence.
    expect(png.readUInt32BE(16)).toBe(320)
    expect(png[25]).toBe(2)
  })
})
