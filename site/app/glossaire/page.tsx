// Le Glossaire (récit 18), généré depuis le `GLOSSARY.md` du dépôt : chaque terme a son ancre, où
// mènent les pastilles de niveau.
import type { Metadata } from 'next'
import { TERMES } from '../../lib/donnees.ts'
import { ancre } from '../../lib/fiche.ts'

export const metadata: Metadata = { title: 'Glossaire' }

export default function Glossaire() {
  const sections = [...new Set(TERMES.map((t) => t.section))]
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <h1
          data-pagefind-meta="title"
          className="m-0 font-titre text-titre-1 leading-serre font-grasse tracking-affiche"
        >
          Glossaire
        </h1>
        {sections.map((section) => (
          <section key={section} aria-labelledby={ancre(section)} className="mt-8">
            <h2 id={ancre(section)} className="m-0 mb-4 font-titre text-titre-2 font-grasse">
              {section}
            </h2>
            <dl className="m-0">
              {TERMES.filter((t) => t.section === section).map((t) => (
                <div key={t.ancre} className="border-b border-trait py-4">
                  <dt id={t.ancre} className="scroll-mt-4 font-titre text-titre-3 font-grasse">
                    {t.terme}
                  </dt>
                  <dd className="m-0 mt-2">
                    <p
                      className="m-0 max-w-[68ch]"
                      dangerouslySetInnerHTML={{ __html: t.definition }}
                    />
                    {t.aEviter && (
                      <p className="m-0 mt-2 text-legende text-texte-secondaire">
                        À éviter : {t.aEviter}
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </article>
    </main>
  )
}
