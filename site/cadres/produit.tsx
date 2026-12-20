// Le cadre des exemples Produit (spec #117, récits 40 et 41) : la racine du site qui porte la feuille
// Produit, isolée dans un iframe, puisque les rôles d'Éditorial et de Produit ont les mêmes noms avec
// des valeurs différentes. L'adresse choisit la scène et le Thème :
// `/cadres/produit/?composant=bouton&scene=variantes&theme=sombre`. Le Thème est posé par
// `data-theme` sur le `<body>`, enveloppe de la scène et de ce qui flotte au-dessus (une Fenêtre, un
// Menu, rendus dans le `<body>`). Le cadre annonce sa hauteur à la page parente, qui ajuste
// l'iframe. La scène `bac-a-sable` monte le Composant avec les props que la page lui envoie.
import { type ComponentType, createElement, type ReactNode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as Paquet from '../../packages/design/src/react/index.ts'
import { DISPOSITION } from '../../planches/scenes.ts'
import { type Bac, ENFANTS, type Valeurs } from '../bacs/bac.ts'

type Module = Record<string, unknown>

export interface Registre {
  /** Les modules des Planches, par id : leurs scènes sont leurs fonctions exportées. */
  planches: Record<string, Module>
  /** Les exemples des Modèles de la page de démonstration, montés pleine page. */
  modeles: Record<string, Module>
  bacs: Record<string, Bac>
}

/** La scène du bac à sable, réservée : aucune scène d'une Planche ne porte ce nom. */
export const BAC_A_SABLE = 'bac-a-sable'

const parametres = new URLSearchParams(location.search)

/** Ce qui flotte au-dessus de la scène, hors du flux : la page doit lui laisser la place. */
const FLOTTANTS =
  'dialog[open], [role="dialog"], [role="alertdialog"], [role="menu"], [role="tooltip"], [role="listbox"], [data-sonner-toaster]'
const MARGE = 24

/**
 * La hauteur du cadre, envoyée à la page parente à chaque changement : celle du document, ou plus
 * quand quelque chose flotte (une Fenêtre centrée, un Menu sous son déclencheur, une Annonce en
 * bas), pour que la page agrandisse l'iframe au lieu de le couper.
 */
function Hauteur({ children }: { children: ReactNode }) {
  useEffect(() => {
    let derniere = 0
    const envoyer = () => {
      let hauteur = document.documentElement.scrollHeight
      for (const el of document.querySelectorAll(FLOTTANTS)) {
        const cadre = el.getBoundingClientRect()
        if (cadre.height === 0) continue
        // Une Fenêtre se plafonne à la hauteur de l'iframe, et son corps défile : sa hauteur
        // naturelle ajoute à sa boîte ce qui déborde en elle.
        let deborde = 0
        for (const d of [el, ...el.querySelectorAll('*')])
          deborde = Math.max(deborde, d.scrollHeight - d.clientHeight)
        const naturelle = cadre.height + deborde
        hauteur = Math.max(hauteur, cadre.bottom + MARGE, naturelle + 2 * MARGE)
      }
      hauteur = Math.ceil(hauteur)
      if (hauteur === derniere) return
      derniere = hauteur
      window.parent.postMessage({ cadre: location.search, hauteur }, '*')
    }
    envoyer()
    // La page qui s'hydrate après le chargement du cadre a manqué ses messages : elle les redemande.
    const redemande = (e: MessageEvent) => {
      if (e.source !== window.parent || !e.data?.demande) return
      derniere = 0
      envoyer()
    }
    window.addEventListener('message', redemande)
    const taille = new ResizeObserver(envoyer)
    taille.observe(document.body)
    // Ce qui s'ouvre ne change pas la taille du `<body>` : on suit le DOM, puis l'image suivante.
    const dom = new MutationObserver(() => requestAnimationFrame(envoyer))
    dom.observe(document.body, { subtree: true, childList: true, attributes: true })
    // Une Fenêtre se recentre quand l'iframe grandit.
    window.addEventListener('resize', envoyer)
    return () => {
      window.removeEventListener('message', redemande)
      window.removeEventListener('resize', envoyer)
      taille.disconnect()
      dom.disconnect()
    }
  }, [])
  return children
}

/** Le Composant du bac à sable, avec les props que la page envoie (ou ses valeurs de départ). */
function BacMonte({ bac }: { bac: Bac }) {
  const [valeurs, setValeurs] = useState<Valeurs>({
    ...(bac.enfants !== undefined ? { [ENFANTS]: bac.enfants } : {}),
    ...bac.depart,
  })
  useEffect(() => {
    const pret = () => window.parent.postMessage({ cadre: location.search, pret: true }, '*')
    const ecouter = (e: MessageEvent) => {
      if (e.source !== window.parent) return
      if (e.data?.bac) setValeurs(e.data.bac as Valeurs)
      if (e.data?.demande) pret()
    }
    window.addEventListener('message', ecouter)
    pret()
    return () => window.removeEventListener('message', ecouter)
  }, [])
  const Composant = (Paquet as unknown as Record<string, ComponentType<Record<string, unknown>>>)[
    bac.composant
  ]
  if (!Composant) throw new Error(`${bac.composant} n’est pas un Composant du paquet`)
  const props: Record<string, unknown> = { ...bac.fixes }
  for (const [prop, valeur] of Object.entries(valeurs)) {
    const element = bac.elements?.[prop]
    if (element) props[prop] = valeur === true ? element.element : undefined
    else if (valeur !== '' && valeur !== false) props[prop] = valeur
  }
  return createElement(Composant, props)
}

export function monter(registre: Registre) {
  const composant = parametres.get('composant') ?? ''
  const scene = parametres.get('scene') ?? ''
  document.body.dataset.theme = parametres.get('theme') === 'sombre' ? 'sombre' : 'clair'
  const racine = document.getElementById('cadre')
  if (!racine) return
  const pascal = scene.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())
  const modele = registre.modeles[composant]?.[pascal] as ComponentType | undefined
  const Scene = registre.planches[composant]?.[pascal] as ComponentType | undefined
  const bac = scene === BAC_A_SABLE ? registre.bacs[composant] : undefined
  let rendu: ReactNode
  if (bac) rendu = <BacMonte bac={bac} />
  else if (modele) rendu = createElement(modele)
  else if (Scene) rendu = <Scene />
  else throw new Error(`Aucune scène « ${scene} » pour « ${composant} »`)
  racine.className = modele ? '' : `p-5 ${DISPOSITION}`
  racine.dataset.scene = `${composant}:${scene}`
  createRoot(racine).render(<Hauteur>{rendu}</Hauteur>)
}
