// La lecture des marqueurs d'un document (`data-k-…`) et la réécriture de leurs emplacements.
//
// La source est lue par parse5, comme dans `corriger.ts` : il suit les règles de HTML comme Chrome
// et donne la place de chaque élément. Un marqueur en commentaire, dans un `<script>`, un `<style>`
// ou la valeur d'un autre attribut n'en est donc pas un. Le contenu d'un `<template>` compte : un
// script peut l'afficher. On ne remplace qu'aux places lues, le reste garde ses octets.
import { type DefaultTreeAdapterTypes, parse, parseFragment } from 'parse5'

type Noeud = DefaultTreeAdapterTypes.ChildNode
type Parent = DefaultTreeAdapterTypes.ParentNode
export type Element = DefaultTreeAdapterTypes.Element

/** Un passage de la source, de `debut` à `fin` (exclue), et ce qui le remplace. */
export interface Retouche {
  debut: number
  fin: number
  par: string
}

const estElement = (noeud: Noeud | Parent): noeud is Element => 'tagName' in noeud
const estBlanc = (noeud: Noeud) =>
  noeud.nodeName === '#text' && 'value' in noeud && !noeud.value.trim()

const enfants = (parent: Parent): Noeud[] =>
  'content' in parent
    ? (parent as DefaultTreeAdapterTypes.Template).content.childNodes
    : parent.childNodes

/** Les enfants d'un élément, sans les blancs. */
export const contenu = (element: Element): Noeud[] => enfants(element).filter((n) => !estBlanc(n))

/** Les éléments de la source, dans l'ordre du document. Un fragment se lit sans `<html>` autour. */
export function lireLesElements(html: string): Element[] {
  const options = { sourceCodeLocationInfo: true }
  const document = parse(html, options)
  // Sans doctype ni balise de structure écrite, c'est un fragment : une ligne de tableau y compte.
  const racine = document.childNodes.find(estElement)
  const estUnDocument =
    document.childNodes.some((n) => n.nodeName === '#documentType') ||
    [racine, ...(racine?.childNodes ?? [])].some((n) => n?.sourceCodeLocation)
  const lus: Element[] = []
  const parcourir = (parent: Parent) => {
    for (const enfant of enfants(parent)) {
      if (!estElement(enfant)) continue
      lus.push(enfant)
      parcourir(enfant)
    }
  }
  parcourir(estUnDocument ? document : parseFragment(html, options))
  return lus
}

/** La valeur d'un attribut, entités décodées ; en double, le premier compte. */
export const attribut = (element: Element, nom: string): string | undefined =>
  element.attrs.find((a) => a.name === nom)?.value

/** Les classes, séparées par les seuls blancs de HTML : une espace insécable n'en est pas un. */
export const classes = (element: Element): string[] =>
  (attribut(element, 'class') ?? '').split(/[\t\n\f\r ]+/).filter((c) => c !== '')

/** Le parent d'un élément, si c'est un élément qui porte cette classe. */
export function parentDeClasse(element: Element | undefined, classe: string): Element | undefined {
  const parent = element?.parentNode
  return parent && estElement(parent) && classes(parent).includes(classe) ? parent : undefined
}

/** Ce qui ne s'affiche pas : un bloc qui n'est précédé que de cela ouvre le document. */
const SANS_RENDU = ['script', 'style', 'template', 'link', 'meta', 'noscript']

/** Vrai si rien ne s'affiche avant l'élément dans son document. */
export function ouvreLeDocument(element: Element): boolean {
  let noeud = element
  while (noeud.tagName !== 'body') {
    const parent = noeud.parentNode
    if (!parent) return true
    const avant = enfants(parent).slice(0, enfants(parent).indexOf(noeud))
    if (
      avant.some((n) =>
        estElement(n) ? !SANS_RENDU.includes(n.tagName) : n.nodeName === '#text' && !estBlanc(n),
      )
    )
      return false
    if (!estElement(parent)) return true
    noeud = parent
  }
  return true
}

/** Une valeur écrite entre guillemets doubles. */
export const echapper = (valeur: string) =>
  valeur
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    // Écrit tel quel, il serait relu comme un saut de ligne.
    .replaceAll('\r', '&#13;')

/** La place de la balise ouvrante d'un élément écrit dans la source. */
export function baliseOuvrante(element: Element): { debut: number; fin: number } {
  const place = element.sourceCodeLocation?.startTag ?? element.sourceCodeLocation
  if (!place) throw new Error(`<${element.tagName}> n'a pas de place dans la source`)
  return { debut: place.startOffset, fin: place.endOffset }
}

/**
 * La place d'un emplacement à remplacer en entier : un élément vide, ou celui que `dejaPose`
 * reconnaît comme posé par un rendu précédent. `undefined` s'il a un contenu. Un `<div …/>` est
 * vide pour son auteur, même si HTML l'ouvre : sa balise seule est l'emplacement.
 */
export function placeDeLEmplacement(
  html: string,
  element: Element,
  dejaPose: (element: Element) => boolean,
): { debut: number; fin: number } | undefined {
  const balise = baliseOuvrante(element)
  const place = element.sourceCodeLocation
  // Sans balise fermante à lui, HTML lui donne les blancs qui le suivent : ils restent dans la source.
  const autofermant = html.slice(balise.debut, balise.fin).endsWith('/>') && !place?.endTag
  if (autofermant && !dejaPose(element)) return balise
  if (contenu(element).length === 0 || dejaPose(element))
    return { debut: balise.debut, fin: place?.endOffset ?? balise.fin }
  return undefined
}

/** La source avec ses retouches ; celle qui tombe dans une retouche précédente est sans objet. */
export function retoucher(html: string, retouches: Retouche[]): string {
  let retouche = ''
  let curseur = 0
  for (const { debut, fin, par } of retouches.toSorted((a, b) => a.debut - b.debut)) {
    if (debut < curseur) continue
    retouche += html.slice(curseur, debut) + par
    curseur = fin
  }
  return retouche + html.slice(curseur)
}
