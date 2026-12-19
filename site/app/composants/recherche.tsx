'use client'
// La recherche plein texte (récits 4 et 5) : Pagefind, indexé au build (`pagefind --site out`) et
// lu dans le navigateur, sans service extérieur. L'index n'existe que sur le site construit : sous
// `next dev`, le champ le dit.
import { useId, useRef, useState } from 'react'

interface Resultat {
  url: string
  titre: string
  extrait: string
}

interface Pagefind {
  search: (requete: string) => Promise<{
    results: { data: () => Promise<{ url: string; meta: { title?: string }; excerpt: string }> }[]
  }>
}

const INDEX = '/pagefind/pagefind.js'
const MAXIMUM = 8

export function Recherche() {
  const id = useId()
  const pagefind = useRef<Promise<Pagefind | undefined> | undefined>(undefined)
  const [requete, setRequete] = useState('')
  const [resultats, setResultats] = useState<Resultat[]>([])
  const [absent, setAbsent] = useState(false)

  const charger = () => {
    pagefind.current ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ INDEX).then(
      (m: Pagefind) => m,
      () => {
        setAbsent(true)
        return undefined
      },
    )
    return pagefind.current
  }

  const chercher = async (texte: string) => {
    setRequete(texte)
    const index = await charger()
    if (!index || texte.trim() === '') {
      setResultats([])
      return
    }
    const { results } = await index.search(texte)
    const lus = await Promise.all(results.slice(0, MAXIMUM).map((r) => r.data()))
    setResultats(lus.map((d) => ({ url: d.url, titre: d.meta.title ?? d.url, extrait: d.excerpt })))
  }

  const message = absent
    ? 'La recherche n’existe que sur le site construit.'
    : requete.trim() === ''
      ? ''
      : resultats.length === 0
        ? 'Aucune page trouvée.'
        : `${resultats.length} page${resultats.length > 1 ? 's' : ''} trouvée${resultats.length > 1 ? 's' : ''}.`

  return (
    <div role="search" className="relative w-full max-w-[18rem]">
      <label htmlFor={id} className="sr-only">
        Rechercher dans le design system
      </label>
      <input
        id={id}
        type="search"
        placeholder="Rechercher"
        autoComplete="off"
        value={requete}
        onFocus={() => void charger()}
        onChange={(e) => void chercher(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') void chercher('')
        }}
        className="w-full border border-texte bg-fond px-3 py-2 text-corps"
      />
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
      {requete.trim() !== '' && (
        <div className="absolute top-full right-0 z-10 mt-1 w-[min(32rem,90vw)] border border-texte bg-fond p-4">
          {resultats.length === 0 ? (
            <p className="m-0 text-texte-secondaire">{message}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {resultats.map((r) => (
                <li key={r.url}>
                  <a href={r.url} className="font-grasse underline">
                    {r.titre}
                  </a>
                  {/* L'extrait vient de l'index de Pagefind, qui marque les mots trouvés. */}
                  <p
                    className="m-0 text-legende text-texte-secondaire"
                    dangerouslySetInnerHTML={{ __html: r.extrait }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
