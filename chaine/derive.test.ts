// Le test de dérive (récit 15, ADR 0009) : tout ce que l'usine produit est régénéré en mémoire et
// comparé aux fichiers versionnés ; une sortie modifiée à la main est refusée. Les polices ne sont
// pas régénérées (fontTools n'est pas relancé) : leur manifeste d'empreintes est vérifié.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { ecarts, MANIFESTE_DES_POLICES, type Production, produire } from './usine.ts'

const DEPOT = join(import.meta.dirname, '..')
const RELANCER = 'lancer pnpm design:tokens et commiter le résultat'

let production: Production
beforeAll(async () => {
  production = await produire(DEPOT)
})

describe('jetons-a-jour', () => {
  it('la source du dépôt passe tous les contrôles', () => {
    expect(production.fautes).toEqual([])
  })

  it('chaque sortie versionnée est identique à sa régénération', () => {
    expect(ecarts(DEPOT, production).aEcrire, RELANCER).toEqual([])
  })

  it('aucun fichier en trop dans les dossiers que l’usine produit', () => {
    expect(ecarts(DEPOT, production).enTrop, RELANCER).toEqual([])
  })
})

describe('polices-a-jour', () => {
  const sha = (chemin: string) =>
    createHash('sha256')
      .update(readFileSync(join(DEPOT, chemin)))
      .digest('hex')
  const manifeste = () =>
    JSON.parse(readFileSync(join(DEPOT, MANIFESTE_DES_POLICES), 'utf8')) as {
      recette: string
      sources: Record<string, string>
      sorties: { fichier: string; sha256: string }[]
      autres: Record<string, string>
    }
  const RELANCER_POLICES = 'lancer pnpm polices et commiter le résultat'

  it('le manifeste existe', () => {
    expect(existsSync(join(DEPOT, MANIFESTE_DES_POLICES)), RELANCER_POLICES).toBe(true)
  })

  it('les sources et le script sont ceux dont les polices sont sorties', () => {
    const m = manifeste()
    expect(sha('chaine/polices/polices.py'), RELANCER_POLICES).toBe(m.recette)
    const sources = Object.fromEntries(
      readdirSync(join(DEPOT, 'assets/polices'))
        .filter((f) => /\.(ttf|txt)$/.test(f))
        .sort()
        .map((f) => [f, sha(`assets/polices/${f}`)]),
    )
    expect(sources, RELANCER_POLICES).toEqual(m.sources)
  })

  it('chaque police livrée porte l’empreinte du manifeste, et rien d’autre n’est livré', () => {
    const m = manifeste()
    const attendu = {
      ...Object.fromEntries(m.sorties.map((s) => [s.fichier, s.sha256])),
      ...m.autres,
    }
    const livre = Object.fromEntries(
      readdirSync(join(DEPOT, 'packages/design/polices'))
        .filter((f) => f !== 'manifeste.json')
        .sort()
        .map((f) => [f, sha(`packages/design/polices/${f}`)]),
    )
    expect(livre, RELANCER_POLICES).toEqual(attendu)
  })
})
