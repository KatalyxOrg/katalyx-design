// Seam 5 de la spec #23 : la commande `katalyx-design`. `init` puis `verifier` sont lancés sur des
// Supports factices (des dépôts Git d'essai) : fichiers écrits et idempotence, infractions
// détectées pour chaque règle du premier lot (une fixture qui échoue et une qui passe par règle,
// dans `fixtures/<règle>/`), Cliquet, Levées, accord du skill et du paquet, et les deux hooks.
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { verifierAccord } from './accord.ts'
import { MOTIF_DE_TOAST, REGLES_DE_TEXTE, reglesRevelees } from './fonctions-de-texte.ts'
import { plugins } from './niveaux.ts'

const BIN = join(import.meta.dirname, 'bin.ts')
const FIXTURES = join(import.meta.dirname, 'fixtures')
/** Les exemples des Modèles de Produit (`planches/demonstration/`), que les Supports recopient. */
const DEMONSTRATION = join(import.meta.dirname, '../../../../planches/demonstration')
const PAQUET = join(import.meta.dirname, '../../package.json')
const VERSION = (JSON.parse(readFileSync(PAQUET, 'utf8')) as { version: string }).version

/** Le premier lot de l'ADR 0015 : treize règles. */
const PREMIER_LOT = [
  'bouton-icone-sans-nom',
  'classname-orange',
  'classname-visuel',
  'couleur-en-dur',
  'degrade-ou-halo',
  'emoji-comme-icone',
  'exclamation',
  'icone-sur-pastille',
  'mots-creux',
  'orange-en-statut',
  'police-hors-design-system',
  'rayon-en-dur',
  'typographie-francaise',
]
/** Les règles lint entrées après le premier lot. */
const APRES_LE_PREMIER_LOT = ['element-deprecie', 'point-median']
/** Toutes les règles lint, dans l'ordre où `init` les écrit. */
const REGLES_LINT = [...PREMIER_LOT, ...APRES_LE_PREMIER_LOT].sort()
/** Celles de `produit/regles.md`, qu'un Support Éditorial n'active pas. */
const REGLES_DE_PRODUIT = ['classname-orange', 'classname-visuel', 'element-deprecie']

const supports: string[] = []
afterAll(() => {
  for (const s of supports) rmSync(s, { recursive: true, force: true })
})

const git = (racine: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

function ecrire(racine: string, chemin: string, contenu: string) {
  mkdirSync(dirname(join(racine, chemin)), { recursive: true })
  writeFileSync(join(racine, chemin), contenu)
}

/** Un Support factice : un dépôt Git sur `main`, son package.json et le skill à la bonne version. */
function support(fichiers: Record<string, string> = {}): string {
  const racine = mkdtempSync(join(tmpdir(), 'katalyx-support-'))
  supports.push(racine)
  git(racine, 'init', '-q', '-b', 'main')
  git(racine, 'config', 'user.email', 'essai@exemple.fr')
  git(racine, 'config', 'user.name', 'Essai')
  ecrire(
    racine,
    'package.json',
    `${JSON.stringify({ name: 'support', scripts: { dev: 'next dev' } }, null, 2)}\n`,
  )
  ecrire(
    racine,
    'skills-lock.json',
    JSON.stringify({
      version: 2,
      skills: {
        'design-system': {
          source: 'KatalyxOrg/katalyx-design',
          ref: `v${VERSION}`,
          sourceType: 'github',
          skillPath: 'skills/design-system/SKILL.md',
          computedHash: 'abc',
        },
      },
    }),
  )
  for (const [chemin, contenu] of Object.entries(fichiers)) ecrire(racine, chemin, contenu)
  return racine
}

function commiter(racine: string, message = 'essai') {
  git(racine, 'add', '-A')
  git(racine, 'commit', '-q', '-m', message)
}

interface Resultat {
  code: number | null
  sortie: string
  stdout: string
}

function lancer(racine: string, args: string[], entree?: string): Resultat {
  const r = spawnSync(process.execPath, [BIN, ...args], {
    cwd: racine,
    encoding: 'utf8',
    input: entree,
    env: { ...process.env, CLAUDE_PROJECT_DIR: racine, KATALYX_DESIGN_BASE: '' },
  })
  return { code: r.status, sortie: `${r.stdout}${r.stderr}`, stdout: r.stdout }
}

/** Comme `lancer`, sans bloquer le fil : plusieurs commandes peuvent tourner ensemble. */
function lancerEnFond(racine: string, args: string[]): Promise<Resultat> {
  return new Promise((resoudre, rejeter) => {
    const enfant = spawn(process.execPath, [BIN, ...args], {
      cwd: racine,
      env: { ...process.env, CLAUDE_PROJECT_DIR: racine, KATALYX_DESIGN_BASE: '' },
    })
    let stdout = ''
    let stderr = ''
    enfant.stdout.setEncoding('utf8').on('data', (d: string) => {
      stdout += d
    })
    enfant.stderr.setEncoding('utf8').on('data', (d: string) => {
      stderr += d
    })
    enfant.on('error', rejeter)
    enfant.on('close', (code) => resoudre({ code, sortie: `${stdout}${stderr}`, stdout }))
  })
}

/** Un Support initialisé, avec ses fichiers commités sur `main`. */
function supportInitialise(declinaison: string, fichiers: Record<string, string> = {}): string {
  const racine = support(fichiers)
  expect(lancer(racine, ['init', '--declinaison', declinaison]).code).toBe(0)
  commiter(racine)
  return racine
}

/** Les infractions d'une sortie de `verifier`, par fichier : « fichier:ligne  règle : message ». */
function infractions(sortie: string): Map<string, string[]> {
  const parFichier = new Map<string, string[]>()
  for (const [, fichier = '', regle = ''] of sortie.matchAll(/^ {2}(\S+):\d+ {2}([a-z0-9-]+) : /gm))
    parFichier.set(fichier, [...(parFichier.get(fichier) ?? []), regle])
  return parFichier
}

const configuration = (racine: string) =>
  JSON.parse(readFileSync(join(racine, 'katalyx-design.json'), 'utf8')) as {
    declinaison: string
    hors?: string[]
    fonctionsDeTexte?: string[]
    fonctionsDeCitation?: string[]
    regles: string[]
    cliquet: Record<string, Record<string, number>>
  }

describe('katalyx-design init', () => {
  it('écrit le script design:check, les deux hooks et katalyx-design.json', () => {
    const racine = support()
    const r = lancer(racine, ['init', '--declinaison', 'produit'])
    expect(r.code, r.sortie).toBe(0)
    const paquet = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'))
    expect(paquet.scripts).toEqual({ dev: 'next dev', 'design:check': 'katalyx-design verifier' })
    const settings = JSON.parse(readFileSync(join(racine, '.claude/settings.json'), 'utf8'))
    expect(settings.hooks.PostToolUse).toHaveLength(1)
    expect(settings.hooks.PostToolUse[0].matcher).toBe('Edit|Write|MultiEdit')
    expect(settings.hooks.PostToolUse[0].hooks[0].command).toMatch(
      /node_modules\/@katalyx\/design\/dist\/garde-fous\/bin\.js" hook post-tool-use$/,
    )
    expect(settings.hooks.Stop[0].hooks[0].command).toMatch(/bin\.js" hook stop$/)
    expect(configuration(racine)).toEqual({
      declinaison: 'produit',
      regles: REGLES_LINT,
      cliquet: {},
    })
  })

  it('n’active pas les règles de Produit dans un Support Éditorial', () => {
    const racine = support()
    lancer(racine, ['init', '--declinaison', 'editorial'])
    expect(configuration(racine).regles).toEqual(
      REGLES_LINT.filter((r) => !REGLES_DE_PRODUIT.includes(r)),
    )
  })

  it('est idempotent, garde les hooks du Support et le Cliquet', () => {
    const racine = support({
      '.claude/settings.json': JSON.stringify(
        {
          permissions: { allow: ['Bash(npm test)'] },
          hooks: {
            PostToolUse: [{ matcher: 'Write', hooks: [{ type: 'command', command: 'prettier' }] }],
          },
        },
        null,
        2,
      ),
    })
    lancer(racine, ['init', '--declinaison', 'produit'])
    const cliquet = { 'src/a.tsx': { 'couleur-en-dur': 2 } }
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), cliquet }),
    )
    lancer(racine, ['init', '--declinaison', 'produit'])
    const lire = () =>
      ['package.json', '.claude/settings.json', 'katalyx-design.json'].map((f) =>
        readFileSync(join(racine, f), 'utf8'),
      )
    const premier = lire()
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(lire()).toEqual(premier)
    const settings = JSON.parse(premier[1] ?? '')
    expect(settings.permissions).toEqual({ allow: ['Bash(npm test)'] })
    expect(
      settings.hooks.PostToolUse.map((g: { hooks: { command: string }[] }) => g.hooks[0]?.command),
    ).toEqual(['prettier', expect.stringMatching(/hook post-tool-use$/)])
    expect(configuration(racine).cliquet).toEqual(cliquet)
  })

  it('refuse une Déclinaison absente ou inconnue', () => {
    const racine = support()
    expect(lancer(racine, ['init']).code).toBe(1)
    expect(lancer(racine, ['init', '--declinaison', 'socle']).sortie).toContain(
      'usage : katalyx-design init --declinaison <editorial|produit>',
    )
  })
})

describe('katalyx-design verifier : le premier lot de règles', () => {
  let parFichier = new Map<string, string[]>()
  let editorial = new Map<string, string[]>()
  let sortie = ''

  // Deux Supports jugés en parallèle, sans bloquer le fil de Vitest : sous une machine chargée, les
  // deux Biome à la suite ont déjà dépassé 60 s. Le délai garde une large marge.
  beforeAll(async () => {
    const juger = async (declinaison: string) => {
      const racine = support()
      cpSync(FIXTURES, join(racine, 'fixtures'), { recursive: true })
      expect((await lancerEnFond(racine, ['init', '--declinaison', declinaison])).code).toBe(0)
      return lancerEnFond(racine, ['verifier'])
    }
    const [produit, deLEditorial] = await Promise.all([juger('produit'), juger('editorial')])
    sortie = produit.sortie
    parFichier = infractions(produit.sortie)
    editorial = infractions(deLEditorial.sortie)
  }, 240_000)

  it('lance Biome sans autre diagnostic que ceux des règles', () => {
    expect(sortie).not.toContain('Biome, hors règles du design system')
  })

  for (const regle of REGLES_LINT)
    describe(regle, () => {
      const fichiers = readdirSync(join(FIXTURES, regle), { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map(
          (f) =>
            `fixtures/${regle}/${join(f.parentPath, f.name).slice(join(FIXTURES, regle).length + 1)}`,
        )
      // Un fichier au chemin imposé (le footer d'un site) se range dans un dossier `echoue/`.
      const echoue = fichiers.filter((f) => /\/echoue[^/]*(?:\/|$)/.test(f))
      const passe = fichiers.filter((f) => !echoue.includes(f))

      it('a une fixture qui échoue et une qui passe', () => {
        expect(echoue.length).toBeGreaterThan(0)
        expect(passe.length).toBeGreaterThan(0)
      })
      for (const f of echoue)
        it(`refuse ${f} en nommant la règle, et elle seule`, () => {
          const regles = parFichier.get(f) ?? []
          expect(regles).toContain(regle)
          expect(regles.filter((r) => r !== regle)).toEqual([])
        })
      for (const f of passe)
        it(`accepte ${f}`, () => {
          expect(parFichier.get(f) ?? []).toEqual([])
        })
    })

  it('accepte les exemples des Modèles de Produit, que les Supports recopient (#62)', async () => {
    const racine = support()
    cpSync(DEMONSTRATION, join(racine, 'src'), {
      recursive: true,
      filter: (f) => !f.endsWith('.css'),
    })
    expect((await lancerEnFond(racine, ['init', '--declinaison', 'produit'])).code).toBe(0)
    const r = await lancerEnFond(racine, ['verifier'])
    expect(r.sortie).not.toContain('Biome, hors règles du design system')
    expect([...infractions(r.sortie).entries()]).toEqual([])
  }, 120_000)

  it('ne juge pas un Support Éditorial avec les règles de Produit', () => {
    expect(editorial.get('fixtures/classname-orange/echoue.tsx') ?? []).toEqual([])
    expect(editorial.get('fixtures/couleur-en-dur/echoue.tsx')).toEqual(['couleur-en-dur'])
  })
})

describe('katalyx-design verifier : un Support Éditorial web dans la direction D (#149)', () => {
  const PAGE = (...blocs: string[]) =>
    `export const Page = () => (\n  <>\n${blocs.map((b) => `    ${b}\n`).join('')}  </>\n)\n`

  it('accepte Pierre, l’ombre de recouvrement, la pente, le X en image et un Disque', () => {
    const racine = supportInitialise('editorial', {
      'src/page.tsx': PAGE(
        '<section className="bg-fond-pierre text-texte">Une section de Feuilles</section>',
        '<aside className="bg-fond-pierre-clair text-sur-pierre-secondaire">Un Encadré</aside>',
        '<div className="bg-fond shadow-recouvrement">Une Feuille</div>',
        '<span aria-hidden className="absolute bg-accent -skew-x-pente" />',
        '<span className="grid size-20 place-content-center rounded-full bg-accent text-sur-accent">1</span>',
        '<img src="/motif/x-sur-clair.svg" alt="" />',
        '<a className="outline-texte" href="/contact">Nous écrire</a>',
      ),
    })
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
  })

  it('refuse un coin arrondi, une couleur en dur et un halo, footer compris', () => {
    const racine = supportInitialise('editorial')
    ecrire(racine, 'src/feuille.tsx', PAGE('<div className="bg-fond rounded-lg">Feuille</div>'))
    ecrire(racine, 'src/pierre.tsx', PAGE('<div className="bg-[#d3cec7]">Pierre</div>'))
    ecrire(
      racine,
      'src/components/layout/site-footer.tsx',
      PAGE('<footer className="bg-aplat blur-3xl">Katalyx</footer>'),
    )
    ecrire(
      racine,
      'src/components/layout/site-footer.css',
      '.halo {\n  background: radial-gradient(var(--k-accent), transparent);\n}\n',
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(Object.fromEntries(infractions(r.sortie))).toEqual({
      'src/feuille.tsx': ['rayon-en-dur'],
      'src/pierre.tsx': ['couleur-en-dur'],
      'src/components/layout/site-footer.tsx': ['degrade-ou-halo'],
      'src/components/layout/site-footer.css': ['degrade-ou-halo'],
    })
  })
})

const CARTE = (classes: string[]) =>
  `export const Carte = () => (\n  <>\n${classes.map((c) => `    <div className="${c}">x</div>\n`).join('')}  </>\n)\n`

describe('katalyx-design verifier : le Cliquet', () => {
  it('passe sur un Support propre, et dit ce qu’il a jugé', () => {
    const racine = supportInitialise('produit', { 'src/a.tsx': CARTE(['bg-fond']) })
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
    expect(r.sortie).toContain(
      'katalyx-design verifier : ok (1 fichiers, 0 infractions, 0 au Cliquet)',
    )
  })

  it('refuse une paire nouvelle, absorbe l’existant, puis ne fait que baisser', () => {
    // La PR qui installe les garde-fous : à la base, ni configuration ni règle active.
    const racine = support({ 'src/a.tsx': CARTE(['bg-blue-500', 'bg-red-500', 'bg-fond']) })
    commiter(racine)
    git(racine, 'checkout', '-q', '-b', 'garde-fous')
    lancer(racine, ['init', '--declinaison', 'produit'])
    const nouvelle = lancer(racine, ['verifier'])
    expect(nouvelle.code).toBe(1)
    expect(nouvelle.sortie).toContain('src/a.tsx — couleur-en-dur, Floor (paire nouvelle)')

    expect(lancer(racine, ['verifier', '--absorber=couleur-en-dur']).code).toBe(0)
    expect(configuration(racine).cliquet).toEqual({ 'src/a.tsx': { 'couleur-en-dur': 2 } })

    ecrire(racine, 'src/a.tsx', CARTE(['bg-blue-500', 'bg-red-500', 'bg-pink-500']))
    const monte = lancer(racine, ['verifier'])
    expect(monte.code).toBe(1)
    expect(monte.sortie).toContain('(3 infractions pour 2 au Cliquet)')
    expect(configuration(racine).cliquet).toEqual({ 'src/a.tsx': { 'couleur-en-dur': 2 } })

    ecrire(racine, 'src/a.tsx', CARTE(['bg-blue-500', 'bg-fond']))
    const baisse = lancer(racine, ['verifier'])
    expect(baisse.code, baisse.sortie).toBe(0)
    expect(baisse.sortie).toContain('Cliquet à la baisse : src/a.tsx couleur-en-dur 2 → 1')
    expect(configuration(racine).cliquet).toEqual({ 'src/a.tsx': { 'couleur-en-dur': 1 } })

    // Fusionnée, la règle est active à la base : son existant n'entre plus au Cliquet.
    commiter(racine)
    git(racine, 'checkout', '-q', 'main')
    git(racine, 'merge', '-q', 'garde-fous')
    git(racine, 'checkout', '-q', '-b', 'suite')
    ecrire(racine, 'src/a.tsx', CARTE(['bg-blue-500', 'bg-red-500']))
    const encore = lancer(racine, ['verifier', '--absorber=couleur-en-dur'])
    expect(encore.code).toBe(1)
    expect(encore.sortie).toContain('src/a.tsx couleur-en-dur : 2 au Cliquet pour 1 à la base')
  })

  it('refuse une entrée écrite à la main pour une règle déjà active à la base', () => {
    const racine = supportInitialise('produit', { 'src/a.tsx': CARTE(['bg-fond']) })
    git(racine, 'checkout', '-q', '-b', 'travail')
    ecrire(racine, 'src/a.tsx', CARTE(['bg-blue-500']))
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({
        ...configuration(racine),
        cliquet: { 'src/a.tsx': { 'couleur-en-dur': 1 } },
      }),
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('src/a.tsx couleur-en-dur : 1 au Cliquet pour 0 à la base')
  })

  it('refuse de déplacer une infraction tolérée vers un autre fichier', () => {
    const racine = support({
      'src/a.tsx': CARTE(['bg-blue-500']),
      'src/b.tsx': CARTE(['bg-fond']),
    })
    commiter(racine)
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(lancer(racine, ['verifier', '--absorber=couleur-en-dur']).code).toBe(0)
    commiter(racine)
    git(racine, 'checkout', '-q', '-b', 'travail')
    // a.tsx se corrige, b.tsx prend une infraction, et le Cliquet est réécrit à la main.
    ecrire(racine, 'src/a.tsx', CARTE(['bg-fond']))
    ecrire(racine, 'src/b.tsx', CARTE(['bg-red-500']))
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({
        ...configuration(racine),
        cliquet: { 'src/b.tsx': { 'couleur-en-dur': 1 } },
      }),
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('src/b.tsx couleur-en-dur : 1 au Cliquet pour 0 à la base')
  })

  it('laisse un fichier renommé emporter ses entrées', () => {
    const racine = support({ 'src/a.tsx': CARTE(['bg-blue-500', 'bg-fond']) })
    commiter(racine)
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(lancer(racine, ['verifier', '--absorber=couleur-en-dur']).code).toBe(0)
    commiter(racine)
    git(racine, 'checkout', '-q', '-b', 'travail')
    git(racine, 'mv', 'src/a.tsx', 'src/c.tsx')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({
        ...configuration(racine),
        cliquet: { 'src/c.tsx': { 'couleur-en-dur': 1 } },
      }),
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
  })

  it('demande de relancer init quand les règles du paquet ont changé', () => {
    const racine = supportInitialise('produit')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), regles: ['couleur-en-dur'] }),
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('relancer « npx katalyx-design init --declinaison produit »')
  })

  it('refuse un Support sans katalyx-design.json', () => {
    const r = lancer(support(), ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('katalyx-design.json absent')
  })
})

const RAISON = 'la vignette du profil reste ronde, comme la photo importée'

describe('katalyx-design verifier : les dossiers hors du Support', () => {
  const avecHors = (racine: string, hors: unknown) =>
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), hors }),
    )

  it('ne juge pas un dossier listé dans « hors », ni par verifier ni par le hook', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': CARTE(['bg-fond']),
      'plugin/popup.tsx': CARTE(['bg-blue-500']),
      'plugins/b.tsx': CARTE(['bg-blue-500']),
    })
    avecHors(racine, ['plugin'])
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(1)
    expect([...infractions(r.sortie).keys()]).toEqual(['plugins/b.tsx'])
    avecHors(racine, ['plugin/', 'plugins/b.tsx'])
    const ok = lancer(racine, ['verifier'])
    expect(ok.code, ok.sortie).toBe(0)
    expect(ok.sortie).toContain('ok (1 fichiers, 0 infractions')
    const hook = lancer(
      racine,
      ['hook', 'post-tool-use'],
      JSON.stringify({ tool_input: { file_path: join(racine, 'plugin/popup.tsx') } }),
    )
    expect(hook.code, hook.sortie).toBe(0)
    expect(lancer(racine, ['verifier', 'plugin/popup.tsx']).sortie).toContain('ok (0 fichiers')
  })

  it('garde « hors » quand init est relancé', () => {
    const racine = supportInitialise('produit')
    avecHors(racine, ['plugin/'])
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(configuration(racine)).toMatchObject({ hors: ['plugin/'] })
  })

  it('refuse un « hors » qui n’est pas une liste de chemins', () => {
    const racine = supportInitialise('produit')
    avecHors(racine, 'plugin/')
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('« hors » est une liste de chemins')
  })
})

/** Une faute de chaque règle de texte, que seule une fonction de texte déclarée fait lire. */
const FAUTES_DE_TEXTE: Record<string, string> = {
  'typographie-francaise': 'Enregistrer la fiche ?',
  'mots-creux': 'Découvrez la fiche',
  exclamation: 'Fiche enregistrée !',
  'point-median': 'Agents IA · Marseille',
}

/** Les quatre places d'un appel : chaîne simple, gabarit littéral, prop, hors JSX. */
const APPELS = (texte: string): Record<string, string> => ({
  'chaine.tsx': `export const A = ({ t }: { t: (s: string) => string }) => <p>{t('${texte}')}</p>\n`,
  'gabarit.tsx': `export const A = ({ t, n }: { t: (s: string) => string; n: string }) => (\n  <p>{t(\`\${n} ${texte}\`)}</p>\n)\n`,
  'prop.tsx': `export const A = ({ t }: { t: (s: string) => string }) => <Champ aide={t('${texte}')} />\n`,
  'hors-jsx.ts': `import { i18n } from './i18n'\nexport const message = i18n.t('${texte}')\n`,
})

describe('katalyx-design verifier : les fonctions de texte', () => {
  const fichiers = () => {
    const tous: Record<string, string> = {
      // Ce qui reste juste : un texte sans faute, une fonction non déclarée, un argument second.
      'src/passe.tsx': `export const A = ({ t }: { t: (s: string, o?: string) => string }) => (\n  <p>\n    {t('Enregistrer la fiche ?', 'Découvrez !')}\n    {traduire('Découvrez la fiche !')}\n    {i18n.tt('Découvrez la fiche !')}\n  </p>\n)\n`,
    }
    for (const [regle, texte] of Object.entries(FAUTES_DE_TEXTE))
      for (const [nom, contenu] of Object.entries(APPELS(texte)))
        tous[`src/${regle}/${nom}`] = contenu
    // Un avis cité mot pour mot (#111) : ses « ! » et ses mots restent, sa typographie se corrige.
    tous['src/citation/avis.tsx'] =
      `export const A = ({ cite }: { cite: (s: string) => string }) => (\n  <blockquote>{cite('Super expérience\u00a0! Découvrez Katalyx, je recommande vivement\u00a0!')}</blockquote>\n)\n`
    tous['src/citation/typographie.tsx'] =
      `export const A = ({ cite }: { cite: (s: string) => string }) => (\n  <blockquote>{cite('Merci à toute l’équipe !')}</blockquote>\n)\n`
    return tous
  }
  let declaree = new Map<string, string[]>()
  let citee = new Map<string, string[]>()
  let sansDeclaration = ''

  beforeAll(async () => {
    const juger = async (declaration?: Record<string, string[]>) => {
      const racine = support(fichiers())
      expect((await lancerEnFond(racine, ['init', '--declinaison', 'produit'])).code).toBe(0)
      if (declaration)
        writeFileSync(
          join(racine, 'katalyx-design.json'),
          JSON.stringify({ ...configuration(racine), ...declaration }),
        )
      return lancerEnFond(racine, ['verifier'])
    }
    const [avec, sans, avecCitation] = await Promise.all([
      juger({ fonctionsDeTexte: ['t', 'i18n.t'] }),
      juger(),
      juger({ fonctionsDeTexte: ['t', 'i18n.t'], fonctionsDeCitation: ['cite'] }),
    ])
    expect(avec.sortie).not.toContain('Biome, hors règles du design system')
    expect(avecCitation.sortie).not.toContain('Biome, hors règles du design system')
    declaree = infractions(avec.sortie)
    citee = infractions(avecCitation.sortie)
    sansDeclaration = sans.sortie
  }, 240_000)

  for (const regle of Object.keys(FAUTES_DE_TEXTE))
    for (const nom of Object.keys(APPELS('')))
      it(`${regle} lit le premier argument d’une fonction déclarée : ${nom}`, () => {
        expect(declaree.get(`src/${regle}/${nom}`)).toEqual([regle])
      })

  it('élargit le motif de toast() des seules règles de texte, écrit une fois chacune', () => {
    const avecLeMotif = plugins()
      .filter((p) => readFileSync(p.chemin, 'utf8').split(MOTIF_DE_TOAST).length === 2)
      .map((p) => p.identifiant)
    expect(avecLeMotif).toEqual([...REGLES_DE_TEXTE])
  })

  it('ne lit ni une fonction non déclarée, ni un autre argument', () => {
    expect(declaree.get('src/passe.tsx') ?? []).toEqual([])
    expect(declaree.get('src/citation/avis.tsx') ?? []).toEqual([])
    expect(declaree.get('src/citation/typographie.tsx') ?? []).toEqual([])
  })

  it('juge un texte cité par la seule typographie (#111)', () => {
    expect(citee.get('src/citation/avis.tsx') ?? []).toEqual([])
    expect(citee.get('src/citation/typographie.tsx')).toEqual(['typographie-francaise'])
    expect(citee.get('src/exclamation/chaine.tsx')).toEqual(['exclamation'])
  })

  it('ne révèle aux règles que ce qu’une fonction ajoutée leur fait lire', () => {
    const vide = { fonctionsDeTexte: [], fonctionsDeCitation: [] }
    expect(reglesRevelees(vide, vide)).toEqual([])
    expect(reglesRevelees(vide, { ...vide, fonctionsDeCitation: ['cite'] })).toEqual([
      'typographie-francaise',
    ])
    expect(reglesRevelees(vide, { ...vide, fonctionsDeTexte: ['t'] })).toEqual([...REGLES_DE_TEXTE])
    // Une fonction qui passe de texte à citation ne révèle rien : elle était déjà lue.
    expect(
      reglesRevelees(
        { ...vide, fonctionsDeTexte: ['cite'] },
        { ...vide, fonctionsDeCitation: ['cite'] },
      ),
    ).toEqual([])
  })

  it('garde « fonctionsDeCitation » quand init est relancé', () => {
    const racine = supportInitialise('produit')
    expect(configuration(racine)).not.toHaveProperty('fonctionsDeCitation')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), fonctionsDeCitation: ['cite'] }),
    )
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(configuration(racine)).toMatchObject({ fonctionsDeCitation: ['cite'] })
  })

  it('refuse une « fonctionsDeCitation » mal formée, ou un nom déclaré deux fois', () => {
    const racine = supportInitialise('produit')
    for (const fonctionsDeCitation of ['cite', ['cite(']]) {
      writeFileSync(
        join(racine, 'katalyx-design.json'),
        JSON.stringify({ ...configuration(racine), fonctionsDeCitation }),
      )
      const r = lancer(racine, ['verifier'])
      expect(r.code).toBe(1)
      expect(r.sortie).toContain('« fonctionsDeCitation » est une liste de noms de fonctions')
    }
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({
        ...configuration(racine),
        fonctionsDeTexte: ['t'],
        fonctionsDeCitation: ['t'],
      }),
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('« t » est à la fois une fonction de texte et de citation')
    // init ne réécrit pas à vide une configuration qu'il ne sait pas lire.
    const avant = readFileSync(join(racine, 'katalyx-design.json'), 'utf8')
    const init = lancer(racine, ['init', '--declinaison', 'produit'])
    expect(init.code).toBe(1)
    expect(init.sortie).toContain('« t » est à la fois une fonction de texte et de citation')
    expect(readFileSync(join(racine, 'katalyx-design.json'), 'utf8')).toBe(avant)
  })

  it('ne change rien sans déclaration', () => {
    expect([...infractions(sansDeclaration).entries()]).toEqual([])
    expect(sansDeclaration).toContain('katalyx-design verifier : ok')
  })

  it('garde « fonctionsDeTexte » quand init est relancé, et ne l’écrit pas vide', () => {
    const racine = supportInitialise('produit')
    expect(configuration(racine)).not.toHaveProperty('fonctionsDeTexte')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), fonctionsDeTexte: ['t', 'i18n.t'] }),
    )
    expect(lancer(racine, ['init', '--declinaison', 'produit']).code).toBe(0)
    expect(configuration(racine)).toMatchObject({ fonctionsDeTexte: ['t', 'i18n.t'] })
  })

  it('refuse une « fonctionsDeTexte » qui n’est pas une liste de noms', () => {
    const racine = supportInitialise('produit')
    for (const fonctionsDeTexte of ['t', ['t('], ['i18n.'], ['a b']]) {
      writeFileSync(
        join(racine, 'katalyx-design.json'),
        JSON.stringify({ ...configuration(racine), fonctionsDeTexte }),
      )
      const r = lancer(racine, ['verifier'])
      expect(r.code).toBe(1)
      expect(r.sortie).toContain('« fonctionsDeTexte » est une liste de noms de fonctions')
    }
  })

  it('absorbe ce que révèle une déclaration ajoutée, pour les seules règles de texte', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': `export const A = ({ t }: { t: (s: string) => string }) => (\n  <p className="bg-fond">\n    {t('Enregistrer la fiche ?')}\n    {t('Découvrez la fiche')}\n  </p>\n)\n`,
    })
    git(racine, 'checkout', '-q', '-b', 'declaration')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), fonctionsDeTexte: ['t'] }),
    )
    const revelees = lancer(racine, ['verifier'])
    expect(revelees.code).toBe(1)
    expect(revelees.sortie).toContain('src/a.tsx — typographie-francaise, Floor (paire nouvelle)')

    const absorbe = lancer(racine, ['verifier', '--absorber=typographie-francaise,mots-creux'])
    expect(absorbe.code, absorbe.sortie).toBe(0)
    expect(configuration(racine).cliquet).toEqual({
      'src/a.tsx': { 'mots-creux': 1, 'typographie-francaise': 1 },
    })
    const ensuite = lancer(racine, ['verifier'])
    expect(ensuite.code, ensuite.sortie).toBe(0)

    // Une autre règle, même dans cette PR, n'absorbe rien.
    ecrire(racine, 'src/a.tsx', CARTE(['bg-blue-500']))
    const couleur = lancer(racine, ['verifier', '--absorber=couleur-en-dur'])
    expect(couleur.code).toBe(1)
    expect(couleur.sortie).toContain('src/a.tsx couleur-en-dur : 1 au Cliquet pour 0 à la base')
  })

  it('n’absorbe plus rien une fois la déclaration à la base', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': `export const A = ({ t }: { t: (s: string) => string }) => <p>{t('Enregistrer ?')}</p>\n`,
    })
    git(racine, 'checkout', '-q', '-b', 'declaration')
    writeFileSync(
      join(racine, 'katalyx-design.json'),
      JSON.stringify({ ...configuration(racine), fonctionsDeTexte: ['t'] }),
    )
    expect(lancer(racine, ['verifier', '--absorber=typographie-francaise']).code).toBe(0)
    commiter(racine)
    git(racine, 'checkout', '-q', 'main')
    git(racine, 'merge', '-q', 'declaration')
    git(racine, 'checkout', '-q', '-b', 'suite')
    ecrire(
      racine,
      'src/a.tsx',
      `export const A = ({ t }: { t: (s: string) => string }) => <p>{t('Enregistrer ?')}{t('Fermer ?')}</p>\n`,
    )
    const r = lancer(racine, ['verifier', '--absorber=typographie-francaise'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain('src/a.tsx typographie-francaise : 2 au Cliquet pour 1 à la base')
  })
})

describe('katalyx-design verifier : les Levées', () => {
  it('accepte une Levée Reflex justifiée, qui lève vraiment l’infraction', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': `export const A = () => (\n  // biome-ignore lint/plugin/rayon-en-dur: ${RAISON}\n  <img alt="" className="rounded-full" />\n)\n`,
      'src/b.css': `.b {\n  /* levée: espacement-en-dur — la grille du clavier impose 3 px entre les touches */\n  gap: 3px;\n}\n`,
    })
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
  })

  it('lève icone-sur-pastille avec sa raison, et refuse une raison trop courte (#141)', () => {
    const avec = (raison: string) =>
      supportInitialise('produit', {
        'src/a.tsx': `import { Zap } from 'lucide-react'\n\nexport const A = () => (\n  // biome-ignore lint/plugin/icone-sur-pastille: ${raison}\n  <div className="bg-accent/10">\n    <Zap aria-hidden="true" />\n  </div>\n)\n`,
      })
    const justifiee = lancer(avec('repère du seul écran d’accueil, jugé sur capture'), ['verifier'])
    expect(justifiee.code, justifiee.sortie).toBe(0)

    const courte = lancer(avec('plus joli'), ['verifier'])
    expect(courte.code).toBe(1)
    expect(courte.sortie).toContain(
      'src/a.tsx:4 : Levée de icone-sur-pastille refusée : raison de 9 caractères',
    )
  })

  it('refuse une Levée Floor, inconnue, trop courte, recopiée ou dans la mauvaise syntaxe', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': [
        `// biome-ignore lint/plugin/couleur-en-dur: ${RAISON}`,
        `// biome-ignore lint/plugin/couleurs: ${RAISON}, ailleurs`,
        '// biome-ignore lint/plugin/rayon-en-dur: trop court',
        `// biome-ignore lint/plugin/exclamation: ${RAISON}`,
        `// biome-ignore lint/plugin/exclamation: ${RAISON}`,
        `// levée: rayon-en-dur — ${RAISON} encore`,
        `// biome-ignore lint/plugin/espacement-en-dur: ${RAISON} toujours`,
        'export const a = 1',
        '',
      ].join('\n'),
    })
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    const refus = [...r.sortie.matchAll(/^ {2}src\/a\.tsx:(\d+) : Levée/gm)]
    expect(refus.map((m) => m[1])).toEqual(['1', '2', '3', '5', '6', '7'])
    expect(r.sortie).toContain('src/a.tsx:1 : Levée refusée sur couleur-en-dur, règle Floor')
    expect(r.sortie).toContain('src/a.tsx:2 : Levée de couleurs refusée : aucune règle de ce nom')
    expect(r.sortie).toContain(
      'src/a.tsx:3 : Levée de rayon-en-dur refusée : raison de 10 caractères',
    )
    expect(r.sortie).toContain(
      'src/a.tsx:5 : Levée de exclamation refusée : raison recopiée de src/a.tsx:4',
    )
    expect(r.sortie).toContain(
      'src/a.tsx:6 : Levée de rayon-en-dur refusée : règle vérifiée par le lint',
    )
    expect(r.sortie).toContain(
      'src/a.tsx:7 : Levée de espacement-en-dur refusée : règle jugée à la relecture',
    )
  })
})

describe('katalyx-design verifier : l’accord du skill et du paquet', () => {
  it('refuse un skill à une autre version que le paquet', () => {
    const racine = supportInitialise('produit')
    const verrou = JSON.parse(readFileSync(join(racine, 'skills-lock.json'), 'utf8'))
    verrou.skills['design-system'].ref = 'v9.9.9'
    writeFileSync(join(racine, 'skills-lock.json'), JSON.stringify(verrou))
    const r = lancer(racine, ['verifier'])
    expect(r.code).toBe(1)
    expect(r.sortie).toContain(`le skill design-system est en 9.9.9, @katalyx/design en ${VERSION}`)
  })

  it('lit une pré-version dans le tag du verrou (#109)', () => {
    const racine = mkdtempSync(join(tmpdir(), 'katalyx-accord-'))
    const verrou = (ref: string) =>
      JSON.stringify({
        version: 2,
        skills: { 'design-system': { source: 'KatalyxOrg/katalyx-design', ref } },
      })
    writeFileSync(join(racine, 'skills-lock.json'), verrou('v1.4.0-rc.1'))
    expect(verifierAccord(racine, '1.4.0-rc.1')).toEqual([])
    expect(verifierAccord(racine, '1.4.0')).toEqual([
      expect.stringContaining('le skill design-system est en 1.4.0-rc.1, @katalyx/design en 1.4.0'),
    ])
  })

  it('refuse un Support sans skills-lock.json', () => {
    const racine = supportInitialise('produit')
    rmSync(join(racine, 'skills-lock.json'))
    expect(lancer(racine, ['verifier']).sortie).toContain('skills-lock.json absent')
  })

  it('lit la version du SKILL.md installé quand le verrou n’a pas de tag', () => {
    const racine = supportInitialise('produit')
    const verrou = JSON.parse(readFileSync(join(racine, 'skills-lock.json'), 'utf8'))
    delete verrou.skills['design-system'].ref
    writeFileSync(join(racine, 'skills-lock.json'), JSON.stringify(verrou))
    ecrire(
      racine,
      '.agents/skills/design-system/SKILL.md',
      `---\nname: design-system\nversion: ${VERSION}\n---\n`,
    )
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
  })
})

describe('katalyx-design hook', () => {
  const entree = (racine: string, fichier: string) =>
    JSON.stringify({ tool_name: 'Write', tool_input: { file_path: join(racine, fichier) } })

  it('PostToolUse : bloque le Floor du fichier touché, et lui seul', () => {
    const racine = supportInitialise('produit', {
      'src/floor.tsx': CARTE(['bg-blue-500']),
      'src/reflex.tsx': CARTE(['rounded-xl']),
    })
    const floor = lancer(racine, ['hook', 'post-tool-use'], entree(racine, 'src/floor.tsx'))
    expect(floor.code).toBe(2)
    expect(floor.sortie).toContain('src/floor.tsx:3  couleur-en-dur : ')
    const reflex = lancer(racine, ['hook', 'post-tool-use'], entree(racine, 'src/reflex.tsx'))
    expect(reflex.code, reflex.sortie).toBe(0)
    expect(reflex.sortie).toBe('')
  })

  it('Stop : refuse l’arrêt une fois sur les fichiers modifiés, puis laisse passer avec un message', () => {
    const racine = supportInitialise('produit', { 'src/a.tsx': CARTE(['bg-fond']) })
    git(racine, 'checkout', '-q', '-b', 'travail')
    expect(lancer(racine, ['hook', 'stop'], '{}').code).toBe(0)
    ecrire(racine, 'src/a.tsx', CARTE(['rounded-xl']))
    const refus = lancer(racine, ['hook', 'stop'], '{}')
    expect(refus.code).toBe(2)
    expect(refus.sortie).toContain('src/a.tsx:3  rayon-en-dur : ')
    const encore = lancer(racine, ['hook', 'stop'], JSON.stringify({ stop_hook_active: true }))
    expect(encore.code).toBe(0)
    expect(JSON.parse(encore.stdout)).toEqual({
      systemMessage: expect.stringContaining('design:check'),
    })
  })
})
