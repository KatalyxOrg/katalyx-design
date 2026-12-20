// Le code du bac à sable d'un Composant Produit (spec #117, récits 36 et 39) : le Composant réglé,
// tel qu'un Support le recopie. Il n'écrit que les props qui s'écartent de leur défaut, et chaque
// texte de façon que JSX le lise tel qu'il a été saisi : une accolade, un chevron ou une entité
// (`&lt;`) passent par une chaîne.
import { ENFANTS, type Litteral, type Valeurs } from '../bacs/bac.ts'
import type { Controle } from './fiche.ts'

/** Une prop d'élément telle que le code l'écrit (une icône), et ce qu'elle importe. */
export interface ElementDuCode {
  prop: string
  code: string
  module: string
  noms: string[]
}

export interface BacDuCode {
  /** Le Composant exporté par le paquet. */
  nom: string
  controles: Controle[]
  elements: ElementDuCode[]
  fixes: Record<string, Litteral>
}

/** Au-delà, le JSX met une prop par ligne. */
const LARGEUR = 80

/** Ce que JSX ne lit pas tel quel dans un texte ou une valeur d'attribut. */
const SPECIAL_DANS_LE_TEXTE = /[{}<>&\n]/
const SPECIAL_DANS_L_ATTRIBUT = /["&\n]/

/** Une chaîne JavaScript entre apostrophes droites, comme le code du dépôt. */
const chaine = (v: string) =>
  `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`

/** Une valeur en littéral JavaScript : un tableau d'objets s'écrit un élément par ligne. */
function litteral(v: Litteral, marge = ''): string {
  if (typeof v === 'string') return chaine(v)
  if (typeof v !== 'object') return String(v)
  if (Array.isArray(v)) {
    if (v.length === 0) return '[]'
    const dedans = `${marge}  `
    return `[\n${v.map((e) => `${dedans}${litteral(e, dedans)},`).join('\n')}\n${marge}]`
  }
  const champs = Object.entries(v).map(([k, e]) => `${k}: ${litteral(e, marge)}`)
  return champs.length === 0 ? '{}' : `{ ${champs.join(', ')} }`
}

/** Une prop dans le code : `prop`, `prop="texte"`, `prop={'texte'}` ou `prop={valeur}`. */
function enCode(prop: string, v: Litteral): string {
  if (v === true) return prop
  if (typeof v === 'string')
    return SPECIAL_DANS_L_ATTRIBUT.test(v) ? `${prop}={${chaine(v)}}` : `${prop}="${v}"`
  return `${prop}={${litteral(v)}}`
}

/** Le code du Composant réglé : les props qui s'écartent de leur défaut, dans l'ordre du Contrat. */
export function codeDuBac(bac: BacDuCode, valeurs: Valeurs): string {
  const props: string[] = []
  for (const c of bac.controles) {
    const v = valeurs[c.prop]
    if (c.prop === ENFANTS) continue
    if (c.sorte === 'case') {
      if (v !== c.defaut) props.push(v ? c.prop : `${c.prop}={false}`)
    } else if (typeof v === 'string' && v !== '' && v !== c.defaut) props.push(enCode(c.prop, v))
  }
  for (const [prop, v] of Object.entries(bac.fixes)) props.push(enCode(prop, v))
  const elements = bac.elements.filter((e) => valeurs[e.prop] === true)
  for (const e of elements) props.push(`${e.prop}={${e.code}}`)
  const modules = new Map<string, string[]>([['@katalyx/design/react', [bac.nom]]])
  for (const e of elements) modules.set(e.module, [...(modules.get(e.module) ?? []), ...e.noms])
  const imports = [...modules]
    .map(([module, noms]) => `import { ${[...new Set(noms)].sort().join(', ')} } from '${module}'`)
    .join('\n')
  const enfants = valeurs[ENFANTS]
  const texte =
    typeof enfants === 'string' && enfants !== ''
      ? SPECIAL_DANS_LE_TEXTE.test(enfants)
        ? `{${chaine(enfants)}}`
        : enfants
      : undefined
  const fin = texte === undefined ? ' />' : `>${texte}</${bac.nom}>`
  const enLigne = `<${bac.nom}${props.map((p) => ` ${p}`).join('')}${fin}`
  const jsx =
    enLigne.length <= LARGEUR && !enLigne.includes('\n')
      ? enLigne
      : `<${bac.nom}\n${props.map((p) => `  ${p.replace(/\n/g, '\n  ')}`).join('\n')}\n${fin.trimStart()}`
  return `${imports}\n\n${jsx}`
}
