// `pnpm release <x.y.z>` (récit 5, ADR 0006 et 0014), ou `<x.y.z-rc.N>` pour une pré-version (#109) : aligne la version unique du paquet et des
// skills, régénère, vérifie, commite `🔖 vX.Y.Z` et pose le tag. Rien n'est poussé : le mainteneur
// pousse le commit et le tag, et le tag déclenche le workflow `publier`. Une étape qui échoue arrête
// tout avant le commit : une release n'est jamais faite à moitié.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RACINE = join(import.meta.dirname, '..')
const PAQUET = join(RACINE, 'packages/design/package.json')

function arreter(message: string): never {
  console.error(`release : ${message}`)
  process.exit(1)
}

const lancer = (bin: string, args: string[]) =>
  execFileSync(bin, args, { cwd: RACINE, stdio: 'inherit' })
const lire = (bin: string, args: string[]) =>
  execFileSync(bin, args, { cwd: RACINE, encoding: 'utf8' }).trim()

const version = process.argv[2] ?? ''
// Une pré-version (`1.4.0-rc.1`) est publiée sous le dist-tag `next` : un Support l'installe en la
// nommant, sans qu'elle devienne la `latest`.
// Sans zéro en tête (`rc.01`) : npm normaliserait la version publiée, qui ne serait plus celle du tag.
const NOMBRE = '(?:0|[1-9]\\d*)'
const VERSION = `${NOMBRE}\\.${NOMBRE}\\.${NOMBRE}(?:-rc\\.${NOMBRE})?`
if (!new RegExp(`^${VERSION}$`).test(version))
  arreter('usage : pnpm release <x.y.z> ou <x.y.z-rc.N>, par exemple 1.4.0 ou 1.4.0-rc.1')
const tag = `v${version}`
if (lire('git', ['status', '--porcelain']) !== '') arreter('l’arbre de travail n’est pas propre')
if (lire('git', ['tag', '--list', tag]) !== '') arreter(`le tag ${tag} existe déjà`)

// 1. La version unique : le paquet, et la ligne `version:` de l'en-tête de chaque skill qui en a une,
// avec chaque appel de la commande du paquet à sa version (`@katalyx/design@x.y.z`, skill katalyx-doc)
// et chaque installation du skill épinglée à son tag (`KatalyxOrg/katalyx-design#vx.y.z`).
const paquet = JSON.parse(readFileSync(PAQUET, 'utf8')) as { version: string }
paquet.version = version
writeFileSync(PAQUET, `${JSON.stringify(paquet, null, 2)}\n`)
const skills = join(RACINE, 'skills')
for (const skill of existsSync(skills) ? readdirSync(skills) : []) {
  const chemin = join(skills, skill, 'SKILL.md')
  if (!existsSync(chemin)) continue
  const texte = readFileSync(chemin, 'utf8')
  const entete = /^---\n[\s\S]*?\n---\n/.exec(texte)?.[0]
  if (!entete || !/^\s*version:/m.test(entete)) continue
  writeFileSync(
    chemin,
    texte
      .replace(entete, entete.replace(/^(\s*version:\s*).*$/m, `$1${version}`))
      .replace(new RegExp(`@katalyx/design@${VERSION}`, 'g'), `@katalyx/design@${version}`)
      .replace(
        new RegExp(`KatalyxOrg/katalyx-design#v${VERSION}`, 'g'),
        `KatalyxOrg/katalyx-design#v${version}`,
      ),
  )
}

// 2. Régénérer, puis vérifier comme la CI.
lancer('pnpm', ['design:tokens'])
lancer('pnpm', ['verifier'])

// 3. Commiter et poser le tag.
lancer('git', ['add', '-A'])
lancer('git', ['commit', '-m', `🔖 ${tag}`])
lancer('git', ['tag', '-a', tag, '-m', tag])
console.log(`release : ${tag} posé. Pousser avec : git push && git push origin ${tag}`)
