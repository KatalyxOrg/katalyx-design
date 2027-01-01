// Le glossaire suit les règles et les Fiches (#149) : les termes de la direction D valent pour le web,
// où leurs Fiches ont un rendu, et le compte des Temps forts est celui de sa règle.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const DEPOT = join(import.meta.dirname, '..')
const lire = (chemin: string) => readFileSync(join(DEPOT, chemin), 'utf8')

/** La définition d'un terme, sans sa ligne `_Avoid_`. */
function definition(terme: string): string {
  const texte = lire('GLOSSARY.md').split(`\n**${terme}**:\n`)[1]?.split('\n_Avoid_')[0]
  expect(texte, `${terme} : absent de GLOSSARY.md`).toBeDefined()
  return texte as string
}

describe('le glossaire et la direction D sur le web', () => {
  it.each(['Temps fort', 'Motif', 'Pierre', 'Bandeau', 'Feuille', 'Disque'])(
    '%s dit ce qu’il est sur une page web',
    (terme) => {
      expect(definition(terme)).toMatch(/page web|sur le web/i)
    },
  )

  it.each(['motif', 'bandeau', 'feuilles', 'disque', 'panneau'])(
    'la Fiche %s a le rendu web',
    (fiche) => {
      expect(lire(`docs/design-system/editorial/composants/${fiche}.md`)).toMatch(
        /^rendus: \[.*\bweb\]$/m,
      )
    },
  )

  it('un Temps fort par document A4 et deux par page web, comme sa règle', () => {
    const regle = lire('docs/design-system/socle/regles.md')
      .split('\n')
      .find((l) => l.startsWith('| `temps-fort-unique` |'))
    expect(regle).toMatch(/Un document A4 a un Temps fort au plus.*Une page web en a deux au plus/)
    expect(definition('Temps fort')).toMatch(/Un document A4 en a un au plus, une page web deux/)
  })
})
