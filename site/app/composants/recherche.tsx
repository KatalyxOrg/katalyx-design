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

/** Où en est la recherche : rien à chercher, l'index se charge ou cherche, ou c'est fini. */
type Etat =
  | { sorte: 'vide' }
  | { sorte: 'en-cours' }
  | { sorte: 'finie'; resultats: Resultat[] }
  | { sorte: 'absente' }

const pages = (n: number) =>
  n === 0 ? 'Aucune page trouvée.' : `${n} page${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''}.`

export function Recherche() {
  const id = useId()
  const pagefind = useRef<Promise<Pagefind | undefined> | undefined>(undefined)
  /** Le numéro de la dernière frappe : une recherche plus ancienne qui finit après elle se tait. */
  const derniere = useRef(0)
  const [requete, setRequete] = useState('')
  const [etat, setEtat] = useState<Etat>({ sorte: 'vide' })

  const charger = () => {
    pagefind.current ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ INDEX).then(
      (m: Pagefind) => m,
      () => undefined,
    )
    return pagefind.current
  }

  const chercher = async (texte: string) => {
    const numero = ++derniere.current
    setRequete(texte)
    if (texte.trim() === '') {
      setEtat({ sorte: 'vide' })
      return
    }
    setEtat({ sorte: 'en-cours' })
    const index = await charger()
    if (!index) {
      if (numero === derniere.current) setEtat({ sorte: 'absente' })
      return
    }
    const { results } = await index.search(texte)
    const lus = await Promise.all(results.slice(0, MAXIMUM).map((r) => r.data()))
    if (numero !== derniere.current) return
    setEtat({
      sorte: 'finie',
      resultats: lus.map((d) => ({
        url: d.url,
        titre: d.meta.title ?? d.url,
        extrait: d.excerpt,
      })),
    })
  }

  // Le seul message annoncé, quand la recherche est finie ; rien pendant qu'elle cherche.
  const annonce =
    etat.sorte === 'finie'
      ? pages(etat.resultats.length)
      : etat.sorte === 'absente'
        ? 'La recherche n’existe que sur le site construit.'
        : ''

  return (
    // Sous 48 rem, le panneau des résultats prend la largeur de l'en-tête, qui le positionne.
    <div role="search" className="w-full max-w-[18rem] md:relative">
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
        // Le bouton d'effacement du navigateur, bleu, est retiré : Échap vide le champ.
        className="w-full appearance-none border border-texte bg-fond px-3 py-2 text-corps [&::-webkit-search-cancel-button]:appearance-none"
      />
      <p role="status" className="sr-only">
        {annonce}
      </p>
      {etat.sorte !== 'vide' && (
        <div className="absolute inset-x-5 top-full z-10 mt-1 border border-texte bg-fond p-4 md:inset-x-auto md:right-0 md:w-[min(32rem,90vw)]">
          {etat.sorte === 'finie' && etat.resultats.length > 0 ? (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {etat.resultats.map((r) => (
                <li key={r.url}>
                  <a href={r.url} className="font-grasse underline">
                    {r.titre}
                  </a>
                  {/* L'extrait vient de l'index de Pagefind, qui marque les mots trouvés : en
                      grasse soulignée, dans la couleur du texte, jamais le jaune du navigateur. */}
                  <p
                    className="m-0 text-legende text-texte-secondaire [&_mark]:bg-transparent [&_mark]:font-grasse [&_mark]:text-texte [&_mark]:underline"
                    dangerouslySetInnerHTML={{ __html: r.extrait }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            // Ce que le statut annonce déjà ne se répète pas aux lecteurs d'écran.
            <p className="m-0 text-texte-secondaire" aria-hidden={etat.sorte !== 'en-cours'}>
              {etat.sorte === 'en-cours' ? 'Recherche en cours…' : annonce}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
