// Les fonctions de texte d'un Support (#78) : `t("…")`, `i18n.t("…")`, par où passe tout texte
// affiché quand le Support se traduit. Déclarées dans `katalyx-design.json`, elles font lire aux
// règles de texte le premier argument de leurs appels, où qu'ils soient, comme celui de `toast()`.
// Les plugins livrés restent tels quels : à chaque lancement, une copie de chaque règle de texte,
// au motif de `toast` élargi aux fonctions déclarées, est écrite dans le dossier temporaire de Biome.
// Les fonctions de citation (#111), `cite("…")`, portent le texte d'un autre, cité mot pour mot :
// on n'en corrige ni les mots ni les signes, seulement la typographie. Seules les règles de
// `REGLES_DES_CITATIONS` les lisent.

/** Les règles qui jugent un texte d'interface, et lisent le premier argument de `toast()`. */
export const REGLES_DE_TEXTE = [
  'exclamation',
  'mots-creux',
  'point-median',
  'typographie-francaise',
] as const

/** Les règles de texte qui jugent aussi un texte cité : sa typographie se corrige, pas ses mots. */
export const REGLES_DES_CITATIONS = ['typographie-francaise'] as const

/** Les fonctions déclarées dans `katalyx-design.json`. */
export interface Fonctions {
  fonctionsDeTexte: readonly string[]
  fonctionsDeCitation: readonly string[]
}

/** Le motif de l'appelé dans les règles de texte, écrit une fois par plugin. */
export const MOTIF_DE_TOAST = 'r"toast(?:\\.[a-z]+)?"'

/** Un nom simple (`t`) ou pointé (`i18n.t`), tel que l'appelé s'écrit dans le code. */
const NOM = /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/

export const estNomDeFonction = (nom: unknown): nom is string =>
  typeof nom === 'string' && NOM.test(nom)

export const estRegleDeTexte = (regle: string) =>
  (REGLES_DE_TEXTE as readonly string[]).includes(regle)

/** Le source d'un plugin de texte qui lit aussi les appels de ces fonctions. */
export function elargirAuxFonctions(source: string, fonctions: readonly string[]): string {
  if (fonctions.length === 0) return source
  if (source.split(MOTIF_DE_TOAST).length !== 2)
    throw new Error(`plugin de texte sans un seul « ${MOTIF_DE_TOAST} »`)
  const noms = fonctions.map((f) => f.replaceAll('.', '\\.').replaceAll('$', '\\$'))
  return source.replace(MOTIF_DE_TOAST, `r"(?:toast(?:\\.[a-z]+)?|${noms.join('|')})"`)
}

/** Les fonctions dont une règle de texte lit le premier argument. */
export function fonctionsLuesPar(regle: string, fonctions: Fonctions): string[] {
  if (!estRegleDeTexte(regle)) return []
  const citations = (REGLES_DES_CITATIONS as readonly string[]).includes(regle)
    ? fonctions.fonctionsDeCitation
    : []
  return [...fonctions.fonctionsDeTexte, ...citations]
}

/**
 * Les règles de texte auxquelles la branche fait lire une fonction que la base ne leur faisait pas
 * lire : leur existant ainsi révélé peut entrer au Cliquet, comme celui d'une règle nouvelle.
 */
export const reglesRevelees = (base: Fonctions, actuelles: Fonctions): string[] =>
  REGLES_DE_TEXTE.filter((regle) => {
    const avant = fonctionsLuesPar(regle, base)
    return fonctionsLuesPar(regle, actuelles).some((f) => !avant.includes(f))
  })
