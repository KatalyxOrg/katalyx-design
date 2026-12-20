// Une tâche de Bien démarrer (récits 50 et 51) : ses étapes, dans l'ordre, chacune avec la commande
// ou le code à copier, puis les Fiches à lire ensuite.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TACHES, tache } from '../../../lib/taches.ts'
import { AvecCode, Commande, HautDePage, Rubrique } from '../../composants/recit.tsx'

interface Parametres {
  params: Promise<{ tache: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return TACHES.map((t) => ({ tache: t.slug }))
}

export async function generateMetadata({ params }: Parametres): Promise<Metadata> {
  return { title: tache((await params).tache)?.titre }
}

export default async function Tache({ params }: Parametres) {
  const t = tache((await params).tache)
  if (!t) notFound()
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage surtitre="Bien démarrer" titre={t.titre}>
          <AvecCode texte={t.pour} />
        </HautDePage>
        <section aria-labelledby="etapes" className="mt-8">
          <h2 id="etapes" className="m-0 mb-5 font-titre text-titre-2 font-grasse">
            Les étapes
          </h2>
          <ol className="m-0 flex list-none flex-col gap-7 p-0">
            {t.etapes.map((e, i) => (
              <li key={e.texte} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3">
                <span aria-hidden className="font-titre text-titre-2 font-extra-grasse">
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-3">
                  <p className="m-0 max-w-[68ch]">
                    <AvecCode texte={e.texte} />
                  </p>
                  {e.code && (
                    <Commande
                      code={e.code}
                      titre={/^(<|import )/.test(e.code) ? 'Le code' : 'La commande'}
                      libelle={`Étape ${i + 1} : ${e.texte.replace(/`/g, '')}`}
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
        <Rubrique id="ensuite" titre="Ensuite">
          <ul>
            {t.suite.map(([nom, adresse]) => (
              <li key={adresse}>
                <a href={adresse}>{nom}</a>
              </li>
            ))}
          </ul>
        </Rubrique>
      </article>
    </main>
  )
}
