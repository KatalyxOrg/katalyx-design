// Biome, embarqué et épinglé par le paquet (ADR 0015), lancé sur un Support avec une configuration
// à lui, écrite dans un dossier temporaire : le Support n'a pas de `biome.json` et garde son
// ESLint. Biome n'applique les options du parseur CSS (la syntaxe de Tailwind) qu'aux fichiers
// placés sous sa configuration : le dossier temporaire porte donc un lien vers le Support, et Biome
// y lit les fichiers par ce lien. `preset: none` : seuls les plugins GritQL jugent, ni formatage ni imports. Les diagnostics
// des plugins sont rapportés à leur règle ; les autres (fichier illisible, plugin qui ne compile pas)
// sont gardés à part, et échouent toujours. Quand le Support déclare des fonctions de texte ou de
// citation, les règles qui les lisent y sont copiées, élargies à ces fonctions (`fonctions-de-texte.ts`). Copié des garde-fous de Kather (`biome.ts`).
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Diagnostic } from './cliquet.ts'
import { elargirAuxFonctions, type Fonctions, fonctionsLuesPar } from './fonctions-de-texte.ts'
import type { Plugin } from './niveaux.ts'

const BIOME = createRequire(import.meta.url).resolve('@biomejs/biome/bin/biome')

/** Le message d'un plugin commence par l'identifiant de sa règle : « couleur-en-dur : … ». */
const PREFIXE = /^([a-z0-9]+(?:-[a-z0-9]+)*) : /
/** Le lien vers le Support, dans le dossier de la configuration. */
const LIEN = 'support'
/** Les fichiers passés à Biome en une fois : la ligne de commande a une longueur maximale. */
const PAR_LOT = 500

export interface Sortie {
  diagnostics: Diagnostic[]
  autres: string[]
}

interface DiagnosticBiome {
  severity: string
  message: string
  category?: string
  location?: { path?: string; start?: { line: number } }
}

/** Le chemin du plugin à donner à Biome : le livré, ou sa copie élargie aux fonctions qu'il lit. */
function cheminDuPlugin(dossier: string, plugin: Plugin, fonctions: Fonctions) {
  const lues = fonctionsLuesPar(plugin.identifiant, fonctions)
  if (lues.length === 0) return plugin.chemin
  const copie = join(dossier, `${plugin.langage}-${plugin.identifiant}.grit`)
  writeFileSync(copie, elargirAuxFonctions(readFileSync(plugin.chemin, 'utf8'), lues))
  return copie
}

function configuration(racine: string, plugins: Plugin[], fonctions: Fonctions): string {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-design-biome-'))
  symlinkSync(racine, join(dossier, LIEN), 'junction')
  writeFileSync(
    join(dossier, 'biome.json'),
    JSON.stringify({
      root: true,
      vcs: { enabled: false },
      files: { ignoreUnknown: true },
      formatter: { enabled: false },
      assist: { enabled: false },
      css: { parser: { tailwindDirectives: true } },
      linter: { enabled: true, rules: { preset: 'none' } },
      plugins: plugins.map((p) => cheminDuPlugin(dossier, p, fonctions)),
    }),
  )
  return dossier
}

/**
 * Lance `biome lint` sur ces fichiers, en chemins depuis la racine du Support ; les règles de texte
 * lisent aussi le premier argument des `fonctionsDeTexte`, et celles des citations celui des
 * `fonctionsDeCitation`.
 */
export function lancerBiome(
  racine: string,
  fichiers: string[],
  plugins: Plugin[],
  fonctions: Fonctions = { fonctionsDeTexte: [], fonctionsDeCitation: [] },
): Sortie {
  const sortie: Sortie = { diagnostics: [], autres: [] }
  if (fichiers.length === 0) return sortie
  const dossier = configuration(racine, plugins, fonctions)
  try {
    for (let i = 0; i < fichiers.length; i += PAR_LOT) {
      const r = spawnSync(
        process.execPath,
        [
          BIOME,
          'lint',
          '--reporter=json',
          '--max-diagnostics=none',
          '--no-errors-on-unmatched',
          ...fichiers.slice(i, i + PAR_LOT).map((f) => `${LIEN}/${f}`),
        ],
        { cwd: dossier, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 },
      )
      const texte = r.stdout ?? ''
      const debut = texte.indexOf('{')
      if (debut < 0) {
        sortie.autres.push(`biome : sortie illisible\n${texte}${r.stderr ?? ''}`)
        continue
      }
      const rapport = JSON.parse(texte.slice(debut, texte.lastIndexOf('}') + 1)) as {
        diagnostics: DiagnosticBiome[]
      }
      for (const d of rapport.diagnostics) {
        // Une suppression d'une règle que Biome ne connaît pas ici (le Support n'a pas Biome) n'est
        // pas notre affaire ; les Levées sont contrôlées à part.
        if (d.category?.startsWith('suppressions/')) continue
        const fichier = (d.location?.path ?? '').replace(new RegExp(`^${LIEN}/`), '')
        const ligne = d.location?.start?.line ?? 0
        const regle = d.category === 'plugin' ? PREFIXE.exec(d.message)?.[1] : undefined
        if (regle) sortie.diagnostics.push({ fichier, regle, ligne, message: d.message })
        else
          sortie.autres.push(
            `${fichier || '(biome)'}:${ligne} ${d.category ?? ''} ${d.message}`.trim(),
          )
      }
    }
  } finally {
    rmSync(dossier, { recursive: true, force: true })
  }
  return sortie
}
