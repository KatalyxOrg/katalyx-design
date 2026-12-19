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

  it('refuse un en-tête que YAML ne lit pas, que l’outil d’installation des skills ignorerait', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': skill(
          'name: design-system\ndescription: Applique le design system (logo) : quoi charger.\nversion: 0.3.0',
        ),
        'packages/design/package.json': paquet('0.3.0'),
      },
    )
    const fautes = verifierSkill(doc)
    expect(fautes).toHaveLength(1)
    expect(fautes[0]).toMatch(/^skills\/design-system\/SKILL\.md : en-tête YAML illisible/)
  })

  it('exige le skill dès que la doc existe', () => {
    expect(verifierSkill(docDe({ 'socle/regles.md': '# R\n' }))).toEqual([
      'skills/design-system/SKILL.md : skill absent',
    ])
  })
})

describe('skill : le skill katalyx-doc', () => {
  const DS = skill('name: design-system\ndescription: D.\nversion: 0.3.0')
  const kdoc = (version: string, commande: string) =>
    `---\nname: katalyx-doc\ndescription: Rend un document.\nversion: ${version}\n---\n\n# Document\n\n\`\`\`bash\n${commande}\n\`\`\`\n`
  const formes = {
    'skills/katalyx-doc/formes/memo/forme.md': '# Forme\n',
    'skills/katalyx-doc/formes/memo/exemple.html': '<!doctype html>',
  }

  it('accepte un skill à la version du paquet, qui appelle la commande du paquet à cette version', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '0.3.0',
          'npx --yes --package @katalyx/design@0.3.0 katalyx-doc memo.html',
        ),
        ...formes,
      },
    )
    expect(verifierSkill(doc)).toEqual([])
  })

  it('refuse une commande à une autre version, ou sans version', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '0.3.0',
          'npx @katalyx/design@0.2.0 katalyx-doc m.html',
        ),
        ...formes,
      },
    )
    const sans = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        'skills/katalyx-doc/SKILL.md': kdoc('0.3.0', 'npx katalyx-doc m.html'),
        ...formes,
      },
    )
    expect(verifierSkill(doc)).toEqual([
      'skills/katalyx-doc/SKILL.md : commande à « @katalyx/design@0.2.0 » au lieu de « @katalyx/design@0.3.0 », la version du skill (pnpm release les aligne)',
    ])
    expect(verifierSkill(sans)).toEqual([
      'skills/katalyx-doc/SKILL.md : la commande du paquet n’est jamais appelée à sa version (« @katalyx/design@0.3.0 »)',
    ])
  })

  it('refuse une installation du skill épinglée à un autre tag que sa version', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '0.3.0',
          'npx skills add KatalyxOrg/katalyx-design#v0.0.0 --skill katalyx-doc\nnpx @katalyx/design@0.3.0 katalyx-doc m.html',
        ),
        ...formes,
      },
    )
    expect(verifierSkill(doc)).toEqual([
      'skills/katalyx-doc/SKILL.md : installation à « #v0.0.0 » au lieu de « #v0.3.0 », la version du skill (pnpm release les aligne)',
    ])
  })

  it('accepte une pré-version alignée partout : en-têtes, commande et tag d’installation (#109)', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS.replace(/version: .*/, 'version: 1.4.0-rc.1'),
        'packages/design/package.json': paquet('1.4.0-rc.1'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '1.4.0-rc.1',
          'npx skills add KatalyxOrg/katalyx-design#v1.4.0-rc.1 --skill katalyx-doc\nnpx @katalyx/design@1.4.0-rc.1 katalyx-doc m.html',
        ),
        ...formes,
      },
    )
    expect(verifierSkill(doc)).toEqual([])
    const plusLong = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS.replace(/version: .*/, 'version: 1.4.0-rc.1'),
        'packages/design/package.json': paquet('1.4.0-rc.1'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '1.4.0-rc.1',
          'npx skills add KatalyxOrg/katalyx-design#v1.4.0-rc.1.1 --skill katalyx-doc\nnpx @katalyx/design@1.4.0-rc.1 katalyx-doc m.html',
        ),
        ...formes,
      },
    )
    expect(verifierSkill(plusLong)).toEqual([
      'skills/katalyx-doc/SKILL.md : installation à « #v1.4.0-rc.1.1 » au lieu de « #v1.4.0-rc.1 », la version du skill (pnpm release les aligne)',
    ])
  })

  it('refuse un asset recopié : le skill ne garde que ses instructions, ses Formes et leurs exemples', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        'skills/katalyx-doc/SKILL.md': kdoc(
          '0.3.0',
          'npx @katalyx/design@0.3.0 katalyx-doc m.html',
        ),
        'skills/katalyx-doc/build.py': 'print()',
        'skills/katalyx-doc/assets/katalyx.css': '',
        ...formes,
        'skills/katalyx-doc/formes/memo/logo.png': '',
      },
    )
    expect(verifierSkill(doc)).toEqual([
      'skills/katalyx-doc/assets : ni SKILL.md ni formes/ : le skill ne recopie aucun asset ni aucune chaîne (récit 31)',
      'skills/katalyx-doc/build.py : ni SKILL.md ni formes/ : le skill ne recopie aucun asset ni aucune chaîne (récit 31)',
      'skills/katalyx-doc/formes/memo/logo.png : une Forme n’a que forme.md et exemple.html : le skill ne recopie aucun asset (récit 31)',
    ])
  })

  it('exige le skill dès qu’une Forme existe', () => {
    const doc = docDe(
      {},
      {
        'skills/design-system/SKILL.md': DS,
        'packages/design/package.json': paquet('0.3.0'),
        ...formes,
      },
    )
    expect(verifierSkill(doc)).toEqual(['skills/katalyx-doc/SKILL.md : skill absent'])
  })
})
