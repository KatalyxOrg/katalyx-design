// `pnpm planches [--maj] [filtres…]` (récits 91 et 92) : le site des Planches construit
// (`planches/construire.ts`), puis la suite des captures dans l'image Docker officielle de
// Playwright, à la version épinglée du dépôt. `--maj` régénère les références qui ont changé, à
// joindre à la PR qui change le rendu ; les filtres vont tels quels à Playwright (`bouton`).
import { spawnSync } from 'node:child_process'
import { userInfo } from 'node:os'
import { join } from 'node:path'
import { commandeDocker, versionDePlaywright } from '../planches/captures/docker.ts'
import { construire } from '../planches/construire.ts'

const DEPOT = join(import.meta.dirname, '..')
const args = process.argv.slice(2)
const miseAJour = args.includes('--maj')
const filtres = args.filter((a) => a !== '--maj')

await construire()
const { uid, gid } = userInfo()
const resultat = spawnSync(
  'docker',
  commandeDocker({ version: versionDePlaywright(), depot: DEPOT, uid, gid, miseAJour, filtres }),
  { cwd: DEPOT, stdio: 'inherit' },
)
if (resultat.error) {
  console.error(`planches demande Docker : ${resultat.error.message}`)
  process.exit(1)
}
process.exit(resultat.status ?? 1)
