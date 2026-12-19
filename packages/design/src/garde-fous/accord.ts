// L'accord du skill et du paquet (ADR 0006, 0015) : le skill `design-system` installé par
// `npx skills add KatalyxOrg/katalyx-design` doit être à la version de `@katalyx/design`, sans quoi
// l'agent lit une doc qui ne dit pas ce que le paquet vérifie. `skills-lock.json` (format 2 de la
// CLI `skills`) garde, par skill, la référence installée (`ref`, le tag `vX.Y.Z` quand le skill est
// ajouté à une version) et son chemin dans la source ; sans tag, on lit la ligne `version:` du
// `SKILL.md` installé (`.agents/skills/` ou `.claude/skills/`).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SKILL = 'design-system'
const VERSION_DU_PAQUET = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../../package.json'), 'utf8')) as {
    version: string
  }
).version
const INSTALLER = `npx skills add KatalyxOrg/katalyx-design#v${VERSION_DU_PAQUET} --skill ${SKILL}`

interface EntreeDuVerrou {
  source?: string
  ref?: string
  skillPath?: string
}

/** Une version, ou une pré-version (`v1.4.0-rc.1`, #109), avec ou sans son `v`. */
const VERSION = /^v?(\d+\.\d+\.\d+(?:-rc\.\d+)?)$/

function versionInstallee(racine: string): string | undefined {
  for (const dossier of ['.agents/skills', '.claude/skills']) {
    const chemin = join(racine, dossier, SKILL, 'SKILL.md')
    if (!existsSync(chemin)) continue
    const entete = /^---\n([\s\S]*?)\n---/.exec(readFileSync(chemin, 'utf8'))?.[1] ?? ''
    const version = /^\s*version:\s*(\S+)\s*$/m.exec(entete)?.[1]
    if (version) return version
  }
  return undefined
}

/** Les désaccords entre le skill installé et le paquet : vide s'ils sont à la même version. */
export function verifierAccord(racine: string, version = VERSION_DU_PAQUET): string[] {
  const chemin = join(racine, 'skills-lock.json')
  if (!existsSync(chemin))
    return [`skills-lock.json absent : installer le skill ${SKILL} (${INSTALLER})`]
  let verrou: { skills?: Record<string, EntreeDuVerrou> }
  try {
    verrou = JSON.parse(readFileSync(chemin, 'utf8')) as typeof verrou
  } catch {
    return ['skills-lock.json illisible : ce n’est pas du JSON']
  }
  const entree = Object.entries(verrou.skills ?? {}).find(
    ([nom, e]) => nom === SKILL || e.skillPath?.endsWith(`skills/${SKILL}/SKILL.md`),
  )?.[1]
  if (!entree) return [`skills-lock.json n’a pas le skill ${SKILL} : ${INSTALLER}`]
  const duVerrou = VERSION.exec(entree.ref ?? '')?.[1]
  const skill = duVerrou ?? versionInstallee(racine)
  if (skill === undefined)
    return [
      `skills-lock.json : la version du skill ${SKILL} est inconnue (ni tag, ni SKILL.md installé) : ${INSTALLER}`,
    ]
  return skill === version
    ? []
    : [
        `le skill ${SKILL} est en ${skill}, @katalyx/design en ${version} : monter les deux ensemble (${INSTALLER})`,
      ]
}

export { VERSION_DU_PAQUET }
