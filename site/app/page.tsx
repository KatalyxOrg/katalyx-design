// L'Accueil provisoire : ce qu'est le design system, en une phrase tirée du Glossaire, et l'index
// des trois parties. L'Accueil définitif (Ouverture de page, Bien démarrer, Nouveautés) vient avec
// les pages écrites à la main (#122).
import { ENTREES, INTRODUCTION, terme } from '../lib/donnees.ts'
import { PARTIES, SORTES } from '../lib/fiche.ts'
import { NOMS_DES_SORTES } from './composants/arbre.tsx'
import { NOMS_DES_PARTIES, Surtitre } from './composants/habillage.tsx'

export default function Accueil() {
  return (
    <main id="contenu" className="px-5 md:px-6">
      <section className="flex max-w-[52rem] flex-col gap-5 pt-8 pb-7">
        <Surtitre>Version de travail du site</Surtitre>
        <h1 className="m-0 font-titre text-titre-1 leading-serre font-grasse tracking-affiche">
          Design system Katalyx
        </h1>
        <p
          className="m-0 text-chapo text-texte-secondaire"
          dangerouslySetInnerHTML={{ __html: INTRODUCTION }}
        />
      </section>
      <section aria-labelledby="parties" className="border-t border-trait py-7">
        <h2 id="parties" className="sr-only">
          Le Socle et les Déclinaisons
        </h2>
        <div className="grid gap-7 md:grid-cols-3">
          {PARTIES.map((partie) => {
            const nom = NOMS_DES_PARTIES[partie]
            return (
              <div key={partie} className="flex flex-col gap-3 border-t-2 border-texte pt-4">
                <h3 className="m-0 font-titre text-titre-2 font-grasse">
                  <a href={`/${partie}/`} className="hover:underline">
                    {nom}
                  </a>
                </h3>
                <p
                  className="m-0 text-texte-secondaire"
                  dangerouslySetInnerHTML={{ __html: terme(nom)?.definition ?? '' }}
                />
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {SORTES.map((sorte) => {
                    const n = ENTREES.filter(
                      (e) => e.partie === partie && e.sorte === sorte && e.adresse,
                    ).length
                    return n === 0 ? null : (
                      <li key={sorte}>
                        <a href={`/${partie}/#${sorte}`} className="text-accent-texte underline">
                          {n} {NOMS_DES_SORTES[sorte]}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}
