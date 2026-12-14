// Fabrique de docs en mémoire pour les tests de cohérence : chaque clé est un chemin relatif à
// `docs/design-system/`, chaque valeur le contenu du fichier. `horsDoc` donne les fichiers du dépôt
// hors de la doc (skill, paquet, plugins), par chemin depuis la racine.
import type { Doc } from './doc.ts'

export function docDe(fichiers: Record<string, string>, horsDoc: Record<string, string> = {}): Doc {
  return {
    fichiers: new Map(Object.entries(fichiers)),
    lire: (chemin) => horsDoc[chemin],
    // Comme `readdirSync` : les fichiers du dossier et ses sous-dossiers, une fois chacun.
    lister: (dossier) =>
      [
        ...new Set(
          Object.keys(horsDoc)
            .filter((c) => c.startsWith(`${dossier}/`))
            .map((c) => c.slice(dossier.length + 1).split('/')[0] ?? ''),
        ),
      ].sort(),
  }
}

const ENTETE = '| Identifiant | Niveau | Vérificateur | Énoncé | Source |\n|---|---|---|---|---|'

/** Un `regles.md` : des sections `## Titre`, chacune un tableau de lignes `[id, niveau, vérificateur]`. */
export function reglesMd(sections: Record<string, [string, string, string][]>): string {
  return Object.entries(sections)
    .map(
      ([titre, lignes]) =>
        `## ${titre}\n\n${ENTETE}\n${lignes.map(([id, n, v]) => `| \`${id}\` | ${n} | ${v} | Énoncé. | ADR 0001 |`).join('\n')}\n`,
    )
    .join('\n')
}

/** Une Fiche minimale : en-tête, puis les rubriques dans l'ordre, chacune avec `corps` pour contenu. */
export function ficheDe(
  enTete: string,
  rubriques: string[],
  corps: Partial<Record<string, string>> = {},
): string {
  const texte = rubriques.map((r) => `## ${r}\n\n${corps[r] ?? 'Texte.'}\n`)
  return `---\n${enTete.trim()}\n---\n\n# Fiche\n\n${texte.join('\n')}`
}
