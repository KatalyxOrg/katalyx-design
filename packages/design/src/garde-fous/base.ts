// La base de la branche : le point où le travail en cours est parti de `main`. Le hook Stop juge
// les fichiers modifiés depuis elle, et `verifier` y compare le Cliquet pour refuser une entrée
// ajoutée à la main. `KATALYX_DESIGN_BASE` remplace les branches cherchées. Copié des garde-fous de
// Kather (`base.ts`).
import { execFileSync } from 'node:child_process'

const BASES = ['main', 'origin/main']

export const gitDans =
  (depot: string) =>
  (...args: string[]) =>
    execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

export interface Base {
  ref: string
  sha: string
}

/** La base la plus récente parmi les branches connues, ou `undefined` (pas de Git, clone court). */
export function baseDeLaBranche(depot: string): Base | undefined {
  const git = gitDans(depot)
  const refs = process.env.KATALYX_DESIGN_BASE ? [process.env.KATALYX_DESIGN_BASE] : BASES
  let retenue: Base | undefined
  for (const ref of refs) {
    let sha: string
    try {
      sha = git('merge-base', 'HEAD', ref).trim()
    } catch {
      continue
    }
    if (!retenue) {
      retenue = { ref, sha }
      continue
    }
    try {
      git('merge-base', '--is-ancestor', retenue.sha, sha)
      if (sha !== retenue.sha) retenue = { ref, sha }
    } catch {
      // `sha` est plus ancien que la base retenue, ou sur une autre lignée.
    }
  }
  return retenue
}
