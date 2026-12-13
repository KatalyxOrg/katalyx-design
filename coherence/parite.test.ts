import { describe, expect, it } from 'vitest'
import { docDe, reglesMd } from './essai.ts'
import { PLUGINS, verifierParite } from './parite.ts'

const REGLES = {
  'socle/regles.md': reglesMd({
    Floor: [
      ['couleur-en-dur', 'Floor', 'lint'],
      ['typographie-francaise', 'Floor', 'lint, katalyx-doc'],
      ['rien-d-invente', 'Floor', 'relecture'],
    ],
  }),
}

const plugin = (id: string, message = `${id} : une faute.`) =>
  `language css\n\`$d\` where { register_diagnostic(span=$d, message="${message}") }\n`

describe('parite : chaque règle lint a son plugin GritQL, et chaque plugin sa règle', () => {
  it('passe sans aucun plugin tant que les règles lint sont à venir', () => {
    const doc = docDe(REGLES)
    expect(verifierParite(doc, ['couleur-en-dur', 'typographie-francaise'])).toEqual([])
  })

  it('accepte un plugin par règle et par langage, au message préfixé', () => {
    const doc = docDe(REGLES, {
      [`${PLUGINS}/css/couleur-en-dur.grit`]: plugin('couleur-en-dur'),
      [`${PLUGINS}/js/couleur-en-dur.grit`]: plugin('couleur-en-dur'),
      [`${PLUGINS}/js/typographie-francaise.grit`]: plugin('typographie-francaise'),
    })
    expect(verifierParite(doc, [])).toEqual([])
  })

  it('refuse une règle lint sans plugin, un plugin sans règle lint, et un message mal préfixé', () => {
    const doc = docDe(REGLES, {
      [`${PLUGINS}/css/rien-d-invente.grit`]: plugin('rien-d-invente'),
      [`${PLUGINS}/js/inconnue.grit`]: plugin('inconnue'),
      [`${PLUGINS}/js/couleur-en-dur.grit`]: plugin('couleur-en-dur', 'Couleur en dur.'),
    })
    expect(verifierParite(doc, [])).toEqual([
      'typographie-francaise : règle lint sans plugin (packages/design/src/garde-fous/plugins/{css,js}/typographie-francaise.grit) ni place dans REGLES_LINT_A_VENIR',
      'rien-d-invente : plugin d’une règle vérifiée par relecture, pas par lint',
      'couleur-en-dur : un message de js/couleur-en-dur.grit ne commence pas par « couleur-en-dur : »',
      'inconnue : plugin sans règle dans les regles.md',
    ])
  })

  it('une règle à venir qui a son plugin, ou qui n’est pas une règle lint', () => {
    const doc = docDe(REGLES, { [`${PLUGINS}/css/couleur-en-dur.grit`]: plugin('couleur-en-dur') })
    expect(
      verifierParite(doc, ['couleur-en-dur', 'typographie-francaise', 'rien-d-invente']),
    ).toEqual([
      'couleur-en-dur : le plugin existe, retirer la règle de REGLES_LINT_A_VENIR (coherence/a-venir.ts)',
      'rien-d-invente : dans REGLES_LINT_A_VENIR, mais pas vérifiée par lint',
    ])
  })
})
