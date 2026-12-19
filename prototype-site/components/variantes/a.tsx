// PROTOTYPE, variante A « Référence » : la forme Material. Barre de tête, arbre de navigation à
// gauche, la Fiche au centre dans son ordre, « Sur cette page » à droite.
import {
  Apercu,
  ExemplesApres,
  LienBrut,
  Logo,
  RenduBloc,
  Statut,
  Surtitre,
} from '@/components/commun'
import { type Entree, type Fiche, PARTIES, type Partie, SORTES, type Sorte } from '@/lib/fiche'

const lien = (e: { partie: string; slug: string }) => `/${e.partie}/${e.slug}`

function Tete() {
  return (
    <header className="border-b border-trait">
      <div className="flex items-center justify-between gap-6 px-6 py-4">
        <a href="/" aria-label="Accueil du design system">
          <Logo />
        </a>
        <nav aria-label="Déclinaisons" className="flex gap-6 font-grasse">
          <a href="/socle/couleur" className="text-texte hover:underline">
            Socle
          </a>
          <a href="/editorial/aplat" className="text-texte hover:underline">
            Éditorial
          </a>
          <a href="/produit/bouton" className="text-texte hover:underline">
            Produit
          </a>
          <a href="/" className="text-texte hover:underline">
            Bien démarrer
          </a>
        </nav>
        <span className="text-legende text-texte-secondaire">v1.6.0</span>
      </div>
    </header>
  )
}

function Pied() {
  return (
    <footer className="bg-fond-discret mt-section">
      <div className="px-6 py-8 flex flex-wrap justify-between gap-6 text-legende text-texte-secondaire">
        <p className="m-0">Design system Katalyx, version 1.6.0. Code sous licence MIT ; le nom et le logo restent réservés.</p>
        <a href="https://github.com/KatalyxOrg/katalyx-design" className="text-texte underline">
          Le dépôt sur GitHub
        </a>
      </div>
    </footer>
  )
}

function Arbre({ entrees, courante }: { entrees: Entree[]; courante?: Fiche }) {
  return (
    <nav aria-label="Toutes les Fiches" className="text-cellule">
      {(['socle', 'editorial', 'produit'] as Partie[]).map((p) => (
        <div key={p} className="mb-6">
          <p className="m-0 mb-2 font-titre font-grasse text-corps">{PARTIES[p]}</p>
          {(['fondation', 'composant', 'modele'] as Sorte[]).map((s) => {
            const liste = entrees.filter((e) => e.partie === p && e.sorte === s)
            if (!liste.length) return null
            const ouvert = courante ? courante.partie === p && courante.sorte === s : false
            return (
              <details key={s} open={ouvert} className="mb-1">
                <summary className="cursor-pointer text-texte-secondaire font-grasse py-1">
                  {SORTES[s]} <span className="font-normale">({liste.length})</span>
                </summary>
                <ul className="m-0 p-0 list-none">
                  {liste.map((e) => {
                    const actif = courante?.slug === e.slug && courante.partie === e.partie
                    return (
                      <li key={e.slug}>
                        <a
                          href={lien(e)}
                          aria-current={actif ? 'page' : undefined}
                          className={`flex items-center gap-2 py-1 pl-3 ${actif ? 'font-grasse text-texte' : 'text-texte-secondaire hover:text-texte'}`}
                        >
                          <span
                            aria-hidden
                            className={actif ? 'bg-accent' : ''}
                            style={{ width: 6, height: 6, flex: 'none' }}
                          />
                          {e.nom}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </details>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

export function AccueilA({ entrees }: { entrees: Entree[] }) {
  const compte = (p: Partie, s: Sorte) => entrees.filter((e) => e.partie === p && e.sorte === s).length
  const colonnes: { p: Partie; texte: string; liens: [string, string][] }[] = [
    {
      p: 'socle',
      texte:
        'Ce qui vaut pour tout Support : les couleurs, la typographie, l’espacement, le logo, les icônes, la rédaction, l’accessibilité.',
      liens: [
        ['Couleur', '/socle/couleur'],
        ['Typographie', '/socle/typographie'],
        ['Rédaction', '/socle/redaction'],
      ],
    },
    {
      p: 'editorial',
      texte: 'Ce qu’on lit, qu’on imprime ou qu’on présente : katalyx.fr, les mémos, les propositions, les présentations.',
      liens: [
        ['Aplat', '/editorial/aplat'],
        ['Chiffres clés', '/editorial/chiffres-cles'],
        ['Ouverture de page', '/editorial/ouverture-de-page'],
      ],
    },
    {
      p: 'produit',
      texte: 'Ce qu’on utilise pour travailler : les SaaS internes comme kstart et parkour, les apps Flutter.',
      liens: [
        ['Bouton', '/produit/bouton'],
        ['Table', '/produit/table'],
        ['Champ', '/produit/champ'],
      ],
    },
  ]
  return (
    <>
      <Tete />
      <main>
        <section className="px-6 pt-9 pb-8 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-8 flex flex-col gap-5">
            <Surtitre>Design system Katalyx</Surtitre>
            <h1 className="m-0 font-titre font-grasse text-titre-1 leading-serre tracking-affiche">
              Ce qui fait qu’un mémo, une page ou un écran se reconnaît comme Katalyx
            </h1>
            <p className="m-0 text-chapo text-texte-secondaire max-w-2xl">
              Un Socle commun et deux Déclinaisons. Chaque règle dit pourquoi elle existe, chaque Composant se montre en
              vrai, en clair comme en sombre.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#demarrer" className="bg-aplat text-sur-aplat font-grasse px-5 py-3">
                Bien démarrer
              </a>
              <a href="/produit/bouton" className="border border-texte text-texte font-grasse px-5 py-3">
                Parcourir les Composants
              </a>
            </div>
          </div>
        </section>
        <section aria-labelledby="declinaisons" className="px-6 py-8 border-t border-trait">
          <h2 id="declinaisons" className="sr-only">
            Le Socle et les Déclinaisons
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {colonnes.map((c) => (
              <div key={c.p} className="flex flex-col gap-3 border-t-2 border-texte pt-4">
                <h3 className="m-0 font-titre font-grasse text-titre-2">{PARTIES[c.p]}</h3>
                <p className="m-0 text-texte-secondaire">{c.texte}</p>
                <p className="m-0 text-legende">
                  {compte(c.p, 'fondation') > 0 && `${compte(c.p, 'fondation')} Fondations`}
                  {compte(c.p, 'composant') > 0 &&
                    `${compte(c.p, 'composant')} Composants, ${compte(c.p, 'modele')} Modèles`}
                </p>
                <ul className="m-0 p-0 list-none flex flex-col gap-1">
                  {c.liens.map(([nom, href]) => (
                    <li key={href}>
                      <a href={href} className="text-accent-texte underline">
                        {nom}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section id="demarrer" aria-labelledby="titre-demarrer" className="px-6 py-8 border-t border-trait">
          <h2 id="titre-demarrer" className="m-0 mb-5 font-titre font-grasse text-titre-2">
            Bien démarrer
          </h2>
          <ol className="m-0 p-0 list-none grid gap-6 md:grid-cols-2">
            {[
              ['Je code un écran de SaaS', 'Installer @katalyx/design, importer le pont Tailwind, prendre les Composants React.'],
              ['Je produis un document', 'Mémo, proposition, programme : le skill katalyx-doc rend le HTML et le PDF vérifiés.'],
              ['J’intègre Éditorial sur le web', 'Une feuille, un pont, et les Fiches au rendu web, comme katalyx.fr.'],
              ['Je fais travailler un agent', 'Copier le skill design-system dans le Support, au même tag que le paquet.'],
            ].map(([t, d], i) => (
              <li key={t} className="grid gap-3" style={{ gridTemplateColumns: '2.5rem 1fr' }}>
                <span className="font-titre font-extra-grasse text-titre-2">{i + 1}</span>
                <div>
                  <h3 className="m-0 font-grasse text-corps">{t}</h3>
                  <p className="m-0 text-texte-secondaire">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="nouveautes" className="px-6 py-8 border-t border-trait">
          <h2 id="nouveautes" className="m-0 mb-3 font-titre font-grasse text-titre-2">
            Nouveautés
          </h2>
          <p className="m-0">
            <strong>v1.6.0</strong> : le slogan du logo devient « AI & … ».{' '}
            <a href="https://github.com/KatalyxOrg/katalyx-design/releases" className="text-accent-texte underline">
              Toutes les versions
            </a>
          </p>
        </section>
      </main>
      <Pied />
    </>
  )
}

export function FicheA({ fiche, entrees }: { fiche: Fiche; entrees: Entree[] }) {
  const lies = Array.isArray(fiche.meta.lies) ? (fiche.meta.lies as string[]) : []
  const plateformes = Array.isArray(fiche.meta.plateformes) ? (fiche.meta.plateformes as string[]) : []
  return (
    <>
      <Tete />
      <div className="grid gap-8 px-6" style={{ gridTemplateColumns: '15rem minmax(0, 1fr) 13rem' }}>
        <aside className="py-6 sticky top-0 self-start overflow-y-auto" style={{ maxHeight: '100vh' }}>
          <Arbre entrees={entrees} courante={fiche} />
        </aside>
        <main className="py-6 min-w-0">
          <p className="m-0 text-legende text-texte-secondaire">
            {PARTIES[fiche.partie]}, {SORTES[fiche.sorte].toLowerCase()}
          </p>
          <h1 className="m-0 mt-2 font-titre font-grasse text-titre-1 leading-serre tracking-affiche">{fiche.nom}</h1>
          <p className="m-0 mt-3 text-chapo text-texte-secondaire" dangerouslySetInnerHTML={{ __html: fiche.resume }} />
          <dl className="m-0 mt-5 flex flex-wrap gap-x-6 gap-y-2 text-legende border-y border-trait py-3">
            <div className="flex gap-2">
              <dt className="text-texte-secondaire">Statut</dt>
              <dd className="m-0">
                <Statut statut={fiche.statut} />
              </dd>
            </div>
            {plateformes.length > 0 && (
              <div className="flex gap-2">
                <dt className="text-texte-secondaire">Plateformes</dt>
                <dd className="m-0">{plateformes.join(', ')}</dd>
              </div>
            )}
            {lies.length > 0 && (
              <div className="flex gap-2">
                <dt className="text-texte-secondaire">Liés</dt>
                <dd className="m-0 font-code">{lies.join(', ')}</dd>
              </div>
            )}
            <div className="ml-auto">
              <LienBrut fiche={fiche} />
            </div>
          </dl>
          <div className="mt-6">
            <Apercu fiche={fiche} />
          </div>
          {fiche.sections.map((s) => (
            <section key={s.ancre} aria-labelledby={s.ancre} className="mt-8">
              <h2 id={s.ancre} className="m-0 mb-3 font-titre font-grasse text-titre-2" style={{ scrollMarginTop: 16 }}>
                {s.titre}
              </h2>
              {s.blocs.map((b, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                <RenduBloc key={i} bloc={b} fiche={fiche} />
              ))}
              <ExemplesApres fiche={fiche} section={s.titre} />
            </section>
          ))}
        </main>
        <aside className="py-6 sticky top-0 self-start">
          <p className="m-0 mb-2 text-legende font-grasse">Sur cette page</p>
          <ul className="m-0 p-0 list-none flex flex-col gap-1 text-legende border-l border-trait">
            {fiche.sections.map((s) => (
              <li key={s.ancre}>
                <a href={`#${s.ancre}`} className="block pl-3 text-texte-secondaire hover:text-texte">
                  {s.titre}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <Pied />
    </>
  )
}
