// Le X en images (#149, ADR 0023) : le Motif des documents, en deux fichiers qu'un site pose en
// `<img>`. Ses tracés sont ceux du symbole de `assets/logos/`, sans ses disques : aucun autre dessin
// du X n'existe dans le dépôt (le test de `katalyx-doc` garde l'égalité de ceux qu'il injecte). Ses
// couleurs sont les rôles d'Éditorial, les mêmes que `k-motif.css`.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { couleurCss } from './controles.ts'
import type { Source } from './lire.ts'

const SYMBOLE = 'symbole-noir.svg'
/** L'orange du logo (Fondation Logo), celui des deux diagonales fines du symbole. */
const ORANGE_DU_LOGO = '#E85431'

/** Le rôle des grandes diagonales dans chaque image ; les fines sont toujours en `accent`. */
const IMAGES = {
  'x-sur-clair': 'aplat',
  'x-sur-encre': 'fond-pierre',
} as const

/**
 * Les diagonales du symbole : ses seules formes à `fill-rule="evenodd"`, que ses disques n'ont pas.
 * Une grande, qui réunit les quatre branches, et deux fines à l'orange.
 */
function diagonales(svg: string): { fine: boolean; d: string }[] {
  return [...svg.matchAll(/<path fill-rule="evenodd"[^>]*? d="([^"]+)" fill="([^"]+)"\/>/g)].map(
    ([, d = '', fond]) => ({ fine: fond === ORANGE_DU_LOGO, d }),
  )
}

/** Les deux images du X, par chemin dans le paquet ; rien sans symbole. */
export function motifsLivres(
  dossierDesLogos: string,
  source: Source,
): { fichiers: Map<string, string>; fautes: string[] } {
  const fichiers = new Map<string, string>()
  const chemin = join(dossierDesLogos, SYMBOLE)
  if (!existsSync(chemin)) return { fichiers, fautes: [] }
  const symbole = readFileSync(chemin, 'utf8')
  const formes = diagonales(symbole)
  const cadre = /viewBox="([^"]+)"/.exec(symbole)?.[1]
  if (!cadre || formes.length !== 3 || formes.filter((f) => f.fine).length !== 2)
    return {
      fichiers,
      fautes: [
        `assets/logos/${SYMBOLE} : les trois diagonales du X (une grande, deux fines à l’orange) sont introuvables`,
      ],
    }
  const jetons = source.appliquer({ declinaison: 'editorial', theme: 'clair' })
  const couleur = (role: string) => {
    const jeton = jetons.get(role)
    if (!jeton) throw new Error(`${role} : rôle absent, le X l’emploie`)
    return couleurCss(jeton.valeur as { hex: string })
  }
  for (const [nom, grandes] of Object.entries(IMAGES)) {
    const corps = formes.map(
      (f) => `  <path fill="${couleur(f.fine ? 'accent' : grandes)}" d="${f.d}"/>`,
    )
    fichiers.set(
      `motif/${nom}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cadre}">\n${corps.join('\n')}\n</svg>\n`,
    )
  }
  return { fichiers, fautes: [] }
}
