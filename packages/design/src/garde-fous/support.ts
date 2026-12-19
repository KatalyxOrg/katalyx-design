// Le Support vu par les garde-fous : sa configuration `katalyx-design.json` (sa Déclinaison, les
// dossiers qui ne sont pas le Support, ses fonctions de texte, les règles actives écrites par
// `init`, son Cliquet), et les fichiers que le lint juge.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { baseDeLaBranche, gitDans } from './base.ts'
import { type Cliquet, trierCliquet } from './cliquet.ts'
import { estNomDeFonction } from './fonctions-de-texte.ts'
import { DECLINAISONS, type Declinaison } from './niveaux.ts'

export const CONFIGURATION = 'katalyx-design.json'

export interface Configuration {
  declinaison: Declinaison
  /**
   * Les chemins qui ne sont pas le Support (une extension de navigateur, un autre build), depuis sa
   * racine : un dossier ou un fichier, jamais un motif. Écrits à la main, relus dans le diff.
   */
  hors: string[]
  /**
   * Les fonctions par où passe le texte affiché (`t`, `i18n.t`) : les règles de texte jugent le
   * premier argument de leurs appels. Écrites à la main ; vide, rien ne change.
   */
  fonctionsDeTexte: string[]
  /**
   * Les fonctions par où passe un texte cité mot pour mot (`cite`, #111) : seules les règles de
   * typographie jugent leur premier argument. Écrites à la main ; vide, rien ne change.
   */
  fonctionsDeCitation: string[]
  /** Les règles lint actives à la version du paquet qu'`init` a vue : une montée les change. */
  regles: string[]
  cliquet: Cliquet
}

/** La configuration d'un Support, ou un message qui dit quoi faire. */
export function lireConfiguration(racine: string): Configuration | string {
  const chemin = join(racine, CONFIGURATION)
  if (!existsSync(chemin))
    return `${CONFIGURATION} absent : lancer « npx katalyx-design init --declinaison <editorial|produit> »`
  let brute: Partial<Configuration>
  try {
    brute = JSON.parse(readFileSync(chemin, 'utf8')) as Partial<Configuration>
  } catch {
    return `${CONFIGURATION} illisible : ce n’est pas du JSON`
  }
  if (!DECLINAISONS.includes(brute.declinaison as Declinaison))
    return `${CONFIGURATION} : « declinaison » vaut editorial ou produit`
  const hors = brute.hors ?? []
  if (!Array.isArray(hors) || hors.some((h) => typeof h !== 'string' || h.trim() === ''))
    return `${CONFIGURATION} : « hors » est une liste de chemins depuis la racine (["plugin/"])`
  const fonctionsDeTexte = brute.fonctionsDeTexte ?? []
  if (!Array.isArray(fonctionsDeTexte) || !fonctionsDeTexte.every(estNomDeFonction))
    return `${CONFIGURATION} : « fonctionsDeTexte » est une liste de noms de fonctions (["t", "i18n.t"])`
  const fonctionsDeCitation = brute.fonctionsDeCitation ?? []
  if (!Array.isArray(fonctionsDeCitation) || !fonctionsDeCitation.every(estNomDeFonction))
    return `${CONFIGURATION} : « fonctionsDeCitation » est une liste de noms de fonctions (["cite"])`
  const deuxFois = fonctionsDeCitation.find((f) => fonctionsDeTexte.includes(f))
  if (deuxFois !== undefined)
    return `${CONFIGURATION} : « ${deuxFois} » est à la fois une fonction de texte et de citation ; un texte cité passe par sa seule fonction de citation`
  return {
    declinaison: brute.declinaison as Declinaison,
    hors,
    fonctionsDeTexte,
    fonctionsDeCitation,
    regles: brute.regles ?? [],
    cliquet: brute.cliquet ?? {},
  }
}

export function ecrireConfiguration(racine: string, configuration: Configuration): void {
  const { declinaison, hors, fonctionsDeTexte, fonctionsDeCitation, regles, cliquet } =
    configuration
  const ecrite = {
    declinaison,
    ...(hors.length > 0 ? { hors } : {}),
    ...(fonctionsDeTexte.length > 0 ? { fonctionsDeTexte } : {}),
    ...(fonctionsDeCitation.length > 0 ? { fonctionsDeCitation } : {}),
    regles,
    cliquet: trierCliquet(cliquet),
  }
  writeFileSync(join(racine, CONFIGURATION), `${JSON.stringify(ecrite, null, 2)}\n`)
}

/** Les sources que le lint juge : CSS, JS et TS, hors tests, sorties et dépendances. */
const SOURCES = /\.(?:css|[cm]?[jt]sx?)$/
const HORS_LINT =
  /(?:^|\/)(?:node_modules|\.next|dist|build|out|coverage|\.claude|\.agents|skills|__tests__|e2e)\/|\.(?:test|spec|stories)\.[cm]?[jt]sx?$|\.d\.[cm]?ts$/

/** Ce chemin est-il sous un des chemins `hors` (un dossier, `plugin` ou `plugin/`, ou un fichier) ? */
const estHors = (f: string, hors: readonly string[]) =>
  hors.some((h) => {
    const chemin = posix(h).replace(/^\.\//, '').replace(/\/+$/, '')
    return f === chemin || f.startsWith(`${chemin}/`)
  })

export const estJugeable = (f: string, hors: readonly string[] = []) =>
  SOURCES.test(f) && !HORS_LINT.test(f) && !estHors(f, hors)

const posix = (chemin: string) => chemin.split(sep).join('/')

/** Un chemin depuis la racine du Support, s'il est dedans. */
export function depuisLaRacine(racine: string, chemin: string): string | undefined {
  const relatif = posix(relative(racine, join(racine, chemin)))
  return relatif.startsWith('../') ? undefined : relatif
}

/** Toutes les sources du Support : suivies ou nouvelles hors `.gitignore`, ou tout le dossier. */
export function sourcesDuSupport(racine: string, hors: readonly string[] = []): string[] {
  let liste: string[]
  try {
    liste = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {
      cwd: racine,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024,
    }).split('\n')
  } catch {
    liste = readdirSync(racine, { recursive: true, encoding: 'utf8' }).map(posix)
  }
  return liste.filter((f) => f && estJugeable(f, hors) && existsSync(join(racine, f))).sort()
}

/** Les sources modifiées depuis la base de la branche, commitées ou non, et les nouvelles. */
export function fichiersModifies(racine: string, hors: readonly string[] = []): string[] {
  const git = gitDans(racine)
  const base = baseDeLaBranche(racine)
  const lignes = (texte: string) => texte.split('\n').filter(Boolean)
  let modifies: string[] = []
  try {
    modifies = lignes(git('diff', '--name-only', '--diff-filter=d', base?.sha ?? 'HEAD'))
  } catch {
    return []
  }
  const nouveaux = lignes(git('ls-files', '-o', '--exclude-standard'))
  return [...new Set([...modifies, ...nouveaux])].filter((f) => estJugeable(f, hors)).sort()
}
