// Les colonnes de valeurs des Fiches sont générées par la chaîne (récit 12) : tout tableau dont la
// première colonne est « Jeton » vit entre les balises `jetons:debut` et `jetons:fin`, que
// `pnpm design:tokens` réécrit. Le test de dérive (`chaine/derive.test.ts`) vérifie ensuite que les
// valeurs écrites sont celles de la source.
import { type Doc, tableaux } from './doc.ts'

export function verifierValeurs(doc: Doc): string[] {
  return [...doc.fichiers]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([chemin, contenu]) => {
      // Le texte hors balises et hors code, aux mêmes numéros de ligne.
      const effacer = (bloc: string) => bloc.replace(/[^\n]/g, '')
      const horsBalises = contenu
        .replace(/```[\s\S]*?```/g, effacer)
        .replace(/<!--\s*jetons:debut\b[\s\S]*?<!--\s*jetons:fin\s*-->/g, effacer)
      return tableaux(horsBalises)
        .filter((t) => t.entete[0] === 'Jeton')
        .map(
          (t) =>
            `${chemin}:${t.ligne} : tableau de jetons hors des balises jetons:debut / jetons:fin : ses valeurs ne seraient pas réécrites par pnpm design:tokens`,
        )
    })
}
