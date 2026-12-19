// Le serveur du site construit, posé par `globalSetup` : les fichiers de `site/out/`, comme GitHub
// Pages les sert (`/socle/couleur/` donne `socle/couleur/index.html`, une adresse inconnue la 404).
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

export const PORT = Number(process.env.KATALYX_SITE_PORT ?? 4322)
export const SORTIE = join(import.meta.dirname, '../out')

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
}

/** Le fichier qu'une adresse du site sert, ou `undefined`. */
export function fichierDe(adresse: string): string | undefined {
  const relatif = normalize(decodeURIComponent(adresse)).replace(/^(\.\.[/\\])+/, '')
  const cible = join(SORTIE, relatif)
  if (existsSync(cible) && statSync(cible).isFile()) return cible
  const index = join(cible, 'index.html')
  return existsSync(index) ? index : undefined
}

export default async function demarrer() {
  const serveur = createServer((requete, reponse) => {
    const cible = fichierDe(new URL(requete.url ?? '/', 'http://x').pathname)
    if (!cible) {
      reponse.writeHead(404, { 'content-type': TYPES['.html'] })
      createReadStream(join(SORTIE, '404.html')).pipe(reponse)
      return
    }
    reponse.writeHead(200, { 'content-type': TYPES[extname(cible)] ?? 'application/octet-stream' })
    createReadStream(cible).pipe(reponse)
  })
  await new Promise<void>((resolve) => serveur.listen(PORT, '127.0.0.1', resolve))
  return () => new Promise<void>((resolve) => serveur.close(() => resolve()))
}
