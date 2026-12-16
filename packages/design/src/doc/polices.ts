// Les polices du design system, vues par `katalyx-doc` : les familles permises, la couverture des
// glyphes publiée par le script `polices` (vérification 2), les noms PostScript des instances
// statiques que `pdffonts` doit lire (vérification 7), et les polices que Chrome a réellement
// employées pour chaque nœud (vérification 1), lues par son protocole de débogage.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CDPSession } from 'playwright-core'
import type { Faute } from './verifications.ts'

export const FAMILLES = ['Bricolage Grotesque', 'Schibsted Grotesk', 'JetBrains Mono']

/** Les plages de points de code couvertes par au moins une des polices, fusionnées et triées. */
export function lireCouverture(dossierDesPolices: string): [number, number][] {
  const couverture = JSON.parse(
    readFileSync(join(dossierDesPolices, 'couverture.json'), 'utf8'),
  ) as Record<string, string[]>
  const plages = Object.values(couverture)
    .flat()
    .map((plage) => {
      const [debut, fin = debut] = plage.split('-') as [string, string?]
      return [Number.parseInt(debut, 16), Number.parseInt(fin, 16)] as [number, number]
    })
    .sort((a, b) => a[0] - b[0])
  const fusion: [number, number][] = []
  for (const [debut, fin] of plages) {
    const derniere = fusion.at(-1)
    if (derniere && debut <= derniere[1] + 1) derniere[1] = Math.max(derniere[1], fin)
    else fusion.push([debut, fin])
  }
  return fusion
}

/** Un nom (nameID 6 : PostScript ; 1 : famille) d'un fichier TrueType, lu dans sa table `name`. */
function nomDeLaTable(octets: Buffer, identifiant: number): string | undefined {
  const tables = octets.readUInt16BE(4)
  for (let t = 0; t < tables; t++) {
    const entree = 12 + t * 16
    if (octets.toString('latin1', entree, entree + 4) !== 'name') continue
    const table = octets.readUInt32BE(entree + 8)
    const nombre = octets.readUInt16BE(table + 2)
    const chaines = table + octets.readUInt16BE(table + 4)
    for (let r = 0; r < nombre; r++) {
      const enreg = table + 6 + r * 12
      if (octets.readUInt16BE(enreg + 6) !== identifiant) continue
      const plateforme = octets.readUInt16BE(enreg)
      const longueur = octets.readUInt16BE(enreg + 8)
      const debut = chaines + octets.readUInt16BE(enreg + 10)
      const brut = octets.subarray(debut, debut + longueur)
      // Windows (3) écrit en UTF-16 BE, Macintosh (1) en un octet par caractère.
      return plateforme === 3
        ? Buffer.from(brut).swap16().toString('utf16le')
        : brut.toString('latin1')
    }
  }
  return undefined
}

/** Les noms PostScript des instances statiques livrées : les seules polices permises dans le PDF. */
export function nomsDesInstances(dossierDesPolices: string, identifiant = 6): Set<string> {
  const noms = new Set<string>()
  for (const fichier of readdirSync(dossierDesPolices).filter((f) => /-\d{3}\.ttf$/.test(f))) {
    const nom = nomDeLaTable(readFileSync(join(dossierDesPolices, fichier)), identifiant)
    if (nom) noms.add(nom)
  }
  return noms
}

/**
 * Les noms de famille que Chrome rapporte pour une police du design system : les trois familles, et
 * le nom de famille interne (nameID 1) de chaque instance statique, qui porte sa graisse hors des
 * quatre styles de base (« Bricolage Grotesque ExtraBold »).
 */
export function famillesEmployables(dossierDesPolices: string): Set<string> {
  return new Set([...FAMILLES, ...nomsDesInstances(dossierDesPolices, 1)])
}

interface Noeud {
  nodeId: number
  nodeType: number
  nodeName: string
  localName: string
  nodeValue: string
  attributes?: string[]
  children?: Noeud[]
}

/**
 * Vérification 1, côté rendu : chaque police que Chrome a employée pour dessiner un texte doit être
 * une police du design system chargée par le document, jamais une police du système. Les éléments
 * qui contiennent un caractère hors de la pile sont laissés à la vérification 2, qui le nomme.
 */
export async function policesEmployees(
  cdp: CDPSession,
  ignores: Set<string>,
  permises: Set<string>,
): Promise<Faute[]> {
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = (await cdp.send('DOM.getDocument', { depth: -1 })) as unknown as { root: Noeud }
  const fautes: Faute[] = []
  const vues = new Set<string>()

  const parcourir = async (noeud: Noeud, chemin: string, dansLeCorps: boolean) => {
    const enfants = (noeud.children ?? []).filter((e) => e.nodeType === 1)
    const avecTexte = (noeud.children ?? []).some(
      (e) => e.nodeType === 3 && e.nodeValue.trim() !== '',
    )
    if (dansLeCorps && avecTexte && !ignores.has(chemin)) {
      const { fonts } = (await cdp.send('CSS.getPlatformFontsForNode', {
        nodeId: noeud.nodeId,
      })) as {
        fonts: { familyName: string; isCustomFont: boolean }[]
      }
      for (const police of fonts) {
        if (police.isCustomFont && permises.has(police.familyName)) continue
        const cle = `${police.familyName}|${chemin}`
        if (vues.has(cle)) continue
        vues.add(cle)
        fautes.push({
          regle: 'police-hors-design-system',
          message: `${police.isCustomFont ? 'police' : 'police du système'} « ${police.familyName} » employée : ${chemin}`,
          passage: { chemin },
        })
      }
    }
    for (const enfant of enfants) {
      if (['script', 'style', 'template', 'head'].includes(enfant.localName)) continue
      const attributs = enfant.attributes ?? []
      const id = attributs[attributs.indexOf('id') + 1]
      const homonymes = enfants.filter((e) => e.localName === enfant.localName)
      const partie =
        attributs.includes('id') && id
          ? `${enfant.localName}#${id}`
          : homonymes.length > 1
            ? `${enfant.localName}:nth-of-type(${homonymes.indexOf(enfant) + 1})`
            : enfant.localName
      const suite =
        attributs.includes('id') && id ? partie : chemin === '' ? partie : `${chemin} > ${partie}`
      await parcourir(enfant, suite, dansLeCorps || enfant.localName === 'body')
    }
  }
  const html = (root.children ?? []).find((e) => e.localName === 'html')
  if (html) await parcourir(html, '', false)
  return fautes
}
