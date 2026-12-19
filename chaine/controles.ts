// Les contrôles de la source des jetons (ADR 0009) : nommage, `$description`, `usage` / `eviter`,
// valeur sombre de chaque rôle de Produit, permutation exclue, paires de contraste WCAG. Si l'un
// d'eux échoue, `pnpm design:tokens` n'écrit rien. Copié de la chaîne de Kather puis adapté.
import { contraste } from './contraste.ts'
import {
  type Declinaison,
  EXTENSION,
  estPrimitif,
  type Jeton,
  jetonsDe,
  PERMUTATIONS_EXCLUES,
  type Permutation,
  type Source,
} from './lire.ts'

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/
/** Les mots d'état : un rôle ne porte pas d'état, le survol se construit dans le Composant. */
const ETAT = /(^|-)(survol|presse|hover|pressed|active|actif)(-|$)/
const FICHIER_SOMBRE = (source: Source) => source.contextes.get('theme.sombre') ?? []

/** Les permutations émises : toutes celles des modificateurs, moins les exclues. */
export function permutations(source: Source): Permutation[] {
  const valeurs = (m: string) =>
    [...source.contextes.keys()]
      .filter((k) => k.startsWith(`${m}.`))
      .map((k) => k.slice(m.length + 1))
  return valeurs('declinaison').flatMap((declinaison) =>
    valeurs('theme')
      .map((theme) => ({ declinaison, theme }) as Permutation)
      .filter(
        (p) =>
          !PERMUTATIONS_EXCLUES.some((e) => e.declinaison === p.declinaison && e.theme === p.theme),
      ),
  )
}

const clair = (source: Source, declinaison: Declinaison) =>
  source.appliquer({ declinaison, theme: 'clair' })

/** Les bornes d'un rôle fluide : deux dimensions en px, la plus étroite d'abord (#109). */
function bornesFluides(min: unknown, max: unknown): boolean {
  const px = (m: unknown): m is { value: number; unit: 'px' } =>
    typeof m === 'object' && m !== null && (m as { unit?: unknown }).unit === 'px'
  return px(min) && px(max) && min.value < max.value
}

export function verifierSource(source: Source): string[] {
  const fautes = new Set<string>()
  for (const declinaison of ['editorial', 'produit'] as const)
    for (const j of clair(source, declinaison).values()) {
      if (!j.nom.split('.').every((s) => KEBAB.test(s)))
        fautes.add(`${j.nom} : nom hors du français ASCII en kebab-case (source-des-jetons)`)
      else if (ETAT.test(j.nom))
        fautes.add(`${j.nom} : un nom de jeton ne porte pas d’état (source-des-jetons)`)
      const v = j.valeur as { colorSpace?: string; hex?: string }
      if (j.type === 'color' && (v.colorSpace !== 'srgb' || !/^#[0-9a-f]{6}$/.test(v.hex ?? '')))
        fautes.add(`${j.nom} : couleur hors sRGB ou sans hex (source-des-jetons)`)
      // La rampe est teintée vers l'orange : ni noir ni blanc purs (hallmark n° 7a, ADR 0002).
      else if (j.type === 'color' && /^#(000000|ffffff)$/.test(v.hex ?? ''))
        fautes.add(`${j.nom} : noir ou blanc purs (noir-ou-blanc-purs)`)
      if (estPrimitif(j.nom)) continue
      // Une taille fluide part d'un primitif du Socle, et finit à un autre (#109).
      if (
        j.katalyx.fluide !== undefined &&
        (j.min === undefined ||
          !estPrimitif(j.katalyx.fluide) ||
          j.alias === undefined ||
          !estPrimitif(j.alias))
      )
        fautes.add(
          `${j.nom} : un rôle fluide va d’un primitif de la source à un autre (source-des-jetons)`,
        )
      else if (j.katalyx.fluide !== undefined && !bornesFluides(j.min, j.valeur))
        fautes.add(
          `${j.nom} : un rôle fluide va d’une dimension en px à une plus grande (source-des-jetons)`,
        )
      if (!j.description) fautes.add(`${j.nom} : $description absente (source-des-jetons)`)
      for (const champ of ['usage', 'eviter'] as const)
        if (!j.katalyx[champ])
          fautes.add(`${j.nom} : ${champ} absent de l’extension ${EXTENSION} (source-des-jetons)`)
    }
  return [...fautes]
}

/**
 * Chaque rôle de couleur de Produit a sa valeur sombre écrite à la main : sans elle, le clair
 * servirait en sombre sans que rien ne le dise. Et aucun jeton d'Éditorial n'en a : la
 * permutation (Éditorial, sombre) est exclue.
 */
export function verifierValeursSombres(source: Source): string[] {
  const fichiers = FICHIER_SOMBRE(source)
  const sombre = new Set(fichiers.flatMap((f) => jetonsDe(source.fichiers.get(f))))
  const produit = clair(source, 'produit')
  const manquantes = [...produit.values()]
    .filter((j) => j.type === 'color' && !estPrimitif(j.nom) && !sombre.has(j.nom))
    .map((j) => `${j.nom} : sans valeur sombre dans ${fichiers.join(', ')} (valeur-sombre)`)
  const editorial = clair(source, 'editorial')
  const exclues = [...sombre]
    .filter((nom) => editorial.has(nom) && !produit.has(nom))
    .map(
      (nom) =>
        `${nom} : valeur sombre d’un jeton d’Éditorial, permutation exclue (editorial, sombre) (valeur-sombre)`,
    )
  return [...manquantes, ...exclues]
}

/** Une couleur de jeton en CSS : `#rrggbb`, ou `rgba()` pour un calque translucide. */
export function couleurCss({ hex, alpha = 1 }: { hex: string; alpha?: number }): string {
  if (alpha === 1) return hex
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** Chaque paire déclarée tient, dans chaque permutation émise, aplats compris (ADR 0012). */
export function verifierContrastes(source: Source): string[] {
  const fautes: string[] = []
  for (const p of permutations(source)) {
    const jetons = source.appliquer(p)
    const css = (nom: string): string => {
      if (nom.startsWith('#')) return nom
      const j = jetons.get(nom)
      if (!j || j.type !== 'color')
        throw new Error(`${nom} : jeton de couleur inconnu dans une paire`)
      return couleurCss(j.valeur as { hex: string; alpha?: number })
    }
    const ou = `${p.declinaison}, ${p.theme}`
    for (const j of jetons.values() as Iterable<Jeton>) {
      if (j.type !== 'color' || estPrimitif(j.nom)) continue
      if (!j.katalyx.contraste) {
        fautes.push(`${j.nom} : paires de contraste non déclarées (contraste: []) (${ou})`)
        continue
      }
      for (const { sur, min } of j.katalyx.contraste) {
        const ratio = contraste(css(j.nom), (Array.isArray(sur) ? sur : [sur]).map(css))
        if (ratio < min)
          fautes.push(
            `${j.nom} sur ${Array.isArray(sur) ? sur.join(' + ') : sur} (${p.theme}, ${p.declinaison}) : ${ratio.toFixed(2)}:1 sous ${min}:1 (contraste-des-paires)`,
          )
      }
    }
  }
  return fautes
}
