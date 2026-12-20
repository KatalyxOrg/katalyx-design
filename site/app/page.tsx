// L'Accueil (#122, récits 49 à 52, forme fixée par le prototype) : l'Ouverture de page, telle que
// sa Fiche la décrit (titre, chapo, deux actions, rien à droite ; pas de surtitre, qui redirait le
// titre) ; Bien démarrer par tâche, avec ses commandes ; l'index complet des trois parties, Socle et
// Produit sur le fond, Éditorial en Aplat ; puis les dernières Nouveautés.
import { ENTREES, NOUVEAUTES, terme } from '../lib/donnees.ts'
import { type Partie, SORTES } from '../lib/fiche.ts'
import { TACHES } from '../lib/taches.ts'
import { NOMS_DES_SORTES } from './composants/arbre.tsx'
import { NOMS_DES_PARTIES, Surtitre } from './composants/habillage.tsx'
import { Commande } from './composants/recit.tsx'
import { DernieresVersions } from './nouveautes/versions.tsx'

/** Ce que chaque partie couvre, dit au lecteur qui ne connaît pas Katalyx. */
const POUR: Record<Partie, string> = {
  socle: 'Pour tout Support',
  editorial: 'Ce qu’on lit, imprime ou présente',
  produit: 'Ce qu’on utilise pour travailler',
}

/** Les commandes d'une tâche, sans ses extraits de code ni doublon : l'essentiel à copier. */
const commandes = (code: (string | undefined)[]) => {
  const lignes = code.filter((c): c is string => !!c && !/^(<|import )/.test(c))
  return [...new Set(lignes.flatMap((c) => c.split('\n')))].join('\n')
}

function IndexDePartie({ partie }: { partie: Partie }) {
  const surAplat = partie === 'editorial'
  const nom = NOMS_DES_PARTIES[partie]
  const lien = surAplat ? 'text-sur-aplat underline' : 'text-texte hover:underline'
  return (
    <section
      id={partie}
      aria-labelledby={`titre-${partie}`}
      className={`px-5 md:px-6 ${surAplat ? 'bg-aplat py-section-ample text-sur-aplat' : ''}`}
    >
      <div className="grid gap-7 md:grid-cols-12">
        <div className="flex flex-col gap-3 md:col-span-4">
          <Surtitre surAplat={surAplat}>{POUR[partie]}</Surtitre>
          <h3 id={`titre-${partie}`} className="m-0 font-titre text-titre-2 font-grasse">
            <a href={`/${partie}/`} className={lien}>
              {nom}
            </a>
          </h3>
          <p
            className={`m-0 ${surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'}`}
            dangerouslySetInnerHTML={{ __html: terme(nom)?.definition ?? '' }}
          />
        </div>
        <div className="grid gap-7 md:col-span-8 md:grid-cols-3">
          {SORTES.map((sorte) => {
            const liste = ENTREES.filter((e) => e.partie === partie && e.sorte === sorte)
            if (liste.length === 0) return null
            const large = partie === 'socle' || sorte === 'composant'
            return (
              <div
                key={sorte}
                className={partie === 'socle' ? 'md:col-span-3' : large ? 'md:col-span-2' : ''}
              >
                <h4 className="m-0 mb-3 text-corps font-grasse">{NOMS_DES_SORTES[sorte]}</h4>
                <ul
                  className={`m-0 list-none gap-x-6 p-0 ${partie === 'socle' ? 'md:columns-3' : large ? 'md:columns-2' : ''}`}
                >
                  {liste.map((e) => (
                    <li
                      key={e.slug}
                      className={`break-inside-avoid border-b py-1 ${surAplat ? 'border-sur-aplat-secondaire' : 'border-trait'}`}
                    >
                      {e.adresse ? (
                        <a href={e.adresse} className={lien}>
                          {e.nom}
                        </a>
                      ) : (
                        <span
                          className={
                            surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'
                          }
                        >
                          {e.nom}, à venir
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default function Accueil() {
  return (
    // L'Ouverture se sépare de la première Section par l'intervalle ample, que sa Fiche demande ;
    // les Sections suivantes, par l'intervalle de Section.
    <main id="contenu" className="flex flex-col gap-section-ample">
      <section className="grid gap-8 px-5 pt-9 md:grid-cols-12 md:px-6">
        <div className="flex flex-col gap-5 md:col-span-7">
          <h1 className="m-0 text-balance font-titre text-titre-1 leading-serre font-grasse tracking-affiche">
            Le design system de Katalyx
          </h1>
          <p className="m-0 text-chapo text-texte-secondaire">
            Pour qu’un document, une page ou un écran de Katalyx se reconnaisse au premier coup
            d’œil. Un Socle commun et deux Déclinaisons, Éditorial pour ce qu’on lit et Produit pour
            ce qu’on utilise, écrits une fois pour les personnes et pour les agents.
          </p>
          <div className="flex flex-col gap-3 md:flex-row">
            <a
              href="/bien-demarrer/"
              className="bg-aplat px-5 py-3 text-center font-grasse text-sur-aplat"
            >
              Bien démarrer
            </a>
            <a
              href="/principes/"
              className="border border-texte px-5 py-3 text-center font-grasse text-texte"
            >
              Lire les principes
            </a>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-section">
        <section aria-labelledby="demarrer" className="border-t border-trait px-5 pt-7 md:px-6">
          <h2 id="demarrer" className="m-0 mb-6 font-titre text-titre-2 font-grasse">
            Bien démarrer
          </h2>
          <ol className="m-0 grid list-none gap-7 p-0">
            {TACHES.map((t, i) => (
              <li key={t.slug} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3">
                <span aria-hidden className="font-titre text-titre-2 font-extra-grasse">
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-3">
                  <h3 className="m-0 font-titre text-titre-3 font-grasse">
                    <a
                      href={`/bien-demarrer/${t.slug}/`}
                      className="underline-offset-4 hover:underline"
                    >
                      {t.titre}
                    </a>
                  </h3>
                  <Commande
                    code={commandes(t.etapes.map((e) => e.code))}
                    titre="Les commandes"
                    libelle={`Les commandes : ${t.titre}`}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Toutes les Fiches" className="flex flex-col gap-section">
          <h2 className="sr-only">Le Socle et les Déclinaisons</h2>
          <IndexDePartie partie="socle" />
          <IndexDePartie partie="editorial" />
          <IndexDePartie partie="produit" />
        </section>

        <section aria-labelledby="nouveautes" className="border-t border-trait px-5 pt-7 md:px-6">
          <h2 id="nouveautes" className="m-0 mb-5 font-titre text-titre-2 font-grasse">
            Nouveautés
          </h2>
          <DernieresVersions nouveautes={NOUVEAUTES} nombre={3} />
          <p className="m-0 mt-5">
            <a href="/nouveautes/" className="text-accent-texte underline">
              Toutes les Nouveautés
            </a>
          </p>
        </section>
      </div>
    </main>
  )
}
