// `katalyx-design init --declinaison <editorial|produit>` (ADR 0015, récit 94) : tout ce qu'un
// Support reçoit des garde-fous, sans rien recopier à la main. Idempotent : on le relance à chaque
// montée du paquet, et il ne touche à rien d'autre que ses trois entrées.
//   - le script `"design:check": "katalyx-design verifier"` du `package.json` ;
//   - les hooks PostToolUse et Stop dans `.claude/settings.json`, fusionnés avec ceux du Support ;
//   - `katalyx-design.json` : la Déclinaison, les règles actives de cette version ; `hors`,
//     `fonctionsDeTexte`, `fonctionsDeCitation` et le Cliquet, gardés tels quels.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DECLINAISONS, type Declinaison, reglesActives } from './niveaux.ts'
import { CONFIGURATION, ecrireConfiguration, lireConfiguration } from './support.ts'

export const SCRIPT = 'katalyx-design verifier'
const SETTINGS = '.claude/settings.json'
/** Le binaire du paquet installé : un hook ne passe pas par npx, il doit répondre vite. */
const BIN = 'node "$CLAUDE_PROJECT_DIR/node_modules/@katalyx/design/dist/garde-fous/bin.js"'
/** Ce qui reconnaît un hook écrit par `init`, pour le remplacer sans le dupliquer. */
const MARQUE = '@katalyx/design/dist/garde-fous/bin.js'

interface Hook {
  type: string
  command: string
  timeout?: number
}
interface GroupeDeHooks {
  matcher?: string
  hooks: Hook[]
}
type Settings = { hooks?: Record<string, GroupeDeHooks[]> } & Record<string, unknown>

const NOS_HOOKS: Record<string, GroupeDeHooks> = {
  PostToolUse: {
    matcher: 'Edit|Write|MultiEdit',
    hooks: [{ type: 'command', command: `${BIN} hook post-tool-use`, timeout: 60 }],
  },
  Stop: { hooks: [{ type: 'command', command: `${BIN} hook stop`, timeout: 300 }] },
}

/** Le retrait d'un JSON tel qu'écrit, pour le réécrire sans bruit dans le diff. */
const retrait = (texte: string) => /^\{\n([ \t]+)"/.exec(texte)?.[1] ?? '  '

function ecrireJson(chemin: string, valeur: unknown, avant?: string): boolean {
  const texte = `${JSON.stringify(valeur, null, avant ? retrait(avant) : 2)}\n`
  if (texte === avant) return false
  mkdirSync(dirname(chemin), { recursive: true })
  writeFileSync(chemin, texte)
  return true
}

function script(racine: string): string | undefined {
  const chemin = join(racine, 'package.json')
  if (!existsSync(chemin)) return 'package.json absent : init se lance à la racine du Support'
  const avant = readFileSync(chemin, 'utf8')
  const paquet = JSON.parse(avant) as { scripts?: Record<string, string> }
  paquet.scripts = { ...paquet.scripts, 'design:check': SCRIPT }
  ecrireJson(chemin, paquet, avant)
  return undefined
}

function hooks(racine: string): void {
  const chemin = join(racine, SETTINGS)
  const avant = existsSync(chemin) ? readFileSync(chemin, 'utf8') : undefined
  const settings = (avant ? JSON.parse(avant) : {}) as Settings
  const tous = { ...settings.hooks }
  for (const [evenement, nous] of Object.entries(NOS_HOOKS)) {
    // Les groupes du Support restent ; les nôtres sont retirés puis remis à jour.
    const autres = (tous[evenement] ?? [])
      .map((g) => ({ ...g, hooks: g.hooks.filter((h) => !h.command.includes(MARQUE)) }))
      .filter((g) => g.hooks.length > 0)
    tous[evenement] = [...autres, nous]
  }
  ecrireJson(chemin, { ...settings, hooks: tous }, avant)
}

export function init(
  racine: string,
  args: string[],
  ecrire: (ligne: string) => void = console.log,
): boolean {
  const i = args.indexOf('--declinaison')
  const declinaison = (
    i >= 0 ? args[i + 1] : args.find((a) => a.startsWith('--declinaison='))?.split('=')[1]
  ) as Declinaison | undefined
  if (!declinaison || !DECLINAISONS.includes(declinaison)) {
    ecrire('usage : katalyx-design init --declinaison <editorial|produit>')
    return false
  }
  // Une configuration illisible arrête tout : la réécrire à vide effacerait le Cliquet et les
  // déclarations du Support.
  const lue = existsSync(join(racine, CONFIGURATION)) ? lireConfiguration(racine) : undefined
  if (typeof lue === 'string') {
    ecrire(`katalyx-design init : ${lue}`)
    return false
  }
  const faute = script(racine)
  if (faute) {
    ecrire(`katalyx-design init : ${faute}`)
    return false
  }
  hooks(racine)
  const regles = reglesActives(declinaison)
  ecrireConfiguration(racine, {
    declinaison,
    hors: lue?.hors ?? [],
    fonctionsDeTexte: lue?.fonctionsDeTexte ?? [],
    fonctionsDeCitation: lue?.fonctionsDeCitation ?? [],
    regles,
    cliquet: lue?.cliquet ?? {},
  })
  ecrire(
    `katalyx-design init : ${declinaison}, ${regles.length} règles actives ; script design:check, hooks de ${SETTINGS} et ${CONFIGURATION} à jour. Lancer « npm run design:check », et absorber l’existant d’une règle nouvelle par « npx katalyx-design verifier --absorber=<règle> ».`,
  )
  return true
}
