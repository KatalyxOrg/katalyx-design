// Bien démarrer (récit 50) : les quatre tâches pour lesquelles on vient, une page chacune.
import type { Metadata } from 'next'
import { TACHES } from '../../lib/taches.ts'
import { AvecCode, HautDePage } from '../composants/recit.tsx'

export const metadata: Metadata = { title: 'Bien démarrer' }

export default function BienDemarrer() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage titre="Bien démarrer">
          Partez de ce que vous venez faire. Chaque tâche donne ses étapes et ses commandes, à la
          version que ce site décrit.
        </HautDePage>
        <ol className="m-0 mt-8 list-none border-t-2 border-texte p-0">
          {TACHES.map((t) => (
            <li key={t.slug} className="border-b border-trait py-5">
              <h2 className="m-0 font-titre text-titre-3 font-grasse">
                <a
                  href={`/bien-demarrer/${t.slug}/`}
                  className="underline-offset-4 hover:underline"
                >
                  {t.titre}
                </a>
              </h2>
              <p className="m-0 mt-2 max-w-[68ch] text-texte-secondaire">
                <AvecCode texte={t.pour} />
              </p>
            </li>
          ))}
        </ol>
      </article>
    </main>
  )
}
