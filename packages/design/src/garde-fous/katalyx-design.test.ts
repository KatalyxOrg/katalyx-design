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
const APRES_LE_PREMIER_LOT = ['element-deprecie']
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
      const echoue = fichiers.filter((f) => f.slice(f.lastIndexOf('/') + 1).startsWith('echoue'))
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

describe('katalyx-design verifier : les Levées', () => {
  it('accepte une Levée Reflex justifiée, qui lève vraiment l’infraction', () => {
    const racine = supportInitialise('produit', {
      'src/a.tsx': `export const A = () => (\n  // biome-ignore lint/plugin/rayon-en-dur: ${RAISON}\n  <img alt="" className="rounded-full" />\n)\n`,
      'src/b.css': `.b {\n  /* levée: espacement-en-dur — la grille du clavier impose 3 px entre les touches */\n  gap: 3px;\n}\n`,
    })
    const r = lancer(racine, ['verifier'])
    expect(r.code, r.sortie).toBe(0)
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
