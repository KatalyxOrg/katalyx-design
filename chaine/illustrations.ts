// La bibliothèque fermée d'illustrations (#147, ADR 0022) : une source par dessin dans
// `assets/illustrations/`, où chaque forme nomme son rôle et jamais sa couleur. L'usine en contrôle le
// contrat de format, puis en tire deux images prêtes à poser, Disque compris : `<nom>.svg` sur le
// papier, `<nom>-pierre.svg` sur le Pierre. Un site les pose telles quelles ; `katalyx-doc` injecte la
// première en ligne, et sa feuille y choisit le Disque par les mêmes classes.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { couleurCss } from './controles.ts'
import type { Source } from './lire.ts'

/** La racine exacte d'une source. */
const RACINE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">'

const ROLES = ['encre', 'papier', 'pierre', 'orange', 'fond'] as const
type Role = (typeof ROLES)[number]

/** La primitive de chaque rôle. Le fond est la couleur du Disque : elle dépend de l'image. */
const PRIMITIVES = {
  encre: 'couleur.neutre.950',
  papier: 'couleur.neutre.0',
  pierre: 'couleur.pierre.moyen',
  orange: 'couleur.orange.aplat',
} as const

/** Ce que deviennent le fond et les formes Pierre sur chaque Disque. */
const DISQUES = {
  '': { fond: 'papier', pierre: 'pierre' },
  '-pierre': { fond: 'pierre', pierre: 'papier' },
} as const

const FORMES = ['path', 'rect', 'circle', 'ellipse']
const ATTRIBUTS = [
  ...['class', 'transform', 'stroke-width'],
  ...['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r'],
]
/** Le trait le plus fin, sur 400 : environ 3 px dans un Disque de 160 px, le plus petit permis. */
const TRAIT_MINIMAL = 8

/** Une balise ouvrante, ses attributs entre guillemets doubles, ou une balise fermante. */
const BALISES = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"<>]*")*)\s*(\/?)>/g
const COMMENTAIRES = /<!--[\s\S]*?-->\s*/g
const attributsDe = (texte: string) =>
  [...texte.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m): [string, string] => [m[1] ?? '', m[2] ?? ''])
const classesDe = (attributs: Map<string, string>) =>
  (attributs.get('class') ?? '').split(/\s+/).filter(Boolean)

/** Le rôle d'une classe, et si la forme est un trait ; `undefined` si la classe n'en est pas un. */
function roleDe(classe: string): { role: Role; trait: boolean } | undefined {
  const trait = classe.startsWith('trait-')
  const role = ROLES.find((r) => r === (trait ? classe.slice('trait-'.length) : classe))
  return role && { role, trait }
}

/** Les fautes d'une forme à son rôle et à son épaisseur. */
function fautesDeLaForme(balise: string, attributs: Map<string, string>): string[] {
  const classes = classesDe(attributs)
  const roles = classes.flatMap((c) => roleDe(c) ?? [])
  const detour = classes.includes('detour')
  const fautes = classes
    .filter((c) => c !== 'detour' && !roleDe(c))
    .map((c) => `classe « ${c} » inconnue (${ROLES.join(', ')}, trait-<rôle>, detour) : ${balise}`)
  if (roles.length !== 1) fautes.push(`un seul rôle attendu, ${roles.length} trouvé(s) : ${balise}`)
  const trait = roles[0]?.trait ?? false
  const epaisseur = attributs.get('stroke-width')
  if (trait && detour) fautes.push(`un trait n'a pas de detour : ${balise}`)
  if ((trait || detour) && !(Number(epaisseur) >= TRAIT_MINIMAL))
    fautes.push(`stroke-width de ${TRAIT_MINIMAL} au moins attendu : ${balise}`)
  if (!trait && !detour && epaisseur !== undefined)
    fautes.push(`stroke-width sur une forme pleine, sans la classe detour : ${balise}`)
  return fautes
}

/**
 * Les fautes d'écriture d'une source : ce que `BALISES` ne lit pas passerait tel quel dans les images,
 * et chaque balise se ferme à sa place, la racine en dernier.
 */
function fautesDEcriture(svg: string): string[] {
  const reste = svg.replace(BALISES, '').trim()
  const fautes = reste === '' ? [] : [`illisible (texte, ou attribut mal écrit) : ${reste}`]
  const ouvertes: string[] = []
  let racineFermee = false
  for (const [balise, fermante, nom = '', , seule] of svg.matchAll(BALISES)) {
    const juste = racineFermee ? false : fermante ? ouvertes.pop() === nom : true
    if (!juste) return [...fautes, `mal fermé : ${balise}`]
    if (!fermante && !seule) ouvertes.push(nom)
    racineFermee = ouvertes.length === 0
  }
  return ouvertes.length > 0 ? [...fautes, `mal fermé : <${ouvertes.join('>, <')}>`] : fautes
}

/** Les fautes d'une source au contrat de format ; aucune si elle le respecte. */
function verifierIllustration(fichier: string, source: string): string[] {
  const svg = source.replace(COMMENTAIRES, '')
  const fautes = fautesDEcriture(svg)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.svg$/.test(fichier))
    fautes.push(`nom hors kebab-case : « ${fichier} » (c'est le nom donné à data-k-illustration)`)
  if (fichier.endsWith('-pierre.svg'))
    fautes.push('nom en « -pierre » : il est réservé à la version sur le Pierre, que l’usine écrit')
  const [racine, ...balises] = [...svg.matchAll(BALISES)].filter(([, fermante]) => !fermante)
  if (racine?.[0] !== RACINE) fautes.push(`la racine doit être exactement ${RACINE}`)
  let formes = 0
  for (const [balise, , nom = '', texte = ''] of balises) {
    const ecrits = attributsDe(texte)
    const attributs = new Map(ecrits)
    if (attributs.size < ecrits.length) fautes.push(`attribut en double : ${balise}`)
    if (nom !== 'g' && !FORMES.includes(nom)) {
      fautes.push(`<${nom}> interdit (${FORMES.join(', ')} et g sont permis) : ${balise}`)
      continue
    }
    const permis = nom === 'g' ? ['transform'] : ATTRIBUTS
    for (const attribut of attributs.keys())
      if (!permis.includes(attribut)) fautes.push(`attribut ${attribut} interdit : ${balise}`)
    for (const [, fonction = ''] of (attributs.get('transform') ?? '').matchAll(
      /([a-zA-Z]+)\s*\(/g,
    ))
      if (!['translate', 'rotate'].includes(fonction))
        fautes.push(`${fonction} interdit dans transform (translate et rotate seuls) : ${balise}`)
    if (nom === 'g') continue
    formes++
    fautes.push(...fautesDeLaForme(balise, attributs))
  }
  if (formes === 0) fautes.push('aucune forme')
  return fautes
}

/**
 * L'image d'une source sur un Disque : chaque rôle y prend sa couleur. Le dessin est découpé un peu en
 * dedans du bord, que le Disque garde : une masse de la couleur de la page mordrait le rond.
 */
function peindre(
  nom: string,
  svg: string,
  disque: keyof typeof DISQUES,
  couleurs: Record<keyof typeof PRIMITIVES, string>,
): string {
  const sur: Record<Role, string> = {
    ...couleurs,
    fond: couleurs[DISQUES[disque].fond],
    pierre: couleurs[DISQUES[disque].pierre],
  }
  const corps = svg
    .replace(COMMENTAIRES, '')
    .replace(RACINE, '')
    .replace(/<\/svg>\s*$/, '')
    .trim()
    .replace(/ class="([^"]*)"/g, (attribut, classes: string) => {
      const { role, trait } = classes.split(/\s+/).flatMap((c) => roleDe(c) ?? [])[0] ?? {
        role: 'fond' as const,
        trait: false,
      }
      if (trait) return `${attribut} fill="none" stroke="${sur[role]}"`
      const detour = / ?\bdetour\b/.test(classes)
        ? ` stroke="${sur.fond}" paint-order="stroke"`
        : ''
      return `${attribut} fill="${sur[role]}"${detour}`
    })
  const id = `k-illustration-${nom}${disque}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <clipPath id="${id}"><circle cx="200" cy="200" r="188"/></clipPath>
  <circle class="fond" fill="${sur.fond}" cx="200" cy="200" r="200"/>
  <g clip-path="url(#${id})">
  ${corps}
  </g>
</svg>
`
}

/** Les images du paquet, par chemin dans le paquet, et les fautes des sources à leur contrat. */
export function illustrationsLivrees(
  dossier: string,
  source: Source,
): { fichiers: Map<string, string>; fautes: string[] } {
  const fichiers = new Map<string, string>()
  const fautes: string[] = []
  if (!existsSync(dossier)) return { fichiers, fautes }
  const jetons = source.appliquer({ declinaison: 'editorial', theme: 'clair' })
  const valeur = (role: keyof typeof PRIMITIVES) => {
    const jeton = jetons.get(PRIMITIVES[role])
    if (!jeton) fautes.push(`${PRIMITIVES[role]} : jeton absent, les illustrations l’emploient`)
    return jeton ? couleurCss(jeton.valeur as { hex: string }) : ''
  }
  const couleurs = {
    encre: valeur('encre'),
    papier: valeur('papier'),
    pierre: valeur('pierre'),
    orange: valeur('orange'),
  }
  for (const fichier of readdirSync(dossier)
    .filter((f) => f.endsWith('.svg'))
    .sort()) {
    const svg = readFileSync(join(dossier, fichier), 'utf8')
    fautes.push(
      ...verifierIllustration(fichier, svg).map((f) => `assets/illustrations/${fichier} : ${f}`),
    )
    const nom = fichier.replace(/\.svg$/, '')
    for (const disque of Object.keys(DISQUES) as (keyof typeof DISQUES)[])
      fichiers.set(`illustrations/${nom}${disque}.svg`, peindre(nom, svg, disque, couleurs))
  }
  return { fichiers, fautes }
}
