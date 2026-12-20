'use client'
// Un exemple Produit vivant (spec #117, récits 37 à 41) : le vrai Composant, monté dans le cadre
// Produit (`site/cadres/`) par un iframe titré, avec sa bascule Clair / Sombre, puis son code et un
// bouton Copier. Le bac à sable (`bac-a-sable.tsx`) emploie les mêmes pièces.
import { useEffect, useRef, useState } from 'react'

export type Theme = 'clair' | 'sombre'

/** L'adresse d'un cadre ; le cadre renvoie la même chaîne de requête avec sa hauteur. */
export const requeteDu = (composant: string, scene: string, theme: Theme) =>
  `?${new URLSearchParams({ composant, scene, theme })}`

/** La bascule Clair / Sombre d'un exemple : deux boutons à état. */
export function Bascule({ theme, changer }: { theme: Theme; changer: (t: Theme) => void }) {
  return (
    <div role="group" aria-label="Thème de l’exemple" className="flex">
      {(['clair', 'sombre'] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={theme === t}
          onClick={() => changer(t)}
          className={`-ml-px min-h-cible border border-texte px-3 text-legende first:ml-0 ${theme === t ? 'bg-aplat text-sur-aplat' : 'bg-fond text-texte'}`}
        >
          {t === 'clair' ? 'Clair' : 'Sombre'}
        </button>
      ))}
    </div>
  )
}

/**
 * L'iframe d'un cadre, à la hauteur que le cadre annonce. `surPret` est appelé quand le cadre
 * demande ses props (le bac à sable), avec de quoi les lui envoyer.
 */
export function Cadre({
  adresse,
  requete,
  titre,
  hauteurInitiale = 96,
  surPret,
}: {
  adresse: string
  requete: string
  titre: string
  hauteurInitiale?: number
  surPret?: (envoyer: (message: unknown) => void) => void
}) {
  const [hauteur, setHauteur] = useState(hauteurInitiale)
  const iframe = useRef<HTMLIFrameElement>(null)
  const pret = useRef(surPret)
  pret.current = surPret
  /** Redemande au cadre sa hauteur et son état : il a pu les envoyer avant que la page écoute. */
  const demander = () => iframe.current?.contentWindow?.postMessage({ demande: true }, '*')
  useEffect(() => {
    const ecouter = (e: MessageEvent) => {
      const fenetre = iframe.current?.contentWindow
      if (!fenetre || e.source !== fenetre || e.data?.cadre !== requete) return
      if (typeof e.data.hauteur === 'number') setHauteur(Math.ceil(e.data.hauteur))
      if (e.data.pret) pret.current?.((message) => fenetre.postMessage(message, '*'))
    }
    window.addEventListener('message', ecouter)
    demander()
    return () => window.removeEventListener('message', ecouter)
  }, [requete])
  return (
    <iframe
      ref={iframe}
      title={titre}
      src={`${adresse}${requete}`}
      className="block w-full border border-trait"
      style={{ height: hauteur }}
      onLoad={demander}
    />
  )
}

/** Un code à copier, sous son exemple (récit 38). */
export function CodeCopiable({ code, libelle }: { code: string; libelle: string }) {
  const [copie, setCopie] = useState(false)
  useEffect(() => {
    if (!copie) return
    const minuteur = setTimeout(() => setCopie(false), 2000)
    return () => clearTimeout(minuteur)
  }, [copie])
  return (
    <div className="relative bg-fond-discret">
      <pre className="m-0 overflow-x-auto p-4 pr-11 text-cellule" tabIndex={0} aria-label={libelle}>
        <code className="font-code">{code}</code>
      </pre>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          setCopie(true)
        }}
        className="absolute top-2 right-2 min-h-cible border border-texte bg-fond px-3 text-legende text-texte"
      >
        Copier
      </button>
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
}: {
  adresse: string
  composant: string
  scene: string
  titre: string
  code: string
  /** L'exemple d'un Modèle : son code (le fichier entier) se déplie, et il s'ouvre seul. */
  pleinePage: boolean
}) {
  const [theme, setTheme] = useState<Theme>('clair')
  const requete = requeteDu(composant, scene, theme)
  return (
    <figure className="m-0 my-6 flex flex-col gap-3" data-exemple={`${composant}:${scene}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-texte pt-3">
        <figcaption className="text-legende font-grasse">{titre}</figcaption>
        <Bascule theme={theme} changer={setTheme} />
      </div>
      <Cadre
        adresse={adresse}
        requete={requete}
        titre={`Exemple : ${titre}`}
        hauteurInitiale={pleinePage ? 560 : 96}
      />
      {pleinePage ? (
        <>
          <a href={`${adresse}${requete}`} className="self-start text-legende underline">
            Ouvrir l’exemple en pleine page
          </a>
          <details>
            <summary className="cursor-pointer text-legende font-grasse">
              Le code de l’exemple, à recopier
            </summary>
            <div className="mt-3">
              <CodeCopiable code={code} libelle={`Code : ${titre}`} />
            </div>
          </details>
        </>
      ) : (
        <CodeCopiable code={code} libelle={`Code : ${titre}`} />
      )}
    </figure>
  )
}
