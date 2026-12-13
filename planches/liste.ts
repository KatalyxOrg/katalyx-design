// Les Planches du dépôt, lues sur le disque : un fichier `<id>.planche.tsx` dans `planches/`. La
// suite des captures en déclare un test par Planche, la construction du site en fait son entrée.
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

export const DOSSIER = import.meta.dirname
export const DEPOT = join(DOSSIER, '..')

/** Les ids des Planches, triés : `bouton` pour `bouton.planche.tsx`. */
export function planchesDuDepot(dossier = DOSSIER): string[] {
  return readdirSync(dossier)
    .filter((f) => f.endsWith('.planche.tsx'))
    .map((f) => f.slice(0, -'.planche.tsx'.length))
    .sort()
}
