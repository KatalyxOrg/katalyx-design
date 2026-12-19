// `pnpm verifier` : tout ce que la CI `verifier` lance, en local (récit 3, ADR 0014). Le ticket est
// fini quand cette commande est verte. Les étapes tournent ensemble ; chacune garde sa sortie,
// montrée d'un bloc à sa fin, puis un bilan donne la durée de chacune. Le code de sortie est 1 dès
// qu'une étape échoue. Repris du `pnpm check` de Kather.
//
// Ajouter une étape (un nouveau seam) : une ligne dans ÉTAPES, qui lance un script du package.json.
// La CI (`.github/workflows/verifier.yml`) ne lance que `pnpm verifier` : rien d'autre à toucher,
// sauf un outil système à installer dans le workflow (`pdffonts`, Docker…).
import { spawn } from 'node:child_process'

interface Etape {
  nom: string
  commande: string[]
  /** Au-delà, l'étape est arrêtée et comptée en échec. */
  delaiMs?: number
}

const ETAPES: Etape[] = [
  // Biome : format et organisation des imports.
  { nom: 'biome', commande: ['pnpm', 'lint'] },
  { nom: 'typecheck', commande: ['pnpm', 'typecheck'] },
  // Vitest : les seams (dont `pnpm design:tokens` et `katalyx-doc`) et le test de dérive.
  { nom: 'vitest', commande: ['pnpm', 'test'], delaiMs: 10 * 60_000 },
  // Le rendu vérifié des documents d'exemple des Formes, par la commande `katalyx-doc`.
  { nom: 'exemples', commande: ['pnpm', 'exemples'], delaiMs: 10 * 60_000 },
  // Les Planches des Composants de Produit, comparées à leurs captures dans l'image Docker de
  // Playwright (récits 91 et 92). Le premier passage tire l'image.
  { nom: 'planches', commande: ['pnpm', 'planches'], delaiMs: 15 * 60_000 },
  // Le site de documentation, construit depuis les Fiches puis vérifié par Playwright et axe
  // (spec #117, récit 60).
  { nom: 'site', commande: ['pnpm', 'site:verifier'], delaiMs: 10 * 60_000 },
  // Le code mort : fichiers et dépendances inutilisés.
  { nom: 'knip', commande: ['pnpm', 'knip'] },
]

interface Bilan {
  nom: string
  ok: boolean
  dureeMs: number
  note?: string
}

const secondes = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`

function lancer(etape: Etape): Promise<Bilan> {
  const debut = performance.now()
  const [bin, ...args] = etape.commande as [string, ...string[]]
  const enfant = spawn(bin, args, {
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: process.env.FORCE_COLOR ?? '1' },
  })
  const sortie: Buffer[] = []
  enfant.stdout.on('data', (b: Buffer) => sortie.push(b))
  enfant.stderr.on('data', (b: Buffer) => sortie.push(b))
  let horsDelai = false
  const minuteur =
    etape.delaiMs === undefined
      ? undefined
      : setTimeout(() => {
          horsDelai = true
          if (enfant.pid !== undefined) process.kill(-enfant.pid, 'SIGKILL')
        }, etape.delaiMs)
  return new Promise((resolve) => {
    const fin = (ok: boolean, note?: string) => {
      clearTimeout(minuteur)
      const bilan = { nom: etape.nom, ok, dureeMs: performance.now() - debut, note }
      process.stdout.write(
        `\n━━━ ${etape.nom} : ${ok ? 'ok' : `ÉCHEC${note ? `, ${note}` : ''}`}, ${secondes(bilan.dureeMs)} ━━━\n${Buffer.concat(sortie).toString()}`,
      )
      resolve(bilan)
    }
    enfant.on('error', (e) => fin(false, e.message))
    enfant.on('close', (code) => {
      if (horsDelai) fin(false, `délai de ${secondes(etape.delaiMs ?? 0)} dépassé`)
      else fin(code === 0, code === 0 ? undefined : `code ${code}`)
    })
  })
}

const debut = performance.now()
process.stdout.write(`verifier : ${ETAPES.map((e) => e.nom).join(', ')} lancés ensemble…\n`)
const bilans = await Promise.all(ETAPES.map(lancer))
const largeur = Math.max(5, ...bilans.map((b) => b.nom.length))
process.stdout.write(
  `${[
    '',
    '━━━ bilan de verifier ━━━',
    ...bilans.map(
      (b) =>
        `${b.ok ? '✓' : '✗'} ${b.nom.padEnd(largeur)}  ${secondes(b.dureeMs).padStart(8)}${b.note ? `  (${b.note})` : ''}`,
    ),
    `  ${'total'.padEnd(largeur)}  ${secondes(performance.now() - debut).padStart(8)}`,
  ].join('\n')}\n`,
)
process.exit(bilans.every((b) => b.ok) ? 0 : 1)
