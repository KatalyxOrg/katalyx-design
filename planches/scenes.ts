// Les scènes partagées (spec #117, récit 61) : les exemples nommés qu'une Planche, ou l'exemple
// d'un Modèle de la page de démonstration, exporte, et que les captures et le site de
// documentation consomment. Une scène est une fonction exportée, sans paramètre, au nom en
// PascalCase, qui rend du JSX :
//
//   export function IconeSeule() {
//     return <Button icon={<Trash2 />} aria-label="Supprimer le lead" />
//   }
//
// Son nom dans une balise d'exemple est ce nom en kebab-case (`bouton:icone-seule`). Le site
// montre le code de la scène tel qu'il est écrit : une scène s'écrit donc de façon lisible, avec
// les seuls Composants du paquet et des icônes, sans aide propre aux Planches. Les états forcés
// (`data-forcer`), propres aux captures, restent dans le `Rendu` de la Planche.

/** Les fichiers où vivent les scènes d'un composant, depuis la racine du dépôt, dans l'ordre. */
export const fichiersDeScenes = (composant: string): string[] => [
  `planches/${composant}.planche.tsx`,
  `planches/demonstration/${composant}.exemple.tsx`,
]

/** La disposition d'une scène qui rend un fragment : en ligne, à la ligne quand elle déborde. */
export const DISPOSITION = 'flex flex-wrap items-center gap-4'

export interface SceneLue {
  /** En kebab-case : le nom de la balise d'exemple. */
  nom: string
  /** Le nom de la fonction exportée. */
  fonction: string
  /** Le commentaire `/** … *\/` qui la précède, en une ligne : le titre de l'exemple. */
  titre?: string
  /**
   * Le code montré sous l'exemple : les imports qu'il emploie, puis le JSX que la scène rend (sans
   * le fragment qui l'enveloppe). Une scène qui emploie un composant du fichier lui-même (l'exemple
   * d'un Modèle) montre le fichier entier, qui se recopie tel quel.
   */
  code: string
}

const SCENE =
  /^(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\n)?export function ([A-Z][A-Za-z0-9]*)\(\) \{\n([\s\S]*?)\n\}$/gm

/** Le paquet tel qu'un Support l'importe, quel que soit le chemin pris dans ce dépôt. */
const PAQUET = /^(\.\.\/)+packages\/design\/src\/react\/index\.ts$/

function desindenter(lignes: string[]): string[] {
  const marge = Math.min(
    ...lignes.filter((l) => l.trim() !== '').map((l) => /^ */.exec(l)?.[0].length ?? 0),
  )
  return lignes.map((l) => l.slice(Number.isFinite(marge) ? marge : 0))
}

/**
 * Ce que le site montre d'une scène : le JSX qu'elle rend (`return <X />` ou `return (…)`), sans
 * le fragment qui l'enveloppe ; ou, si elle a un état ou des gestionnaires avant son `return`, la
 * fonction entière, sans `export`.
 */
function extrait(fonction: string, corps: string): string {
  const lignes = corps.split('\n')
  const debut = lignes.findIndex((l) => /^\s*return\b/.test(l))
  if (debut !== 0) return `function ${fonction}() {\n${corps}\n}`
  const premiere = lignes[0] ?? ''
  let jsx: string[]
  if (/return \($/.test(premiere)) {
    const fin = lignes.findLastIndex((l) => /^\s*\)$/.test(l))
    jsx = desindenter(lignes.slice(1, fin))
  } else jsx = desindenter([premiere.replace(/^\s*return\s+/, ''), ...lignes.slice(1)])
  if (jsx[0]?.trim() === '<>' && jsx.at(-1)?.trim() === '</>') jsx = desindenter(jsx.slice(1, -1))
  return jsx.join('\n').trim()
}

/** Les imports d'un fichier (sauf les types) : le nom importé et son module, tel qu'un Support l'écrit. */
function imports(source: string): Map<string, string> {
  const resultat = new Map<string, string>()
  for (const m of source.matchAll(/^import (?!type\b)([\s\S]*?) from '([^']+)'/gm)) {
    const module = PAQUET.test(m[2] ?? '') ? '@katalyx/design/react' : (m[2] ?? '')
    const clause = m[1] ?? ''
    const nommes = /\{([\s\S]*)\}/.exec(clause)?.[1] ?? ''
    for (const nom of nommes.split(','))
      if (nom.trim() && !nom.trim().startsWith('type ')) resultat.set(nom.trim(), module)
    const parDefaut = /^(\w+)/.exec(clause.trim())?.[1]
    if (parDefaut) resultat.set(parDefaut, module)
  }
  return resultat
}

/** Les noms déclarés au premier niveau du fichier : une scène qui en emploie un n'est pas seule. */
const locaux = (source: string) =>
  [...source.matchAll(/^(?:export )?(?:const|function|let|interface|type) (\w+)/gm)].map(
    (m) => m[1] ?? '',
  )

const employe = (extrait: string, nom: string) =>
  new RegExp(`(?<![\\w.'"-])${nom}(?![\\w'"-])`).test(extrait)

function code(source: string, fonction: string, extraitDeScene: string): string {
  if (locaux(source).some((nom) => nom !== fonction && employe(extraitDeScene, nom)))
    return source.trim()
  const parModule = new Map<string, string[]>()
  for (const [nom, module] of imports(source))
    if (employe(extraitDeScene, nom)) parModule.set(module, [...(parModule.get(module) ?? []), nom])
  const ordre = (module: string) =>
    module === 'react' ? 0 : module === '@katalyx/design/react' ? 1 : 2
  const lignes = [...parModule]
    .sort(([a], [b]) => ordre(a) - ordre(b) || a.localeCompare(b))
    .map(([module, noms]) => `import { ${noms.sort().join(', ')} } from '${module}'`)
  return `${lignes.join('\n')}\n\n${extraitDeScene}`
}

/** `IconeSeule` → `icone-seule`. */
export const enKebab = (fonction: string) =>
  fonction
    .replace(/(?<=[a-z0-9])([A-Z])/g, '-$1')
    .replace(/(?<=[A-Z])([A-Z][a-z])/g, '-$1')
    .toLowerCase()

/** Les scènes d'un fichier, dans leur ordre. */
export function lireScenes(source: string): SceneLue[] {
  return [...source.matchAll(SCENE)].map((m) => {
    const titre = (m[1] ?? '')
      .replace(/^\s*\*\s?/gm, ' ')
      .replace(/\s+/g, ' ')
      .replace(/`/g, '')
      .trim()
    return {
      nom: enKebab(m[2] ?? ''),
      fonction: m[2] ?? '',
      ...(titre ? { titre } : {}),
      code: code(source, m[2] ?? '', extrait(m[2] ?? '', m[3] ?? '')),
    }
  })
}
