import { describe, expect, it } from 'vitest'
import { docDe } from './essai.ts'
import {
  COPIES_DES_MOTS_CREUX,
  FICHE_REDACTION,
  motsCreux,
  verifierMotsCreux,
} from './mots-creux.ts'

const fiche = (mots: string[]) =>
  `# Rédaction\n\n### Mots creux et registre IA\n\n| Expression | Famille |\n|---|---|\n${mots.map((m) => `| \`${m}\` | creux |`).join('\n')}\n\n### Après\n\n| Expression | Famille |\n|---|---|\n| \`hors liste\` | x |\n`

const copie = (mots: string[]) =>
  `export const MOTS_INTERDITS = [\n  // Un commentaire.\n${mots.map((m) => `  ${m.includes("'") ? `"${m}"` : `'${m}'`},`).join('\n')}\n]\n`

const [CHAINE, PLUGIN] = COPIES_DES_MOTS_CREUX

/** Un plugin GritQL : une alternative, l'apostrophe en `['’]` et l'espace en `\s+`. */
const plugin = (mots: string[]) =>
  `language js\n\nJsxText() as $t where {\n  $t <: r"(?is).*\\b(?:${mots.map((m) => m.replaceAll("'", "['’]").replaceAll(' ', '\\s+')).join('|')})\\b.*",\n  register_diagnostic(span=$t, message="mots-creux : x", severity="error")\n}\n`

describe('mots-creux : la liste fermée a une source, la Fiche Rédaction', () => {
  it('lit la liste dans la section de la Fiche, et rien d’autre', () => {
    const doc = docDe({ [FICHE_REDACTION]: fiche(['fluide', "n'hésitez pas"]) })
    expect(motsCreux(doc)).toEqual(['fluide', "n'hésitez pas"])
  })

  it('accepte une copie identique, à l’ordre près, et ne juge pas une copie absente', () => {
    const doc = docDe(
      { [FICHE_REDACTION]: fiche(['fluide', "n'hésitez pas"]) },
      { [CHAINE as string]: copie(["n'hésitez pas", 'fluide']) },
    )
    expect(verifierMotsCreux(doc)).toEqual([])
    expect(verifierMotsCreux(docDe({ [FICHE_REDACTION]: fiche(['fluide']) }))).toEqual([])
  })

  it('refuse une copie qui diverge de la Fiche', () => {
    const doc = docDe(
      { [FICHE_REDACTION]: fiche(['fluide', 'puissant']) },
      { [CHAINE as string]: copie(['fluide', 'robuste']) },
    )
    expect(verifierMotsCreux(doc)).toEqual([
      `${CHAINE} : « robuste » absent de la liste de ${FICHE_REDACTION}`,
      `${CHAINE} : « puissant » de ${FICHE_REDACTION} absent de la copie`,
    ])
  })

  it('lit le plugin GritQL dans son alternative, apostrophe et espace ramenées', () => {
    const doc = docDe(
      { [FICHE_REDACTION]: fiche(['fluide', "n'hésitez pas"]) },
      { [PLUGIN as string]: plugin(["n'hésitez pas", 'fluide', 'robuste']) },
    )
    expect(verifierMotsCreux(doc)).toEqual([
      `${PLUGIN} : « robuste » absent de la liste de ${FICHE_REDACTION}`,
    ])
  })
})
