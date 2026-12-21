// La bibliothèque fermée d'illustrations des présentations (#126, ADR 0019) : les SVG de
// `assets/illustrations/`, copiés tels quels dans `packages/design/illustrations/`, où
// `katalyx-doc` les lit pour les injecter en ligne. Chacun suit un contrat de format, que l'usine
// contrôle avant d'écrire : c'est lui qui laisse la couleur aux rôles (`currentColor`, la classe
// `accent`) et le trait de 4 px à la feuille des Composants.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** La racine exacte d'une illustration, ses attributs dans cet ordre. */
export const RACINE_D_UNE_ILLUSTRATION =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'

/** Les éléments interdits : du texte, des dégradés, des filtres, des images, des définitions. */
const INTERDITS = [
  'text',
  'tspan',
  'linearGradient',
  'radialGradient',
  'filter',
  'image',
  'defs',
  'style',
  'foreignObject',
]
/** Les attributs de couleur ou d'identité, interdits sur une forme. */
const ATTRIBUTS_INTERDITS = ['fill', 'stroke', 'color', 'style', 'stop-color', 'opacity', 'id']
const CLASSES = ['accent', 'plein']

/** Les fautes d'une illustration au contrat de format ; aucune si elle le respecte. */
export function verifierIllustration(fichier: string, svg: string): string[] {
  const fautes: string[] = []
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.svg$/.test(fichier))
    fautes.push(`nom hors kebab-case : « ${fichier} » (c'est le nom donné à data-k-illustration)`)
  const balises = [...svg.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*?)\/?>/g)]
  const [racine, ...formes] = balises
  if (racine?.[0] !== RACINE_D_UNE_ILLUSTRATION)
    fautes.push(
      `la racine doit être exactement ${RACINE_D_UNE_ILLUSTRATION}, sans width, height, style ni id`,
    )
  let accents = 0
  for (const [balise, nom = '', attributs = ''] of formes) {
    if (INTERDITS.includes(nom)) fautes.push(`<${nom}> interdit : ${balise}`)
    for (const [, attribut = ''] of attributs.matchAll(/([\w:-]+)\s*=/g))
      if (ATTRIBUTS_INTERDITS.includes(attribut))
        fautes.push(`attribut ${attribut} interdit sur une forme : ${balise}`)
    const classes = /\bclass="([^"]*)"/.exec(attributs)?.[1]?.split(/\s+/).filter(Boolean) ?? []
    for (const classe of classes.filter((c) => !CLASSES.includes(c)))
      fautes.push(`classe « ${classe} » : seules accent et plein sont permises : ${balise}`)
    if (classes.includes('accent')) {
      accents++
      if (nom !== 'circle' && nom !== 'rect')
        fautes.push(
          `l'accent est un disque ou un carré (<circle> ou <rect>), pas un <${nom}> : ${balise}`,
        )
    }
  }
  if (accents !== 1) fautes.push(`un seul élément accent attendu, ${accents} trouvé`)
  return fautes
}

/** Les illustrations du paquet, par chemin dans le paquet, et les fautes à leur contrat. */
export function illustrationsLivrees(dossierSources: string): {
  fichiers: Map<string, string>
  fautes: string[]
} {
  const fichiers = new Map<string, string>()
  const fautes: string[] = []
  let noms: string[]
  try {
    noms = readdirSync(dossierSources).filter((f) => f.endsWith('.svg'))
  } catch {
    return { fichiers, fautes }
  }
  for (const nom of noms.sort()) {
    const svg = readFileSync(join(dossierSources, nom), 'utf8')
    fautes.push(...verifierIllustration(nom, svg).map((f) => `assets/illustrations/${nom} : ${f}`))
    fichiers.set(`illustrations/${nom}`, svg)
  }
  return { fichiers, fautes }
}
