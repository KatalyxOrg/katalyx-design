// `pnpm exemples` : le rendu vérifié du document d'exemple de chaque Forme (récits 59 et 60, ADR
// 0014), avec la commande `katalyx-doc` du workspace. Un exemple est `skills/katalyx-doc/formes/
// <forme>/exemple.html` ; il est rendu dans un dossier temporaire, jamais à côté de lui. Le code de
// sortie est 1 dès qu'un exemple est refusé. Sans aucun exemple, il n'y a rien à rendre.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const RACINE = join(import.meta.dirname, '..')
const FORMES = join(RACINE, 'skills/katalyx-doc/formes')
const COMMANDE = join(RACINE, 'packages/design/src/doc/bin.ts')

const exemples = existsSync(FORMES)
  ? readdirSync(FORMES)
      .sort()
      .map((forme) => join(FORMES, forme, 'exemple.html'))
      .filter((chemin) => existsSync(chemin))
  : []
if (exemples.length === 0) {
  console.log('exemples : aucun document d’exemple de Forme pour l’instant')
  process.exit(0)
}

const sortie = mkdtempSync(join(tmpdir(), 'katalyx-exemples-'))
let refuses = 0
for (const exemple of exemples) {
  const forme = relative(FORMES, join(exemple, '..'))
  const rendu = spawnSync(process.execPath, [COMMANDE, exemple, '--sortie', join(sortie, forme)], {
    encoding: 'utf8',
  })
  if (rendu.status !== 0) refuses++
  console.log(
    `━━━ ${forme} : ${rendu.status === 0 ? 'ok' : 'REFUSÉ'}\n${rendu.stdout}${rendu.stderr}`,
  )
}
console.log(
  `exemples : ${exemples.length - refuses} rendu(s) sur ${exemples.length}, dans ${sortie}`,
)
process.exit(refuses === 0 ? 0 : 1)
