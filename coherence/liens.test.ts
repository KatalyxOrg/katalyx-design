import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import { verifierLiens } from './liens.ts'

describe('liens : tout lien mène quelque part, et reste vrai dans la copie du skill', () => {
  it('accepte un lien vers un fichier et une ancre de la doc, une URL, une ancre locale', () => {
    const doc = docDe({
      'socle/regles.md':
        '# Règles\n\n## Floor\n\nVoir [Logo](fondations/logo.md#zone-de-protection), [ici](#floor), [ADR](https://github.com/KatalyxOrg/katalyx-design/blob/main/docs/adr/0001-personnalite-et-signatures-du-socle.md).\n',
      'socle/fondations/logo.md': '# Logo\n\n## Zone de protection\n',
    })
    expect(verifierLiens(doc)).toEqual([])
  })

  it('refuse un fichier ou une ancre absents', () => {
    const doc = docDe({
      'socle/regles.md': '[a](fondations/rien.md)\n[b](fondations/logo.md#ailleurs)\n',
      'socle/fondations/logo.md': '# Logo\n',
    })
    expect(verifierLiens(doc)).toEqual([
      'socle/regles.md:1 : lien « fondations/rien.md » : fichier absent (docs/design-system/socle/fondations/rien.md)',
      'socle/regles.md:2 : lien « fondations/logo.md#ailleurs » : ancre « ailleurs » absente de socle/fondations/logo.md',
    ])
  })

  it('refuse un lien relatif qui sort de la doc, même vers un fichier qui existe', () => {
    const doc = docDe(
      { 'socle/fondations/logo.md': 'Voir l’[ADR 0002](../../../adr/0002-sources.md).\n' },
      { 'docs/adr/0002-sources.md': '# ADR\n' },
    )
    expect(verifierLiens(doc)).toEqual([
      'socle/fondations/logo.md:1 : lien « ../../../adr/0002-sources.md » : sort de docs/design-system/ et casse dans la copie du skill : écrire une URL absolue',
    ])
  })

  it('les liens du skill restent dans son dossier : il s’installe seul dans un Support', () => {
    const doc = docDe(
      { 'socle/regles.md': '# Règles\n' },
      {
        'skills/design-system/SKILL.md':
          '[Règles](doc/socle/regles.md) [Relecteur](relecteur.md) [Glossaire](../../GLOSSARY.md) [Rien](doc/rien.md)\n',
        'skills/design-system/relecteur.md': '# Relecteur\n',
        'skills/design-system/doc/socle/regles.md': '# Règles\n',
        'GLOSSARY.md': '# Glossaire\n',
      },
    )
    expect(verifierLiens(doc)).toEqual([
      'skills/design-system/SKILL.md:1 : lien « ../../GLOSSARY.md » : sort de skills/design-system/ et casse une fois le skill installé',
      'skills/design-system/SKILL.md:1 : lien « doc/rien.md » : fichier absent (skills/design-system/doc/rien.md)',
    ])
  })
  it('les liens du skill katalyx-doc restent dans les skills : il lie la doc du skill design-system', () => {
    const doc = docDe(
      { 'socle/regles.md': '# Règles\n' },
      {
        'skills/katalyx-doc/SKILL.md':
          '[Règles](../design-system/doc/socle/regles.md) [Mémo](formes/memo/forme.md) [Glossaire](../../GLOSSARY.md)\n',
        'skills/katalyx-doc/formes/memo/forme.md':
          '[Exemple](exemple.html) [Rien](../../../design-system/doc/rien.md)\n',
        'skills/katalyx-doc/formes/memo/exemple.html': '<!doctype html>',
        'skills/design-system/doc/socle/regles.md': '# Règles\n',
        'GLOSSARY.md': '# Glossaire\n',
      },
    )
    expect(verifierLiens(doc)).toEqual([
      'skills/katalyx-doc/SKILL.md:1 : lien « ../../GLOSSARY.md » : sort des skills katalyx-doc et design-system, et casse une fois le skill installé',
      'skills/katalyx-doc/formes/memo/forme.md:1 : lien « ../../../design-system/doc/rien.md » : fichier absent (skills/design-system/doc/rien.md)',
    ])
  })
})
