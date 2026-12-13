// La Levée (ADR 0015) : l'exception assumée à une règle Reflex, écrite à côté du code.
// - `biome-ignore lint/plugin/<règle>: <raison>` pour une règle vérifiée par le lint : le
//   commentaire est natif de Biome, il supprime vraiment le diagnostic ;
// - `// levée: <règle> — <raison>` (ou `/* … */` en CSS, `{/* … */}` en JSX) pour une règle jugée à
//   la relecture : rien n'est supprimé, le relecteur la lit dans le diff.
// Sont refusées : une Levée sur une règle Floor, sur un identifiant inconnu, une raison de moins de
// 24 caractères, une raison recopiée mot pour mot d'une autre Levée, et une Levée écrite dans la
// syntaxe de l'autre vérificateur. Copié des garde-fous de Kather (`levees.ts`), puis complété.
import type { Regles } from './niveaux.ts'

export const RAISON_MINIMALE = 24

const BIOME_IGNORE =
  /^\s*(?:\{\s*)?(?:\/\/|\/\*)\s*biome-ignore(?:-all|-start|-end)?\s+lint\/plugin\/([a-z0-9-]+)(?:\s*:\s*(.*?))?\s*(?:\*\/\s*\}?)?\s*$/
const LEVEE_DE_RELECTURE =
  /^\s*(?:\{\s*)?(?:\/\/|\/\*)\s*levée\s*:\s*([a-z0-9-]+)(?:\s*[—–-]\s*(.*?))?\s*(?:\*\/\s*\}?)?\s*$/

/**
 * @param sources le contenu des fichiers, par chemin POSIX depuis la racine du Support
 * @param regles le niveau et les vérificateurs de chaque règle des trois `regles.md`
 */
export function verifierLevees(sources: Map<string, string>, regles: Regles): string[] {
  const refus: string[] = []
  const raisons = new Map<string, string>()
  for (const [fichier, contenu] of sources) {
    if (!contenu.includes('lint/plugin/') && !contenu.includes('levée')) continue
    contenu.split('\n').forEach((texte, i) => {
      const biome = BIOME_IGNORE.exec(texte)
      const relecture = biome ? undefined : LEVEE_DE_RELECTURE.exec(texte)
      const trouvee = biome ?? relecture
      if (!trouvee) return
      const [, regle = '', brute = ''] = trouvee
      const ici = `${fichier}:${i + 1}`
      const raison = brute.trim()
      const r = regles.get(regle)
      const parLint = r?.verificateurs.includes('lint') ?? false
      if (r === undefined)
        refus.push(`${ici} : Levée de ${regle} refusée : aucune règle de ce nom dans les regles.md`)
      else if (r.niveau === 'Floor')
        refus.push(
          `${ici} : Levée refusée sur ${regle}, règle Floor : aucune Levée ne l’autorise, s’arrêter et le signaler`,
        )
      else if (biome && !parLint)
        refus.push(
          `${ici} : Levée de ${regle} refusée : règle jugée à la relecture, l’écrire « // levée: ${regle} — <raison> »`,
        )
      else if (relecture && parLint)
        refus.push(
          `${ici} : Levée de ${regle} refusée : règle vérifiée par le lint, l’écrire « biome-ignore lint/plugin/${regle}: <raison> »`,
        )
      else if (raison.length < RAISON_MINIMALE)
        refus.push(
          `${ici} : Levée de ${regle} refusée : raison de ${raison.length} caractères, il en faut au moins ${RAISON_MINIMALE}`,
        )
      else if (raisons.has(raison))
        refus.push(
          `${ici} : Levée de ${regle} refusée : raison recopiée de ${raisons.get(raison)}, écrire la raison propre à cet endroit`,
        )
      else raisons.set(raison, ici)
    })
  }
  return refus
}
