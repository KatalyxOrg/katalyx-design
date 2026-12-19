'use client'
// PROTOTYPE : les pièces interactives partagées par les trois variantes.
import { useEffect, useRef, useState } from 'react'

/** Un exemple Produit vivant, isolé dans un iframe, avec sa bascule Clair / Sombre (Q11). */
export function CadreProduit({
  composant,
  scene,
  params = {},
  bascule = true,
  titre,
}: {
  composant: string
  scene: string
  params?: Record<string, string>
  bascule?: boolean
  titre: string
}) {
  const [theme, setTheme] = useState<'clair' | 'sombre'>('clair')
  const [hauteur, setHauteur] = useState(80)
  const q = new URLSearchParams({ scene, theme, ...params }).toString()
  const src = `/cadre/${composant}?${q}`
  useEffect(() => {
    const ecouter = (e: MessageEvent) => {
      if (e.data?.cadre === `?${q}`) setHauteur(e.data.hauteur)
    }
    window.addEventListener('message', ecouter)
    return () => window.removeEventListener('message', ecouter)
  }, [q])
  return (
    <figure className="m-0">
      {bascule && (
        <div className="flex justify-between items-center gap-3 pb-2 text-legende text-texte-secondaire">
          <figcaption>{titre}</figcaption>
          <div role="group" aria-label="Thème de l’exemple" className="flex">
            {(['clair', 'sombre'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                className={`px-3 min-h-cible border border-trait focus-visible:outline-focus ${theme === t ? 'bg-aplat text-sur-aplat' : 'bg-fond text-texte'}`}
              >
                {t === 'clair' ? 'Clair' : 'Sombre'}
              </button>
            ))}
          </div>
        </div>
      )}
      <iframe
        title={titre}
        src={src}
        className="block w-full border border-trait"
        style={{ height: hauteur }}
      />
    </figure>
  )
}

export function CodeCopiable({ code, sombre = false }: { code: string; sombre?: boolean }) {
  const [copie, setCopie] = useState(false)
  return (
    <div className={`relative ${sombre ? 'bg-aplat text-sur-aplat' : 'bg-fond-discret text-texte'}`}>
      <pre className="m-0 p-4 overflow-x-auto font-code text-cellule leading-corps">
        <code>{code}</code>
      </pre>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          setCopie(true)
          setTimeout(() => setCopie(false), 1500)
        }}
        className={`absolute top-2 right-2 px-3 min-h-cible text-legende border focus-visible:outline-focus ${sombre ? 'border-sur-aplat-secondaire bg-aplat text-sur-aplat' : 'border-trait bg-fond text-texte'}`}
      >
        {copie ? 'Copié' : 'Copier'}
      </button>
      <span role="status" className="sr-only">
        {copie ? 'Code copié' : ''}
      </span>
    </div>
  )
}

const VARIANTES = ['A', 'B', 'C'] as const
const NOMS: Record<string, string> = { A: 'Référence', B: 'Aplats', C: 'Atelier' }

/** La barre jetable du prototype : ← → et les liens internes gardent `?variant=`. */
export function Switcher({ courante }: { courante: string }) {
  const ref = useRef(courante)
  ref.current = courante
  useEffect(() => {
    const aller = (pas: number) => {
      const i = VARIANTES.indexOf(ref.current as (typeof VARIANTES)[number])
      const v = VARIANTES[(i + pas + VARIANTES.length) % VARIANTES.length]
      const url = new URL(location.href)
      url.searchParams.set('variant', v)
      location.replace(url)
    }
    const clavier = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowLeft') aller(-1)
      if (e.key === 'ArrowRight') aller(1)
    }
    const clic = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a')
      const href = a?.getAttribute('href')
      if (!a || !href || !href.startsWith('/') || href.includes('variant=')) return
      const [chemin, diese] = href.split('#')
      a.setAttribute(
        'href',
        `${chemin}${chemin.includes('?') ? '&' : '?'}variant=${ref.current}${diese ? `#${diese}` : ''}`,
      )
    }
    window.addEventListener('keydown', clavier)
    document.addEventListener('click', clic, true)
    ;(window as unknown as { allerVariante: typeof aller }).allerVariante = aller
    return () => {
      window.removeEventListener('keydown', clavier)
      document.removeEventListener('click', clic, true)
    }
  }, [])
  if (process.env.NODE_ENV === 'production') return null
  const pas = (n: number) => (window as unknown as { allerVariante: (n: number) => void }).allerVariante(n)
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        background: '#1d4ed8',
        color: 'white',
        borderRadius: 999,
        padding: '6px 10px',
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        font: '600 14px system-ui',
        boxShadow: '0 6px 20px rgba(0,0,0,.35)',
      }}
    >
      <button type="button" onClick={() => pas(-1)} aria-label="Variante précédente" style={btn}>
        ‹
      </button>
      <span>
        PROTOTYPE {courante} ({NOMS[courante]})
      </span>
      <button type="button" onClick={() => pas(1)} aria-label="Variante suivante" style={btn}>
        ›
      </button>
    </div>
  )
}
const btn = { background: 'transparent', color: 'white', border: 0, fontSize: 20, cursor: 'pointer', padding: '0 6px' }

/** Variante C : une recherche plein texte sur l'inventaire, côté navigateur (Q15). */
export function Recherche({
  entrees,
  grand = false,
}: {
  entrees: { href: string; nom: string; contexte: string; resume: string }[]
  grand?: boolean
}) {
  const [q, setQ] = useState('')
  const n = q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  const resultats = n.length < 2 ? [] : entrees.filter((e) => norm(`${e.nom} ${e.resume}`).includes(n)).slice(0, 8)
  return (
    <div className="relative w-full">
      <label className="sr-only" htmlFor={grand ? 'recherche-grande' : 'recherche'}>
        Chercher une Fondation, un Composant ou un Modèle
      </label>
      <input
        id={grand ? 'recherche-grande' : 'recherche'}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Chercher : bouton, couleur, tableau…"
        className={`w-full bg-fond border border-texte text-texte px-4 focus-visible:outline-focus ${grand ? 'min-h-12 text-chapo' : 'min-h-10 text-corps'}`}
        style={{ minHeight: grand ? 56 : 40 }}
      />
      {resultats.length > 0 && (
        <ul className="absolute left-0 right-0 bg-fond border border-texte m-0 p-0 list-none" style={{ zIndex: 20 }}>
          {resultats.map((r) => (
            <li key={r.href} className="border-b border-trait">
              <a href={r.href} className="block px-4 py-3 text-texte no-underline hover:bg-fond-discret">
                <span className="font-grasse">{r.nom}</span>{' '}
                <span className="text-texte-secondaire text-legende">{r.contexte}</span>
                <span className="block text-legende text-texte-secondaire">{r.resume}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
