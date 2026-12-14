// La liste fermée des mots creux et du registre IA (ADR 0012) a une seule source : le tableau de la
// Fiche Rédaction du Socle. Ses copies, que la vérification 12 de `katalyx-doc` et le plugin GritQL
// `mots-creux` (#30) écrivent en dur, doivent la suivre mot pour mot, à l'ordre près.
import { codes, type Doc, tableauxNommes, texteVisible } from './doc.ts'

export const FICHE_REDACTION = 'socle/fondations/redaction.md'
const SECTION = 'Mots creux et registre IA'

/** Les copies de la liste, depuis la racine du dépôt. */
export const COPIES_DES_MOTS_CREUX = [
  'packages/design/src/doc/mots-interdits.ts',
  'packages/design/src/garde-fous/plugins/js/mots-creux.grit',
]

/** Les expressions du tableau de la section « Mots creux et registre IA » de la Fiche. */
export function motsCreux(doc: Doc): string[] {
  const visible = texteVisible(doc.fichiers.get(FICHE_REDACTION) ?? '')
  const debut = visible.search(new RegExp(`^#{2,4} ${SECTION}\\s*$`, 'm'))
  if (debut < 0) return []
  const suite = visible.slice(debut).split('\n').slice(1).join('\n')
  const fin = suite.search(/^#{1,4} /m)
  const section = fin < 0 ? suite : suite.slice(0, fin)
  return tableauxNommes(section, ['Expression']).lignes.flatMap(
    ({ cellules }) => codes(cellules.Expression ?? '')[0] ?? [],
  )
}

/**
 * Les expressions du plugin GritQL : les branches de l'alternative `\b(?:…)\b` de son expression
 * régulière, l'apostrophe `['’]` et l'espace `\s+` ramenées à l'apostrophe droite et à l'espace.
 */
function motsDuPlugin(source: string): string[] {
  const alternative = /\\b\(\?:(.*?)\)\\b/.exec(source)?.[1] ?? ''
  return alternative
    .split('|')
    .filter(Boolean)
    .map((m) => m.replaceAll("['’]", "'").replaceAll('\\s+', ' '))
}

/** Les chaînes d'une copie TypeScript : chaque littéral entre apostrophes ou guillemets. */
function motsDeLaCopie(source: string): string[] {
  const sansCommentaires = source.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
  const tableau = /=\s*\[([\s\S]*?)\]/.exec(sansCommentaires)?.[1] ?? sansCommentaires
  return [...tableau.matchAll(/'([^']*)'|"([^"]*)"/g)].map((m) => m[1] ?? m[2] ?? '')
}

export function verifierMotsCreux(doc: Doc): string[] {
  const source = motsCreux(doc)
  return COPIES_DES_MOTS_CREUX.flatMap((chemin) => {
    const contenu = doc.lire(chemin)
    if (contenu === undefined) return []
    const copie = chemin.endsWith('.grit') ? motsDuPlugin(contenu) : motsDeLaCopie(contenu)
    return [
      ...copie
        .filter((m) => !source.includes(m))
        .map((m) => `${chemin} : « ${m} » absent de la liste de ${FICHE_REDACTION}`),
      ...source
        .filter((m) => !copie.includes(m))
        .map((m) => `${chemin} : « ${m} » de ${FICHE_REDACTION} absent de la copie`),
    ]
  })
}
