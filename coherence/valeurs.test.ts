import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { verifierValeurs } from './valeurs.ts'

describe('valeurs : une valeur de jeton n’est jamais tapée à la main', () => {
  it('accepte un tableau de jetons entre balises, et un tableau rédigé sans colonne Jeton', () => {
    const doc = docDe({
      'socle/fondations/espacement.md':
        '<!-- jetons:debut espace -->\n| Jeton | Valeur |\n|---|---|\n| `dimension.espace-1` | 4 px |\n<!-- jetons:fin -->\n\n| Relevé | Provenance |\n|---|---|\n| 6 px | PR:l.80 |\n',
    })
    expect(verifierValeurs(doc)).toEqual([])
  })

  it('refuse un tableau de jetons hors balises', () => {
    const doc = docDe({
      'socle/fondations/espacement.md':
        '# Espacement\n\n| Jeton | Valeur |\n|---|---|\n| `dimension.espace-1` | 4 px |\n',
    })
    expect(verifierValeurs(doc)).toEqual([
      'socle/fondations/espacement.md:3 : tableau de jetons hors des balises jetons:debut / jetons:fin : ses valeurs ne seraient pas réécrites par pnpm design:tokens',
    ])
  })
})
