// Une Planche par Composant (seam 3, récit 91) : chaque Composant de `@katalyx/design/react` a sa
// Planche, qui porte le nom de fichier de sa Fiche, et chaque Planche prouve une Fiche de Produit
// qui existe. La comparaison des captures est faite par `pnpm planches`, dans Docker.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { fiches, frontMatter, lireDoc, liste, texte } from '../coherence/doc.ts'
import { DEPOT, DOSSIER, planchesDuDepot } from './liste.ts'

const doc = lireDoc()
const fichesDeProduit = fiches(doc).filter((f) => f.partie === 'produit' && f.type === 'composant')
/**
 * Les Composants exportés par le paquet, lus dans son index : les valeurs en PascalCase. Les types,
 * les constantes en capitales (`THEME_COOKIE`) et les fonctions (`toast`, `themeFromCookies`) n'en
 * sont pas.
 */
const exportes = [
  ...readFileSync(join(DEPOT, 'packages/design/src/react/index.ts'), 'utf8').matchAll(
    /^export \{([^}]*)\}/gm,
  ),
]
  .flatMap((m) => (m[1] ?? '').split(','))
  .map((nom) => nom.trim())
  .filter((nom) => /^[A-Z][a-z]\w*$/.test(nom))

describe('les Planches', () => {
  it('chaque Composant exporté par le paquet a sa Fiche et sa Planche', () => {
    expect(exportes.length).toBeGreaterThan(0)
    for (const identifiant of exportes) {
      const fiche = fichesDeProduit.find((f) =>
        liste(frontMatter(f.contenu)?.champs ?? {}, 'identifiant').includes(identifiant),
      )
      expect(fiche, `${identifiant} : aucune Fiche de Produit`).toBeDefined()
      const id = (fiche?.chemin ?? '').replace(/^produit\/composants\/|\.md$/g, '')
      expect(planchesDuDepot(), `${identifiant} : planches/${id}.planche.tsx manque`).toContain(id)
    }
  })

  it('chaque Planche prouve la Fiche de son nom, Spécifiée ou Prête', () => {
    for (const id of planchesDuDepot()) {
      const source = readFileSync(join(DOSSIER, `${id}.planche.tsx`), 'utf8')
      expect(source, id).toContain(`fiche: 'produit/composants/${id}.md'`)
      const fiche = fichesDeProduit.find((f) => f.chemin === `produit/composants/${id}.md`)
      expect(fiche, `${id} : la Fiche n’existe pas`).toBeDefined()
      expect(['Spécifiée', 'Prête']).toContain(
        texte(frontMatter(fiche?.contenu ?? '')?.champs ?? {}, 'statut'),
      )
    }
  })
})
