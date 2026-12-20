// La page d'une Fiche (forme fixée par le prototype, récits 1 à 26) : l'arbre à gauche, « Sur cette
// page » à droite ; au centre, la Déclinaison et la sorte, le titre, le chapo, la fiche d'identité,
// l'Aplat des règles Floor (seul Aplat de la page), puis les rubriques numérotées, toutes ouvertes.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { entreeNommee, pageDe, toutesLesPages } from '../../../lib/donnees.ts'
import { formesDe } from '../../../lib/exemples.ts'
import type { PageDeFiche, Regle } from '../../../lib/fiche.ts'
import { Arbre } from '../../composants/arbre.tsx'
import { Pastille, RenduBloc, VerifiePar } from '../../composants/blocs.tsx'
import { ApercuDeTete, baliseMontreeEnTete } from '../../composants/exemples.tsx'
import { NOMS_DES_PARTIES, Surtitre } from '../../composants/habillage.tsx'
import { Statut } from '../../composants/statut.tsx'

interface Parametres {
  params: Promise<{ partie: string; slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return toutesLesPages().map((p) => ({ partie: p.partie, slug: p.slug }))
}

export async function generateMetadata({ params }: Parametres): Promise<Metadata> {
  const { partie, slug } = await params
  const page = pageDe(partie, slug)
  return { title: page?.nom }
}

const SORTE_AU_SINGULIER = { fondation: 'Fondation', composant: 'Composant', modele: 'Modèle' }

const FLOOR = 'ce-qui-ne-se-négocie-pas'

export default async function PageFiche({ params }: Parametres) {
  const { partie, slug } = await params
  const page = pageDe(partie, slug)
  if (!page) notFound()
  const tete = baliseMontreeEnTete(page)
  const aFloor = page.floor.aFaire.length + page.floor.aEviter.length > 0
  const sommaire: [string, string][] = [
    ...(aFloor ? [[FLOOR, 'Ce qui ne se négocie pas'] as [string, string]] : []),
    ...page.rubriques.map((r): [string, string] => [r.ancre, r.titre]),
  ]
  return (
    <div className="px-5 md:grid md:grid-cols-[12rem_minmax(0,1fr)_10rem] md:gap-5 md:px-6">
      <div className="sticky top-0 hidden max-h-screen self-start overflow-y-auto py-6 md:block">
        <Arbre courante={page.adresse} />
      </div>
      <main id="contenu" className="min-w-0 py-6">
        <details className="mb-5 border-y border-trait py-3 md:hidden">
          <summary className="cursor-pointer font-grasse">Toutes les Fiches</summary>
          <div className="pt-4">
            <Arbre courante={page.adresse} />
          </div>
        </details>
        <article data-pagefind-body className="max-w-[46rem]">
          <Surtitre>
            {NOMS_DES_PARTIES[page.partie]}, {SORTE_AU_SINGULIER[page.sorte].toLowerCase()}
          </Surtitre>
          <h1
            data-pagefind-meta="title"
            className="m-0 mt-3 font-titre text-titre-1 leading-serre font-grasse tracking-affiche"
          >
            {page.nom}
          </h1>
          <p
            className="m-0 mt-4 text-chapo text-texte-secondaire"
            dangerouslySetInnerHTML={{ __html: page.resume }}
          />
          <Bandeau page={page} />
          <Identite page={page} />
          <ApercuDeTete page={page} />
          {aFloor && <NeSeNegociePas page={page} />}
          {page.rubriques.map((r) => (
            <section key={r.ancre} aria-labelledby={r.ancre} className="mt-8">
              <h2
                id={r.ancre}
                className="m-0 mb-3 flex scroll-mt-4 items-baseline gap-4 border-t border-texte pt-4 font-titre text-titre-2 font-grasse"
              >
                {/* Le numéro de la rubrique (`01`, `02`…) ; le titre seul la nomme. */}
                <span
                  aria-hidden
                  data-pagefind-ignore
                  className="font-extra-grasse text-texte-secondaire"
                >
                  {r.numero}
                </span>
                <span>{r.titre}</span>
              </h2>
              {r.blocs.map((b, i) =>
                b === tete ? null : <RenduBloc key={i} bloc={b} partie={page.partie} />,
              )}
            </section>
          ))}
        </article>
      </main>
      <div className="sticky top-0 hidden self-start py-6 md:block">
        <nav aria-label="Sur cette page">
          <p className="m-0 mb-2 text-legende font-grasse">Sur cette page</p>
          <ul className="m-0 flex list-none flex-col gap-1 border-l border-trait p-0 text-legende">
            {sommaire.map(([ancre, titre]) => (
              <li key={ancre}>
                <a href={`#${ancre}`} className="block pl-3 text-texte-secondaire hover:text-texte">
                  {titre}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}

/** Un bandeau sur une Fiche Brouillon ou Dépréciée (récits 11 et 12). */
function Bandeau({ page }: { page: PageDeFiche }) {
  if (page.statut !== 'Brouillon' && page.statut !== 'Dépréciée') return null
  const remplacante = page.remplacant ? entreeNommee(page.partie, page.remplacant) : undefined
  return (
    <div role="note" className="mt-5 bg-fond-discret p-5">
      <p className="m-0 flex items-baseline gap-2 font-grasse">
        <span
          aria-hidden
          className={`inline-block size-[0.6em] shrink-0 ${page.statut === 'Brouillon' ? 'bg-attention' : 'bg-erreur'}`}
        />
        {page.statut === 'Brouillon' ? 'Fiche Brouillon' : 'Fiche Dépréciée'}
      </p>
      {page.statut === 'Brouillon' ? (
        <p className="m-0 mt-2">
          Elle n’est pas prête à l’emploi : ses valeurs peuvent encore changer.
        </p>
      ) : (
        <p className="m-0 mt-2">
          Tout nouvel emploi est refusé.
          {page.remplacant && (
            <>
              {' '}
              Elle est remplacée par{' '}
              {remplacante?.adresse ? (
                <a href={remplacante.adresse} className="text-accent-texte underline">
                  {remplacante.nom}
                </a>
              ) : (
                page.remplacant
              )}
              .
            </>
          )}
        </p>
      )}
    </div>
  )
}

/**
 * La fiche d'identité (récit 14) : statut, plateformes ou rendus, éléments liés, source ; et pour un
 * Composant ou un Modèle Éditorial, le document d'exemple de chaque Forme qui l'emploie (récit 48).
 */
function Identite({ page }: { page: PageDeFiche }) {
  const cibles = page.partie === 'editorial' ? page.rendus : page.plateformes
  const formes = page.partie === 'editorial' && page.sorte !== 'fondation' ? formesDe(page) : []
  return (
    <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-trait py-3 text-legende">
      <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2">
        <div className="flex gap-2">
          <dt className="text-texte-secondaire">Statut</dt>
          <dd className="m-0">
            <Statut statut={page.statut} />
          </dd>
        </div>
        {cibles.length > 0 && (
          <div className="flex gap-2">
            <dt className="text-texte-secondaire">
              {page.partie === 'editorial' ? 'Rendus' : 'Plateformes'}
            </dt>
            <dd className="m-0">{cibles.join(', ')}</dd>
          </div>
        )}
        {page.lies.length > 0 && (
          <div className="flex gap-2">
            <dt className="text-texte-secondaire">Liés</dt>
            <dd className="m-0">
              {page.lies.map((nom, i) => {
                const lie = entreeNommee(page.partie, nom)
                return (
                  <span key={nom}>
                    {i > 0 && ', '}
                    {lie?.adresse ? (
                      <a href={lie.adresse} className="underline">
                        {lie.nom}
                      </a>
                    ) : (
                      <code className="font-code">{nom}</code>
                    )}
                  </span>
                )
              })}
            </dd>
          </div>
        )}
        {formes.length > 0 && (
          <div className="flex gap-2">
            <dt className="shrink-0 text-texte-secondaire">En situation</dt>
            <dd className="m-0">
              {formes.map((f, i) => (
                <span key={f.adresse}>
                  {i > 0 && ', '}
                  <a href={f.adresse} className="underline">
                    {f.nom}
                  </a>
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
      <a href={page.source} className="text-texte-secondaire underline md:ml-auto">
        Lire la Fiche source sur GitHub
      </a>
    </div>
  )
}

/** L'Aplat « Ce qui ne se négocie pas » : les règles Floor de la Fiche (récit 23). */
function NeSeNegociePas({ page }: { page: PageDeFiche }) {
  const colonnes: [string, Regle[]][] = [
    ['À faire', page.floor.aFaire],
    ['À éviter', page.floor.aEviter],
  ]
  return (
    <section aria-labelledby={FLOOR} className="sur-aplat mt-7 bg-aplat p-5 text-sur-aplat md:p-6">
      <h2
        id={FLOOR}
        className="m-0 mb-5 scroll-mt-4 text-balance font-titre text-titre-2 font-grasse"
      >
        Ce qui ne se négocie pas
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        {colonnes
          .filter(([, regles]) => regles.length > 0)
          .map(([titre, regles]) => (
            <div key={titre}>
              <h3 className="m-0 mb-3 text-corps font-grasse text-sur-aplat-secondaire">{titre}</h3>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {regles.map((r) => (
                  <li key={r.html} className="border-t border-sur-aplat-secondaire pt-3">
                    <p className="prose-fiche m-0" dangerouslySetInnerHTML={{ __html: r.html }} />
                    <div className="mt-2 flex flex-wrap items-baseline gap-3">
                      {/* L'espace sépare les deux mots dans l'extrait de la recherche. */}
                      <Pastille niveau={r.niveau} surAplat /> <VerifiePar regle={r} surAplat />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  )
}
