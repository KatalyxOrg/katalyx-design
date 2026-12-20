// L'index d'une partie (récit 52) : le Socle, Éditorial ou Produit, défini par le Glossaire, puis
// toutes ses Fiches par sorte, avec leur résumé, et ses éléments à venir.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ENTREES, terme } from '../../lib/donnees.ts'
import { PARTIES, type Partie, SORTES } from '../../lib/fiche.ts'
import { NOMS_DES_SORTES } from '../composants/arbre.tsx'
import { NOMS_DES_PARTIES } from '../composants/habillage.tsx'
import { Statut } from '../composants/statut.tsx'

interface Parametres {
  params: Promise<{ partie: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return PARTIES.map((partie) => ({ partie }))
}

const estPartie = (p: string): p is Partie => (PARTIES as readonly string[]).includes(p)

export async function generateMetadata({ params }: Parametres): Promise<Metadata> {
  const { partie } = await params
  return { title: estPartie(partie) ? NOMS_DES_PARTIES[partie] : undefined }
}

export default async function IndexDePartie({ params }: Parametres) {
  const { partie } = await params
  if (!estPartie(partie)) notFound()
  const nom = NOMS_DES_PARTIES[partie]
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[52rem] py-7">
        <h1
          data-pagefind-meta="title"
          className="m-0 font-titre text-titre-1 leading-serre font-grasse tracking-affiche"
        >
          {nom}
        </h1>
        <p
          className="m-0 mt-4 text-chapo text-texte-secondaire"
          dangerouslySetInnerHTML={{ __html: terme(nom)?.definition ?? '' }}
        />
        {SORTES.map((sorte) => {
          const liste = ENTREES.filter((e) => e.partie === partie && e.sorte === sorte)
          if (liste.length === 0) return null
          return (
            <section key={sorte} aria-labelledby={sorte} className="mt-8">
              <h2 id={sorte} className="m-0 mb-4 scroll-mt-4 font-titre text-titre-2 font-grasse">
                {NOMS_DES_SORTES[sorte]}
              </h2>
              <ul className="m-0 list-none p-0">
                {liste.map((e) => (
                  <li
                    key={e.slug}
                    className="grid gap-x-5 gap-y-1 border-b border-trait py-3 md:grid-cols-[14rem_minmax(0,1fr)_7rem]"
                  >
                    {e.adresse ? (
                      <a
                        href={e.adresse}
                        className="font-grasse underline-offset-4 hover:underline"
                      >
                        {e.nom}
                      </a>
                    ) : (
                      <span className="font-grasse text-texte-secondaire">{e.nom}</span>
                    )}{' '}
                    <span
                      className="text-texte-secondaire"
                      dangerouslySetInnerHTML={{ __html: e.resume }}
                    />{' '}
                    <span className="text-legende">
                      <Statut statut={e.statut} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </article>
    </main>
  )
}
