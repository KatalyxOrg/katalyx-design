// Le serveur de la suite des captures, posé par `globalSetup` : le site construit par
// `construire.ts` sous `/`, et les polices du paquet sous `/polices/`. Fichiers seulement.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

// Hors Docker, un autre port peut être pris : `KATALYX_PLANCHES_PORT` le change.
export const PORT = Number(process.env.KATALYX_PLANCHES_PORT ?? 4179)
const DEPOT = join(import.meta.dirname, '../..')
const RACINES: [prefixe: string, dossier: string][] = [
  ['/polices/', join(DEPOT, 'packages/design/polices')],
  ['/', join(DEPOT, 'node_modules/.cache/planches')],
]
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
}

function fichier(chemin: string): string | null {
  for (const [prefixe, dossier] of RACINES) {
    if (!chemin.startsWith(prefixe)) continue
    const demande = decodeURIComponent(chemin.slice(prefixe.length)) || 'index.html'
    const relatif = normalize(demande).replace(/^(\.\.[/\\])+/, '')
    const cible = join(dossier, relatif)
    return existsSync(cible) && statSync(cible).isFile() ? cible : null
  }
  return null
}

export default async function demarrer() {
  const serveur = createServer((requete, reponse) => {
    const cible = fichier(new URL(requete.url ?? '/', 'http://x').pathname)
    if (!cible) {
      reponse.writeHead(404).end()
      return
    }
    reponse.writeHead(200, { 'content-type': TYPES[extname(cible)] ?? 'application/octet-stream' })
    createReadStream(cible).pipe(reponse)
  })
  await new Promise<void>((resolve) => serveur.listen(PORT, '127.0.0.1', resolve))
  return () => new Promise<void>((resolve) => serveur.close(() => resolve()))
}
