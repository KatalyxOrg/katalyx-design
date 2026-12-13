import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { verifierSkill } from './skill.ts'

const paquet = (version: string) => JSON.stringify({ name: '@katalyx/design', version })
const skill = (entete: string) => `---\n${entete}\n---\n\n# Design system\n`

describe('skill : l’en-tête du skill design-system', () => {
  it('accepte un skill nommé, décrit, à la version du paquet', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': skill(
          'name: design-system\ndescription: Applique le design system.\nversion: 0.3.0',
        ),
        'packages/design/package.json': paquet('0.3.0'),
      },
    )
    expect(verifierSkill(doc)).toEqual([])
  })

  it('refuse un skill sans version, ou à une autre version que le paquet', () => {
    const sans = docDe(
      {},
      {
        'skills/design-system/SKILL.md': skill('name: design-system\ndescription: D.'),
        'packages/design/package.json': paquet('0.3.0'),
      },
    )
    const autre = docDe(
      {},
      {
        'skills/design-system/SKILL.md': skill('name: ds\ndescription: D.\nversion: 0.2.0'),
        'packages/design/package.json': paquet('0.3.0'),
      },
    )
    expect(verifierSkill(sans)).toEqual([
      'skills/design-system/SKILL.md : ligne version: absente, attendue « 0.3.0 », celle de @katalyx/design (pnpm release les aligne)',
    ])
    expect(verifierSkill(autre)).toEqual([
      'skills/design-system/SKILL.md : name « ds » au lieu de « design-system »',
      'skills/design-system/SKILL.md : version « 0.2.0 » au lieu de « 0.3.0 », celle de @katalyx/design (pnpm release les aligne)',
    ])
  })

  it('exige le skill dès que la doc existe', () => {
    expect(verifierSkill(docDe({ 'socle/regles.md': '# R\n' }))).toEqual([
      'skills/design-system/SKILL.md : skill absent',
    ])
  })
})
