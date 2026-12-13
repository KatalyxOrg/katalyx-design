// Les Composants Éditoriaux livrés par le paquet (ADR 0016) : leur feuille (`doc/document.css`,
// puis un fichier par Composant dans `doc/composants/`, dans l'ordre des noms), leur JavaScript
// d'interactivité (`doc/interactivite.js`) et les logos qu'un document pose par un marqueur.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface Composants {
  css: string
  js: string
}

export function lireLesComposants(paquet: string): Composants {
  const doc = join(paquet, 'doc')
  const dossier = join(doc, 'composants')
  const feuilles = readdirSync(dossier)
    .filter((f) => f.endsWith('.css'))
    .sort()
    .map((f) => readFileSync(join(dossier, f), 'utf8').trim())
  return {
    css: [readFileSync(join(doc, 'document.css'), 'utf8').trim(), ...feuilles].join('\n\n'),
    js: readFileSync(join(doc, 'interactivite.js'), 'utf8'),
  }
}

/** Les logos du paquet qu'un document peut poser : `logo-noir`, `logo-blanc`, `symbole-noir`, `symbole-blanc`. */
export function lireLesLogos(paquet: string): Map<string, string> {
  const dossier = join(paquet, 'logos')
  return new Map(
    readdirSync(dossier)
      .filter((f) => f.endsWith('.svg'))
      .sort()
      .map((f) => [
        f.replace(/\.svg$/, ''),
        `data:image/svg+xml;base64,${readFileSync(join(dossier, f)).toString('base64')}`,
      ]),
  )
}

const MARQUEUR = /<img\b[^>]*\bdata-k-logo=["']?([^"'\s>]*)["']?[^>]*>/gi

/**
 * Le document dont chaque `<img data-k-logo="<nom>">` reçoit le logo en data URI (son `src` est
 * remplacé ou ajouté). Rendre deux fois donne le même HTML. Un nom inconnu est rendu tel quel et
 * renvoyé dans `inconnus`.
 */
export function poserLesLogos(
  html: string,
  logos: Map<string, string>,
): { html: string; inconnus: string[] } {
  const inconnus: string[] = []
  const pose = html.replace(MARQUEUR, (balise, nom: string) => {
    const source = logos.get(nom)
    if (source === undefined) {
      inconnus.push(nom)
      return balise
    }
    const sansSource = balise.replace(/\s+src=("[^"]*"|'[^']*'|[^\s>]+)/i, '')
    return sansSource.replace(/^<img\b/i, `<img src="${source}"`)
  })
  return { html: pose, inconnus }
}
