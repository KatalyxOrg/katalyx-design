// Les Nouveautés (récits 16 et 17) : chaque version publiée du design system, jusqu'à celle que le
// site décrit, générée au build depuis les Releases du dépôt.
import type { Metadata } from 'next'
import { NOUVEAUTES } from '../../lib/donnees.ts'
import { VERSION } from '../../lib/fiche.ts'
import { RELEASES } from '../../lib/nouveautes.ts'
import { HautDePage } from '../composants/recit.tsx'
import { Changements, dateDe, Repli } from './versions.tsx'

export const metadata: Metadata = { title: 'Nouveautés' }

export default function Nouveautes() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <article data-pagefind-body className="max-w-[46rem] py-7">
        <HautDePage titre="Nouveautés">
          Ce qui a changé à chaque version publiée du design system. Ce site décrit la version{' '}
          {VERSION}, la dernière publiée : c’est celle qu’un Support installe aujourd’hui.
        </HautDePage>
        {NOUVEAUTES.disponibles ? (
          NOUVEAUTES.versions.map((v) => {
            const id = `v${v.version.replace(/\./g, '-')}`
            return (
              <section key={v.version} aria-labelledby={id} className="mt-8">
                <h2 id={id} className="m-0 scroll-mt-4 font-titre text-titre-2 font-grasse">
                  Version {v.version}
                </h2>
                <p className="m-0 mt-2 mb-3 text-legende text-texte-secondaire">
                  Publiée le {dateDe(v)}
                </p>
                <div className="prose-fiche">
                  <Changements version={v} />
                </div>
              </section>
            )
          })
        ) : (
          <div className="mt-8">
            <Repli />
          </div>
        )}
        {NOUVEAUTES.disponibles && (
          <p className="m-0 mt-8">
            Les versions d’avant la 1.0, publiées en préversion, et le détail de chaque changement
            sont dans{' '}
            <a href={RELEASES} className="text-accent-texte underline">
              les Releases sur GitHub
            </a>
            .
          </p>
        )}
      </article>
    </main>
  )
}
