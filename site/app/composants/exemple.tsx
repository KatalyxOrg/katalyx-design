'use client'
// Un exemple vivant (spec #117, récits 37 à 41 et 45 à 47), monté par un iframe titré dans le cadre
// de sa Déclinaison (`site/cadres/`), avec sa bascule, puis son code et un bouton Copier. Produit
// montre le vrai Composant et bascule entre Clair et Sombre ; Éditorial montre un fragment `k-`
// rendu par la feuille de `katalyx-doc`, et bascule entre les rendus que sa Fiche déclare. Le bac
// à sable (`bac-a-sable.tsx`) emploie les mêmes pièces.
import { useEffect, useRef, useState } from 'react'

export type Theme = 'clair' | 'sombre'

/**
 * Le chemin d'un exemple dans son cadre : le composant, la scène et le réglage de la bascule (le
 * Thème ou le rendu). Le cadre se nomme par ce chemin dans ses messages.
 */
export const cheminDu = (composant: string, scene: string, reglage: string) =>
  `${composant}/${scene}/${reglage}/`

/** Ce qu'une bascule règle : un paramètre du cadre, ses valeurs et leurs libellés. */
export interface Reglage {
  parametre: string
  /** Le nom du groupe de boutons. */
  libelle: string
  options: [valeur: string, libelle: string][]
  /** Le chemin et la largeur du cadre de chaque valeur, quand elles ne sont pas un réglage du cadre. */
  cadres?: Record<string, { chemin: string; largeur: number }>
}

/** La bascule Clair / Sombre d'un exemple Produit. */
export const THEMES: Reglage = {
  parametre: 'theme',
  libelle: 'Thème de l’exemple',
  options: [
    ['clair', 'Clair'],
    ['sombre', 'Sombre'],
  ],
}

/** La bascule d'un exemple : un bouton à état par valeur. */
export function Bascule({
  reglage,
  valeur,
  changer,
}: {
  reglage: Reglage
  valeur: string
  changer: (valeur: string) => void
}) {
  return (
    <div role="group" aria-label={reglage.libelle} className="flex">
      {reglage.options.map(([v, libelle]) => (
        <button
          key={v}
          type="button"
          aria-pressed={valeur === v}
          onClick={() => changer(v)}
          className={`-ml-px min-h-cible border border-texte px-3 text-legende first:ml-0 ${valeur === v ? 'bg-aplat text-sur-aplat' : 'bg-fond text-texte'}`}
        >
          {libelle}
        </button>
      ))}
    </div>
  )
}

/**
 * L'iframe d'un cadre, à la hauteur que le cadre annonce, bordure en plus. `surPret` est appelé
 * quand le cadre demande ses props (le bac à sable), avec de quoi les lui envoyer. Avec
 * `largeurDePage`, le cadre se montre à cette largeur, réduit à celle de la colonne : un Modèle
 * Produit garde sa disposition de grand écran.
 */
export function Cadre({
  adresse,
  chemin,
  titre,
  hauteurInitiale = 96,
  largeurDePage,
  surPret,
}: {
  adresse: string
  chemin: string
  titre: string
  hauteurInitiale?: number
  largeurDePage?: number
  surPret?: (envoyer: (message: unknown) => void) => void
}) {
  const [hauteur, setHauteur] = useState(hauteurInitiale)
  const [echelle, setEchelle] = useState(0.5)
  const iframe = useRef<HTMLIFrameElement>(null)
  const boite = useRef<HTMLDivElement>(null)
  const pret = useRef(surPret)
  pret.current = surPret
  const source = `${adresse}${chemin}`
  /** Redemande au cadre sa hauteur et son état : il a pu les envoyer avant que la page écoute. */
  const demander = () => iframe.current?.contentWindow?.postMessage({ demande: true }, '*')
  useEffect(() => {
    const ecouter = (e: MessageEvent) => {
      const fenetre = iframe.current?.contentWindow
      if (!fenetre || e.source !== fenetre || e.data?.cadre !== source) return
      if (typeof e.data.hauteur === 'number') setHauteur(Math.ceil(e.data.hauteur))
      if (e.data.pret) pret.current?.((message) => fenetre.postMessage(message, '*'))
    }
    window.addEventListener('message', ecouter)
    demander()
    return () => window.removeEventListener('message', ecouter)
  }, [source])
  useEffect(() => {
    const el = boite.current
    if (!el || !largeurDePage) return
    const mesurer = () => setEchelle(Math.min(1, el.clientWidth / largeurDePage))
    mesurer()
    const taille = new ResizeObserver(mesurer)
    taille.observe(el)
    return () => taille.disconnect()
  }, [largeurDePage])
  if (!largeurDePage)
    return (
      <iframe
        ref={iframe}
        title={titre}
        src={source}
        // La hauteur annoncée est celle du contenu : la bordure s'y ajoute (`box-content`).
        className="box-content block w-full border border-trait"
        style={{ height: hauteur }}
        onLoad={demander}
      />
    )
  return (
    <div
      ref={boite}
      className="relative box-content overflow-hidden border border-trait"
      style={{ height: hauteur * echelle }}
    >
      <iframe
        ref={iframe}
        title={titre}
        src={source}
        className="absolute top-0 left-0 block origin-top-left border-0"
        style={{ width: largeurDePage, height: hauteur, transform: `scale(${echelle})` }}
        onLoad={demander}
      />
    </div>
  )
}

/**
 * Un code à copier, sous son exemple (récit 38), tel que la Fiche du Bloc à copier le dessine : un
 * en-tête séparé par un filet porte le titre et le bouton, le code dessous. `libelle` nomme le code
 * et le bouton (« Copier : <libellé> ») quand le titre seul ne suffit pas à les distinguer.
 * `retour` : les lignes longues reviennent à la ligne au lieu de défiler, pour une commande qu'on lit
 * entière avant de la copier.
 */
export function CodeCopiable({
  code,
  titre,
  libelle = titre,
  retour = false,
}: {
  code: string
  titre: string
  libelle?: string
  retour?: boolean
}) {
  const [copie, setCopie] = useState(false)
  useEffect(() => {
    if (!copie) return
    const minuteur = setTimeout(() => setCopie(false), 2000)
    return () => clearTimeout(minuteur)
  }, [copie])
  return (
    <div data-bloc-a-copier className="border border-trait bg-fond-discret">
      <div className="flex items-center justify-between gap-3 border-b border-trait py-2 pr-2 pl-4">
        <p className="m-0 min-w-0 text-legende font-grasse">{titre}</p>
        <button
          type="button"
          // « Copié » ne s'affiche qu'après la réponse du presse-papiers (`envoi-simule`).
          onClick={async () => {
            await navigator.clipboard.writeText(code)
            setCopie(true)
          }}
          className="min-h-cible shrink-0 border border-texte bg-fond px-3 text-legende text-texte"
        >
          {copie ? 'Copié' : 'Copier'}
          <span className="sr-only"> : {libelle}</span>
        </button>
      </div>
      <pre
        className={`m-0 p-4 text-cellule ${retour ? 'wrap-anywhere whitespace-pre-wrap' : 'overflow-x-auto'}`}
        tabIndex={0}
        aria-label={libelle}
      >
        <code className="font-code">{code}</code>
      </pre>
      <p role="status" className="sr-only">
        {copie ? 'Code copié' : ''}
      </p>
    </div>
  )
}

/** Un exemple fixe : son titre, sa bascule, le cadre, son code. */
export function Exemple({
  adresse,
  composant,
  scene,
  titre,
  code,
  pleinePage,
  reglage = THEMES,
  libelleDuCode = 'Code',
  largeurDePage,
}: {
  adresse: string
  composant: string
  scene: string
  titre: string
  code: string
  /** L'exemple d'un Modèle : son code (le fichier entier) se déplie, et il s'ouvre seul. */
  pleinePage: boolean
  /** Ce que la bascule règle ; sans bascule quand il n'y a qu'une valeur. */
  reglage?: Reglage
  /** Le nom du code sous l'exemple : « Code », ou « Balisage » pour un fragment `k-`. */
  libelleDuCode?: string
  /** La largeur à laquelle l'exemple se montre, réduit : celle d'un grand écran pour un Modèle. */
  largeurDePage?: number
}) {
  const [valeur, setValeur] = useState(reglage.options[0]?.[0] ?? '')
  const cadre = reglage.cadres?.[valeur]
  const chemin = cheminDu(composant, scene, cadre?.chemin ?? valeur)
  const largeur = cadre?.largeur ?? largeurDePage
  return (
    <figure className="m-0 my-6 flex flex-col gap-3" data-exemple={`${composant}:${scene}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-texte pt-3">
        <figcaption className="text-legende font-grasse">{titre}</figcaption>
        {reglage.options.length > 1 ? (
          <Bascule reglage={reglage} valeur={valeur} changer={setValeur} />
        ) : (
          <p className="m-0 text-legende text-texte-secondaire">
            {reglage.libelle.replace(/ de l’exemple$/, '')} : {reglage.options[0]?.[1]}
          </p>
        )}
      </div>
      <Cadre
        adresse={adresse}
        chemin={chemin}
        titre={`Exemple : ${titre}`}
        hauteurInitiale={pleinePage ? 560 : 96}
        {...(largeur ? { largeurDePage: largeur } : {})}
      />
      {pleinePage ? (
        <>
          <a href={`${adresse}${chemin}`} className="self-start text-legende underline">
            Ouvrir l’exemple en pleine page
          </a>
          <details>
            <summary className="cursor-pointer text-legende font-grasse">
              Le code de l’exemple, à recopier
            </summary>
            <div className="mt-3">
              <CodeCopiable
                code={code}
                titre={libelleDuCode}
                libelle={`${libelleDuCode} : ${titre}`}
              />
            </div>
          </details>
        </>
      ) : (
        <CodeCopiable code={code} titre={libelleDuCode} libelle={`${libelleDuCode} : ${titre}`} />
      )}
    </figure>
  )
}

/** La largeur à laquelle une illustration montre sa page : celle d'un écran large. */
const LARGEUR_DE_PAGE = 1280
const HAUTEUR_DE_PAGE = 640

/**
 * Une illustration : une page de ce site, montrée réduite, telle qu'au-dessus de l'écran étroit.
 * Elle ne se manipule pas (`inert`) : le lien l'ouvre.
 */
export function Illustration({
  adresse,
  titre,
  lien,
}: {
  adresse: string
  titre: string
  lien: string
}) {
  const boite = useRef<HTMLDivElement>(null)
  const [echelle, setEchelle] = useState(0.5)
  useEffect(() => {
    const el = boite.current
    if (!el) return
    const mesurer = () => setEchelle(el.clientWidth / LARGEUR_DE_PAGE)
    mesurer()
    const taille = new ResizeObserver(mesurer)
    taille.observe(el)
    return () => taille.disconnect()
  }, [])
  return (
    <figure className="m-0 my-6 flex flex-col gap-3" data-illustration={adresse}>
      <figcaption className="border-t border-texte pt-3 text-legende font-grasse">
        {titre}
      </figcaption>
      <div
        ref={boite}
        className="relative overflow-hidden border border-trait"
        style={{ height: HAUTEUR_DE_PAGE * echelle }}
      >
        <iframe
          title={`Illustration : ${titre}`}
          src={adresse}
          inert
          tabIndex={-1}
          className="absolute top-0 left-0 block origin-top-left border-0"
          style={{
            width: LARGEUR_DE_PAGE,
            height: HAUTEUR_DE_PAGE,
            transform: `scale(${echelle})`,
          }}
        />
      </div>
      <a href={adresse} className="self-start text-legende underline">
        {lien}
      </a>
    </figure>
  )
}
