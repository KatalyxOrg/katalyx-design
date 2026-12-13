// Les hooks de Claude Code (ADR 0015, récit 100), déclarés dans `.claude/settings.json` par `init`.
// Ils lisent l'entrée JSON du hook sur stdin.
//   hook post-tool-use   après Edit ou Write : `verifier --floor` sur le fichier touché ; code 2 et
//                        les dix premières erreurs sur stderr, silence sinon
//   hook stop            à la fin du tour : `verifier --modifies` ; code 2 tant qu'il échoue, sauf
//                        si l'arrêt a déjà été refusé une fois : il laisse alors passer, avec un message
// Copié des garde-fous de Kather (`hook.ts`), lancé ici en JavaScript compilé.
import { readFileSync } from 'node:fs'
import { isAbsolute, relative, sep } from 'node:path'
import { estJugeable } from './support.ts'
import { verifier } from './verifier.ts'

interface EntreeHook {
  tool_input?: { file_path?: string }
  stop_hook_active?: boolean
}

function lireEntree(): EntreeHook {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}') as EntreeHook
  } catch {
    return {}
  }
}

function fichierTouche(racine: string, entree: EntreeHook): string | undefined {
  const chemin = entree.tool_input?.file_path
  if (!chemin) return undefined
  const relatif = (isAbsolute(chemin) ? relative(racine, chemin) : chemin).split(sep).join('/')
  return relatif.startsWith('../') || !estJugeable(relatif) ? undefined : relatif
}

export function hook(racine: string, evenement: string | undefined): number {
  const entree = lireEntree()
  const lignes: string[] = []
  const garder = (l: string) => lignes.push(l)
  if (evenement === 'post-tool-use') {
    const fichier = fichierTouche(racine, entree)
    if (!fichier || verifier(racine, ['--floor', fichier], garder)) return 0
    process.stderr.write(`${lignes.join('\n')}\n`)
    return 2
  }
  if (evenement === 'stop') {
    if (verifier(racine, ['--modifies'], garder)) return 0
    if (entree.stop_hook_active) {
      process.stdout.write(
        `${JSON.stringify({ systemMessage: 'design:check échoue encore sur les fichiers modifiés : voir le compte rendu de l’agent.' })}\n`,
      )
      return 0
    }
    process.stderr.write(
      `${lignes.join('\n')}\n\nkatalyx-design verifier échoue sur les fichiers modifiés depuis la base de la branche. Corriger, ou, si une règle Floor bloque sans Composant ni rôle pour la tenir, s’arrêter et le signaler (skill design-system, « Quand une règle bloque »).\n`,
    )
    return 2
  }
  process.stderr.write('katalyx-design hook : événement attendu, post-tool-use ou stop\n')
  return 1
}
