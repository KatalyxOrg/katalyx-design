// Les fonctions de texte d'un Support (#78) : `t("…")`, `i18n.t("…")`, par où passe tout texte
// affiché quand le Support se traduit. Déclarées dans `katalyx-design.json`, elles font lire aux
// règles de texte le premier argument de leurs appels, où qu'ils soient, comme celui de `toast()`.
// Les plugins livrés restent tels quels : à chaque lancement, une copie de chaque règle de texte,
// au motif de `toast` élargi aux fonctions déclarées, est écrite dans le dossier temporaire de Biome.

/** Les règles qui jugent un texte d'interface, et lisent le premier argument de `toast()`. */
export const REGLES_DE_TEXTE = [
  'exclamation',
  'mots-creux',
  'point-median',
  'typographie-francaise',
] as const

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

/** La branche ajoute-t-elle une fonction de texte que la base ne déclarait pas ? */
export const fonctionsAjoutees = (base: readonly string[], actuelles: readonly string[]) =>
  actuelles.some((f) => !base.includes(f))
