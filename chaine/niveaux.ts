// Les niveaux des règles, pour les garde-fous d'un Support (ADR 0015). `katalyx-design verifier`
// refuse une Levée sur une règle Floor ou inconnue, et le hook PostToolUse ne garde que le Floor :
// il lui faut le niveau de chaque identifiant. Dans un Support, la doc n'est pas là (elle vit dans
// le skill, que l'agent a ou non) : la chaîne écrit donc ces niveaux dans le paquet, depuis les
// trois `regles.md`. La partie dit où la règle s'applique : `socle` partout, sinon une Déclinaison.
import { lireDoc } from '../coherence/doc.ts'
import { reglesDe } from '../coherence/regles.ts'

export interface NiveauDeRegle {
  niveau: string
  verificateurs: string[]
  partie: string
}

/** Le contenu de `niveaux.json`, ou `undefined` sans `regles.md` (un dépôt d'essai). */
export function niveauxDesRegles(racine: string): string | undefined {
  const regles = reglesDe(lireDoc(racine))
  if (regles.length === 0) return undefined
  const niveaux: Record<string, NiveauDeRegle> = {}
  for (const r of [...regles].sort((a, b) => (a.identifiant < b.identifiant ? -1 : 1)))
    niveaux[r.identifiant] = {
      niveau: r.niveau,
      verificateurs: r.verificateurs,
      partie: r.fichier.slice(0, r.fichier.indexOf('/')),
    }
  return `${JSON.stringify(niveaux, null, 2)}\n`
}
