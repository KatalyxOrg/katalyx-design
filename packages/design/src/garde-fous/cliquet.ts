// Le Cliquet (ADR 0015) : les diagnostics des plugins sont comptés par paire (fichier, règle) et
// comparés à la clé `cliquet` de `katalyx-design.json`. Un compte qui monte ou une paire nouvelle
// échoue ; un compte qui baisse réécrit le Cliquet à la baisse. Seule l'option `absorber`, employée
// par la PR qui active une règle ou monte le paquet, y fait entrer l'existant. Ces entrées sont une
// dette, pas des Levées. Copié des garde-fous de Kather (`cliquet.ts`).

/** Un diagnostic d'un plugin GritQL, rapporté à l'identifiant de sa règle. */
export interface Diagnostic {
  /** Chemin POSIX depuis la racine du Support. */
  fichier: string
  regle: string
  ligne: number
  message: string
}

/** Par fichier, par règle, le nombre d'infractions héritées tolérées. */
export type Cliquet = Record<string, Record<string, number>>

export interface Depassement {
  fichier: string
  regle: string
  compte: number
  permis: number
  diagnostics: Diagnostic[]
}

export interface Verdict {
  echecs: Depassement[]
  /** Le Cliquet à écrire : jamais plus haut que celui reçu, sauf règle absorbée. */
  cliquet: Cliquet
  /** Les comptes qui ont baissé, « fichier règle avant → après ». */
  baisses: string[]
}

export interface OptionsCliquet {
  /** Ne juger que ces fichiers : le Cliquet des autres reste tel quel. */
  fichiers?: string[]
  /** Faire entrer l'existant de ces règles dans le Cliquet. */
  absorber?: string[]
}

const parOrdre = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Trie fichiers et règles, et retire les paires à zéro : le fichier écrit reste stable. */
export function trierCliquet(cliquet: Cliquet): Cliquet {
  const trie: Cliquet = {}
  for (const fichier of Object.keys(cliquet).sort(parOrdre)) {
    const regles = cliquet[fichier] ?? {}
    const gardees = Object.keys(regles)
      .sort(parOrdre)
      .filter((regle) => (regles[regle] ?? 0) > 0)
    if (gardees.length > 0)
      trie[fichier] = Object.fromEntries(gardees.map((regle) => [regle, regles[regle] ?? 0]))
  }
  return trie
}

export function appliquerCliquet(
  diagnostics: Diagnostic[],
  cliquet: Cliquet,
  options: OptionsCliquet = {},
): Verdict {
  const juges = options.fichiers ? new Set(options.fichiers) : undefined
  const absorbees = new Set(options.absorber ?? [])

  const parPaire = new Map<string, Diagnostic[]>()
  for (const d of diagnostics) {
    const cle = `${d.fichier}\0${d.regle}`
    parPaire.set(cle, [...(parPaire.get(cle) ?? []), d])
  }

  const echecs: Depassement[] = []
  const baisses: string[] = []
  const nouveau: Cliquet = {}
  const poser = (fichier: string, regle: string, compte: number) => {
    nouveau[fichier] = { ...nouveau[fichier], [regle]: compte }
  }

  // Les paires des fichiers non jugés restent ; celles des fichiers jugés ne survivent que par
  // leurs diagnostics.
  for (const [fichier, regles] of Object.entries(cliquet)) {
    for (const [regle, permis] of Object.entries(regles)) {
      if (juges && !juges.has(fichier)) poser(fichier, regle, permis)
      else if (!parPaire.has(`${fichier}\0${regle}`) && permis > 0)
        baisses.push(`${fichier} ${regle} ${permis} → 0`)
    }
  }

  for (const liste of parPaire.values()) {
    const { fichier, regle } = liste[0] as Diagnostic
    const compte = liste.length
    const permis = cliquet[fichier]?.[regle] ?? 0
    if (absorbees.has(regle)) poser(fichier, regle, compte)
    else if (compte > permis) {
      echecs.push({ fichier, regle, compte, permis, diagnostics: liste })
      if (permis > 0) poser(fichier, regle, permis)
    } else {
      if (compte < permis) baisses.push(`${fichier} ${regle} ${permis} → ${compte}`)
      poser(fichier, regle, compte)
    }
  }

  echecs.sort((a, b) => parOrdre(a.fichier, b.fichier) || parOrdre(a.regle, b.regle))
  return { echecs, cliquet: trierCliquet(nouveau), baisses: baisses.sort(parOrdre) }
}

/**
 * Les entrées qui montent par rapport à la base de la branche pour une règle déjà active à la base :
 * une entrée écrite à la main pour faire passer du code. Seule une règle que la branche active (une
 * montée du paquet) peut faire entrer son existant. La comparaison se fait par paire (fichier,
 * règle) : une infraction corrigée dans un fichier n'en paie pas une nouvelle dans un autre. Seul un
 * fichier renommé (`renommages` : nouveau chemin → chemin à la base) emporte ses entrées.
 */
export function entreesAjoutees(
  base: Cliquet,
  actuel: Cliquet,
  activesALaBase: string[],
  renommages: ReadonlyMap<string, string> = new Map(),
): string[] {
  const actives = new Set(activesALaBase)
  const refus: string[] = []
  for (const [fichier, regles] of Object.entries(trierCliquet(actuel)))
    for (const [regle, compte] of Object.entries(regles)) {
      const ancien = renommages.get(fichier)
      const avant = base[fichier]?.[regle] ?? (ancien ? base[ancien]?.[regle] : undefined) ?? 0
      if (actives.has(regle) && compte > avant)
        refus.push(`${fichier} ${regle} : ${compte} au Cliquet pour ${avant} à la base`)
    }
  return refus
}
