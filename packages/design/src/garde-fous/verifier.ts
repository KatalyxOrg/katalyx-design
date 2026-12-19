// `katalyx-design verifier` (ADR 0015) : trois choses, et rien d'autre (ni les tests du Support, ni
// son ESLint, ni capture) :
//   1. le lint des règles Floor et Reflex de la Déclinaison, passé par le Cliquet ;
//   2. le contrôle des Levées ;
//   3. l'accord du skill et du paquet.
//
//   verifier                        tout le Support (le script `design:check`)
//   verifier <fichiers…>            ces fichiers seulement
//   verifier --modifies             les fichiers modifiés depuis la base de la branche (hook Stop)
//   verifier --floor <fichier>      les seuls échecs Floor de ce fichier, sans réécrire le Cliquet
//                                   ni contrôler l'accord (hook PostToolUse)
//   verifier --absorber=<r1,r2>     fait entrer l'existant de ces règles dans le Cliquet, dans la PR
//                                   qui active une règle ou monte le paquet, ou, pour une règle de
//                                   texte, dans celle qui déclare une fonction de texte
//
// Un compte qui baisse réécrit le Cliquet de `katalyx-design.json` à la baisse : la réécriture fait
// partie du diff. Repris de `design-lint.ts` des garde-fous de Kather.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { verifierAccord } from './accord.ts'
import { baseDeLaBranche, gitDans } from './base.ts'
import { lancerBiome } from './biome.ts'
import { appliquerCliquet, type Cliquet, entreesAjoutees, trierCliquet } from './cliquet.ts'
import { reglesRevelees } from './fonctions-de-texte.ts'
import { verifierLevees } from './levees.ts'
import { lireRegles, pluginsActifs, reglesActives } from './niveaux.ts'
import {
  CONFIGURATION,
  type Configuration,
  depuisLaRacine,
  ecrireConfiguration,
  estJugeable,
  fichiersModifies,
  lireConfiguration,
  sourcesDuSupport,
} from './support.ts'

const REGLES = 'doc/socle/regles.md et doc/<déclinaison>/regles.md du skill design-system'

/** La configuration à la base de la branche, pour refuser une entrée du Cliquet écrite à la main. */
function configurationDeLaBase(
  racine: string,
): { configuration: Configuration; ref: string; renommages: Map<string, string> } | undefined {
  const base = baseDeLaBranche(racine)
  if (!base) return undefined
  try {
    const brute = JSON.parse(
      gitDans(racine)('show', `${base.sha}:${CONFIGURATION}`),
    ) as Partial<Configuration>
    return {
      ref: base.ref,
      renommages: renommagesDepuis(racine, base.sha),
      configuration: {
        declinaison: brute.declinaison ?? 'produit',
        hors: brute.hors ?? [],
        fonctionsDeTexte: Array.isArray(brute.fonctionsDeTexte) ? brute.fonctionsDeTexte : [],
        fonctionsDeCitation: Array.isArray(brute.fonctionsDeCitation)
          ? brute.fonctionsDeCitation
          : [],
        regles: brute.regles ?? [],
        cliquet: brute.cliquet ?? {},
      },
    }
  } catch {
    // Pas encore de configuration à la base : la branche installe les garde-fous.
    return undefined
  }
}

/** Les fichiers renommés depuis la base (nouveau chemin → ancien), d'après Git. */
function renommagesDepuis(racine: string, sha: string): Map<string, string> {
  const renommages = new Map<string, string>()
  try {
    const sortie = gitDans(racine)('diff', '--name-status', '-M', '--diff-filter=R', sha)
    for (const ligne of sortie.split('\n')) {
      const [, ancien, nouveau] = ligne.split('\t')
      if (ancien && nouveau) renommages.set(nouveau, ancien)
    }
  } catch {
    // Sans Git lisible, aucun renommage n'est reconnu : le Cliquet reste au plus strict.
  }
  return renommages
}

function lireSources(racine: string, fichiers: string[]): Map<string, string> {
  const sources = new Map<string, string>()
  for (const f of fichiers)
    if (existsSync(join(racine, f))) sources.set(f, readFileSync(join(racine, f), 'utf8'))
  return sources
}

const total = (cliquet: Cliquet) =>
  Object.values(cliquet).reduce((n, r) => n + Object.values(r).reduce((m, c) => m + c, 0), 0)

/** Lance la vérification ; écrit son compte rendu par `ecrire`, et dit si elle passe. */
export function verifier(
  racine: string,
  args: string[],
  ecrire: (ligne: string) => void = console.log,
): boolean {
  const configuration = lireConfiguration(racine)
  if (typeof configuration === 'string') {
    ecrire(`katalyx-design verifier : ${configuration}`)
    return false
  }
  const regles = lireRegles()
  const plugins = pluginsActifs(configuration.declinaison, regles)
  const absorber = args
    .find((a) => a.startsWith('--absorber='))
    ?.slice('--absorber='.length)
    .split(',')
    .filter(Boolean)
  const floor = args.includes('--floor')
  const modifies = args.includes('--modifies')
  // Des fichiers nommés que rien ne juge (hors du Support, `hors`, ni source) : aucun fichier à
  // juger, jamais tout le Support.
  const demandes = args.filter((a) => !a.startsWith('--'))
  const nommes = demandes
    .map((a) => depuisLaRacine(racine, a))
    .filter((f): f is string => f !== undefined && estJugeable(f, configuration.hors))
  const partiel = modifies
    ? fichiersModifies(racine, configuration.hors)
    : demandes.length > 0
      ? nommes
      : undefined
  if ((floor || modifies) && (partiel ?? []).length === 0) {
    ecrire('katalyx-design verifier : ok (aucun fichier à juger)')
    return true
  }
  const fichiers = partiel ?? sourcesDuSupport(racine, configuration.hors)
  const sortie = lancerBiome(racine, fichiers, plugins, configuration)

  if (floor) {
    const verdict = appliquerCliquet(sortie.diagnostics, configuration.cliquet, { fichiers })
    const lignes = verdict.echecs
      .filter((e) => regles.get(e.regle)?.niveau === 'Floor')
      .flatMap((e) => e.diagnostics.map((d) => `${d.fichier}:${d.ligne}  ${d.message}`))
    if (lignes.length === 0) return true
    ecrire(
      'katalyx-design verifier --floor : règles Floor en échec (aucune Levée ne les autorise) :',
    )
    for (const l of lignes.slice(0, 10)) ecrire(`  ${l}`)
    if (lignes.length > 10) ecrire(`  … et ${lignes.length - 10} autres`)
    ecrire(`Corriger avec un Composant ou un rôle de la Déclinaison ; voir ${REGLES}.`)
    return false
  }

  let ok = true
  const attendues = reglesActives(configuration.declinaison, regles)
  if (JSON.stringify(attendues) !== JSON.stringify([...configuration.regles].sort())) {
    ok = false
    ecrire(
      `${CONFIGURATION} ne liste pas les règles de cette version du paquet : relancer « npx katalyx-design init --declinaison ${configuration.declinaison} », puis absorber les règles nouvelles (--absorber=<règle>).`,
    )
  }
  if (sortie.autres.length > 0) {
    ok = false
    ecrire('Biome, hors règles du design system (fichier illisible ou plugin en erreur) :')
    for (const a of sortie.autres) ecrire(`  ${a}`)
  }

  const verdict = appliquerCliquet(sortie.diagnostics, configuration.cliquet, {
    fichiers: partiel,
    absorber,
  })
  for (const e of verdict.echecs) {
    ok = false
    const niveau = regles.get(e.regle)?.niveau ?? '?'
    const quoi =
      e.permis === 0 ? 'paire nouvelle' : `${e.compte} infractions pour ${e.permis} au Cliquet`
    ecrire(`\n${e.fichier} — ${e.regle}, ${niveau} (${quoi}) :`)
    for (const d of e.diagnostics) ecrire(`  ${d.fichier}:${d.ligne}  ${d.message}`)
  }
  if (verdict.echecs.length > 0)
    ecrire(
      `\nLe Cliquet refuse toute infraction nouvelle : corriger le code (${REGLES}). Une règle Reflex se lève par « biome-ignore lint/plugin/<règle>: <raison> » ; une règle Floor ne se lève jamais.`,
    )

  const base = configurationDeLaBase(racine)
  // Une fonction de texte ou de citation déclarée par la branche révèle du texte que des règles de
  // texte ne lisaient pas : leur existant peut entrer au Cliquet, comme celui d'une règle nouvelle.
  const revelees = base ? reglesRevelees(base.configuration, configuration) : []
  const ajoutees = base
    ? entreesAjoutees(
        base.configuration.cliquet,
        verdict.cliquet,
        base.configuration.regles.filter((r) => !revelees.includes(r)),
        base.renommages,
      )
    : []
  if (ajoutees.length > 0) {
    ok = false
    ecrire(
      `\nEntrées du Cliquet ajoutées par rapport à ${base?.ref}, refusées (seule une règle que la branche active, ou une règle de texte dans la branche qui lui fait lire une fonction nouvelle, absorbe son existant) :`,
    )
    for (const a of ajoutees) ecrire(`  ${a}`)
  }

  const refus = verifierLevees(lireSources(racine, fichiers), regles)
  if (refus.length > 0) {
    ok = false
    ecrire('\nLevées refusées :')
    for (const r of refus) ecrire(`  ${r}`)
  }

  const desaccords = verifierAccord(racine)
  if (desaccords.length > 0) {
    ok = false
    ecrire('\nSkill et paquet en désaccord :')
    for (const d of desaccords) ecrire(`  ${d}`)
  }

  if (JSON.stringify(verdict.cliquet) !== JSON.stringify(trierCliquet(configuration.cliquet))) {
    ecrireConfiguration(racine, { ...configuration, cliquet: verdict.cliquet })
    for (const b of verdict.baisses) ecrire(`Cliquet à la baisse : ${b}`)
    if (absorber) ecrire(`Cliquet : existant absorbé pour ${absorber.join(', ')}`)
  }
  ecrire(
    ok
      ? `katalyx-design verifier : ok (${fichiers.length} fichiers, ${sortie.diagnostics.length} infractions, ${total(verdict.cliquet)} au Cliquet)`
      : 'katalyx-design verifier : ÉCHEC',
  )
  return ok
}
