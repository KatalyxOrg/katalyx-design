import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { SKILL_DESIGN_SYSTEM, verifierFloorRecopie } from './floor.ts'

const SOCLE = [
  '# Règles du Socle',
  '',
  '## Floor',
  '',
  '### Signatures',
  '',
  '| Identifiant | Niveau | Vérificateur | Énoncé | Source |',
  '|---|---|---|---|---|',
  '| `logo-trop-petit` | Floor | relecture | Voir [Logo](fondations/logo.md#règles) et [plus bas](#reflex). | ADR 0002 |',
  '',
  '## Reflex',
  '',
  'Rien.',
].join('\n')

const PRODUIT =
  '# Règles de Produit\n\n## Floor\n\n| Identifiant | Niveau | Vérificateur | Énoncé | Source |\n|---|---|---|---|---|\n| `classname-orange` | Floor | lint | É. | ADR 0015 |\n'

const COPIE_SOCLE = [
  '### Signatures',
  '',
  '| Identifiant | Niveau | Vérificateur | Énoncé | Source |',
  '|---|---|---|---|---|',
  '| `logo-trop-petit` | Floor | relecture | Voir [Logo](doc/socle/fondations/logo.md#règles) et [plus bas](doc/socle/regles.md#reflex). | ADR 0002 |',
].join('\n')

const skill = (socle: string, produit: string) =>
  `---\nname: design-system\n---\n\n# Skill\n\n## Floor du Socle\n\n${socle}\n\n## Floor de la Déclinaison Éditorial\n\n## Floor de la Déclinaison Produit\n\n${produit}\n`

const COPIE_PRODUIT =
  '| Identifiant | Niveau | Vérificateur | Énoncé | Source |\n|---|---|---|---|---|\n| `classname-orange` | Floor | lint | É. | ADR 0015 |'

describe('floor : le Floor recopié dans le skill design-system', () => {
  it('accepte une copie exacte de chaque Floor, ses liens écrits depuis le skill', () => {
    const doc = docDe(
      { 'socle/regles.md': SOCLE, 'produit/regles.md': PRODUIT },
      { [SKILL_DESIGN_SYSTEM]: skill(COPIE_SOCLE, COPIE_PRODUIT) },
    )
    expect(verifierFloorRecopie(doc)).toEqual([])
  })

  it('signale la première ligne qui diffère, une ligne en trop et une section absente', () => {
    const doc = docDe(
      { 'socle/regles.md': SOCLE, 'produit/regles.md': PRODUIT },
      {
        [SKILL_DESIGN_SYSTEM]: skill(
          COPIE_SOCLE.replace('relecture', 'lint'),
          `${COPIE_PRODUIT}\n| en trop |`,
        ).replace('## Floor de la Déclinaison Éditorial\n', ''),
      },
    )
    expect(verifierFloorRecopie(doc)).toEqual([
      `${SKILL_DESIGN_SYSTEM}:13 : le Floor du Socle diffère de socle/regles.md:9 : « | \`logo-trop-petit\` | Floor | lint | Voir [Logo](doc/socle/fondations/logo.md#règles) et [plus bas](doc/socle/regles.md#reflex). | ADR 0002 | » au lieu de « | \`logo-trop-petit\` | Floor | relecture | Voir [Logo](doc/socle/fondations/logo.md#règles) et [plus bas](doc/socle/regles.md#reflex). | ADR 0002 | »`,
      `${SKILL_DESIGN_SYSTEM} : section « ## Floor de la Déclinaison Éditorial » absente`,
      `${SKILL_DESIGN_SYSTEM}:21 : ligne en trop dans le Floor de la Déclinaison Produit`,
    ])
  })

  it('ne juge rien tant que le skill n’existe pas', () => {
    expect(verifierFloorRecopie(docDe({ 'socle/regles.md': SOCLE }))).toEqual([])
  })
})
