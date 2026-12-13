#!/usr/bin/env node
// La commande `katalyx-design` (ADR 0015) : les garde-fous d'un Support, lancés depuis sa racine.
//   katalyx-design init --declinaison <editorial|produit>
//   katalyx-design verifier [--modifies | --floor <fichier> | --absorber=<règles> | <fichiers…>]
//   katalyx-design hook <post-tool-use|stop>
import { hook } from './hook.ts'
import { init } from './init.ts'
import { verifier } from './verifier.ts'

const [commande, ...args] = process.argv.slice(2)
// Claude Code lance un hook avec la racine du projet dans CLAUDE_PROJECT_DIR.
const racine = (commande === 'hook' && process.env.CLAUDE_PROJECT_DIR) || process.cwd()

const USAGE = `usage :
  katalyx-design init --declinaison <editorial|produit>
  katalyx-design verifier [--modifies | --floor <fichier> | --absorber=<règles> | <fichiers…>]
  katalyx-design hook <post-tool-use|stop>`

if (commande === 'init') process.exit(init(racine, args) ? 0 : 1)
else if (commande === 'verifier') process.exit(verifier(racine, args) ? 0 : 1)
else if (commande === 'hook') process.exit(hook(racine, args[0]))
else {
  console.error(USAGE)
  process.exit(2)
}
