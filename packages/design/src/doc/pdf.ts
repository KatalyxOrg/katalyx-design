// Les vérifications du PDF (7 et 8), faites avec poppler : `pdffonts` liste les polices du fichier,
// `pdfinfo` le nombre et la taille des pages. poppler reste un outil du système (ADR 0014) : s'il
// manque, la commande s'arrête avant tout rendu et donne la commande d'installation (récit 41).
import { execFileSync, spawnSync } from 'node:child_process'
import type { Faute } from './verifications.ts'

export type Format = 'a4' | 'presentation'

/** Les tailles de page permises, en points. */
export const TAILLES: Record<Format, { largeur: number; hauteur: number; nom: string }> = {
  a4: { largeur: 595.28, hauteur: 841.89, nom: 'A4 (595,28 × 841,89 pt)' },
  presentation: { largeur: 960, hauteur: 540, nom: '960 × 540 pt' },
}

const INSTALLATION =
  'Installez poppler : `sudo apt install poppler-utils` (Debian, Ubuntu), `sudo dnf install poppler-utils` (Fedora) ou `brew install poppler` (macOS).'

/** Le message d'erreur si `pdffonts` ou `pdfinfo` manque, sinon `undefined`. */
export function outilsManquants(): string | undefined {
  const manquants = ['pdffonts', 'pdfinfo'].filter(
    (outil) => spawnSync(outil, ['-v'], { stdio: 'ignore' }).error !== undefined,
  )
  if (manquants.length === 0) return undefined
  return `${manquants.join(' et ')} introuvable${manquants.length > 1 ? 's' : ''} : katalyx-doc en a besoin pour vérifier le PDF. ${INSTALLATION}`
}

/** Vérification 7 : seules les instances statiques livrées, embarquées, jamais en Type 3. */
export function verifierLesPolicesDuPdf(pdf: string, permises: Set<string>): Faute[] {
  const sortie = execFileSync('pdffonts', [pdf], { encoding: 'utf8' })
  const lignes = sortie.split('\n')
  const tirets = lignes.findIndex((l) => l.startsWith('---'))
  if (tirets < 0) return []
  // Les colonnes se lisent sur la ligne de tirets : `name`, `type` (parfois en deux mots), `emb`…
  const colonnes: [number, number][] = []
  for (const m of (lignes[tirets] ?? '').matchAll(/-+/g))
    colonnes.push([m.index ?? 0, (m.index ?? 0) + m[0].length])
  const champ = (ligne: string, n: number) => ligne.slice(colonnes[n]?.[0], colonnes[n]?.[1]).trim()
  const fautes: Faute[] = []
  for (const ligne of lignes.slice(tirets + 1).filter((l) => l.trim() !== '')) {
    const nom = champ(ligne, 0).replace(/^[A-Z]{6}\+/, '')
    const type = champ(ligne, 1)
    const embarquee = champ(ligne, 3) === 'yes'
    const raisons = [
      !permises.has(nom) && 'hors des instances livrées par le paquet',
      /Type 3/.test(type) && 'en Type 3 (police variable ?)',
      !embarquee && 'non embarquée',
    ].filter(Boolean)
    if (raisons.length > 0)
      fautes.push({
        regle: 'pdf-police-etrangere',
        message: `police « ${nom} » (${type}) dans le PDF : ${raisons.join(', ')}`,
      })
  }
  return fautes
}

/** Vérification 8 et nombre de pages : chaque page a la taille du format déclaré. */
export function verifierLeFormat(pdf: string, format: Format): { pages: number; fautes: Faute[] } {
  const sortie = execFileSync('pdfinfo', ['-f', '1', '-l', '100000', pdf], { encoding: 'utf8' })
  const pages = Number(/^Pages:\s+(\d+)/m.exec(sortie)?.[1] ?? 0)
  const attendue = TAILLES[format]
  const fautes: Faute[] = []
  for (const m of sortie.matchAll(/^Page\s+(\d+) size:\s+([\d.]+) x ([\d.]+) pts/gm)) {
    const [largeur, hauteur] = [Number(m[2]), Number(m[3])]
    if (Math.abs(largeur - attendue.largeur) > 1 || Math.abs(hauteur - attendue.hauteur) > 1)
      fautes.push({
        regle: 'pdf-format',
        message: `la page ${m[1]} mesure ${m[2]} × ${m[3]} pt, au lieu de ${attendue.nom}`,
      })
  }
  return { pages, fautes }
}
