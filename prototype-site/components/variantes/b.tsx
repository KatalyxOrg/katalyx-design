// PROTOTYPE, variante B « Aplats » : la forme d'un magazine. Pas de barre latérale ; chaque page
// s'ouvre par l'Ouverture de page, l'essentiel des règles tient dans un Aplat pleine largeur, puis
// les rubriques se lisent en chapitres numérotés, titre à gauche, texte à droite.
import { CodeCopiable } from '@/components/client'
import {
  Apercu,
  ExemplesApres,
  LienBrut,
  Logo,
  Pastille,
  RenduBloc,
  Statut,
  Surtitre,
  toutesLesRegles,
  Verifie,
} from '@/components/commun'
import { type Entree, type Fiche, PARTIES, type Partie, SORTES, type Sorte } from '@/lib/fiche'

const lien = (e: { partie: string; slug: string }) => `/${e.partie}/${e.slug}`

function Tete() {
  return (
    <header className="px-6 md:px-9 py-5 flex items-center justify-between gap-6">
      <a href="/" aria-label="Accueil du design system">
        <Logo />
      </a>
      <nav aria-label="Déclinaisons" className="flex gap-6 font-grasse text-corps">
        <a href="/#socle" className="text-texte">
          Socle
        </a>
        <a href="/#editorial" className="text-texte">
          Éditorial
        </a>
        <a href="/#produit" className="text-texte">
          Produit
        </a>
      </nav>
    </header>
  )
}

function Pied() {
  return (
    <footer className="bg-aplat text-sur-aplat">
      <div className="px-6 md:px-9 py-9 grid gap-6 md:grid-cols-2">
        <Logo blanc />
        <p className="m-0 text-sur-aplat-secondaire">
          Design system Katalyx, version 1.6.0. Code sous licence MIT ; le nom et le logo restent réservés.
        </p>
      </div>
    </footer>
  )
}

function Index({ entrees, partie }: { entrees: Entree[]; partie: Partie }) {
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {(['fondation', 'composant', 'modele'] as Sorte[]).map((s) => {
        const liste = entrees.filter((e) => e.partie === partie && e.sorte === s)
        if (!liste.length) return null
        return (
          <div key={s} className={partie === 'socle' ? 'md:col-span-3' : s === 'composant' ? 'md:col-span-2' : ''}>
            <h3 className="m-0 mb-3 font-grasse text-corps">{SORTES[s]}</h3>
            <ul
              className="m-0 p-0 list-none"
              style={{ columns: partie === 'socle' ? 3 : s === 'composant' ? 2 : 1, columnGap: 32 }}
            >
              {liste.map((e) => (
                <li key={e.slug} className="py-1 border-b border-trait" style={{ breakInside: 'avoid' }}>
                  <a href={lien(e)} className="text-texte hover:underline">
                    {e.nom}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

export function AccueilB({ entrees }: { entrees: Entree[] }) {
  return (
    <>
      <Tete />
      <main>
        <section className="px-6 md:px-9 pt-9 pb-9">
          <h1 className="m-0 font-titre font-extra-grasse text-titre-1 leading-serre tracking-affiche max-w-5xl">
            Concret, net, proche. Ce que Katalyx montre, imprime et met en ligne.
          </h1>
          <p className="m-0 mt-5 text-chapo text-texte-secondaire max-w-3xl">
            Le design system de Katalyx : un Socle commun et deux Déclinaisons. Une seule source pour les personnes
            et pour les agents.
          </p>
        </section>
        <section id="socle" className="px-6 md:px-9 py-section-ample border-t border-texte">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4 flex flex-col gap-3">
              <Surtitre>Pour tout Support</Surtitre>
              <h2 className="m-0 font-titre font-grasse text-titre-2">Socle</h2>
              <p className="m-0 text-texte-secondaire">
                Les valeurs brutes, le logo, les icônes, la rédaction et l’accessibilité. Le Socle n’a aucun Composant.
              </p>
            </div>
            <div className="md:col-span-8">
              <Index entrees={entrees} partie="socle" />
            </div>
          </div>
        </section>
        <section id="editorial" className="bg-aplat text-sur-aplat px-6 md:px-9 py-section-ample sur-aplat">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4 flex flex-col gap-3">
              <Surtitre surAplat>Ce qu’on lit</Surtitre>
              <h2 className="m-0 font-titre font-grasse text-titre-2">Éditorial</h2>
              <p className="m-0 text-sur-aplat-secondaire">
                katalyx.fr, les mémos d’analyse, les propositions, les programmes de formation, les présentations.
              </p>
            </div>
            <div className="md:col-span-8 [&_a]:text-sur-aplat [&_li]:border-sur-aplat-secondaire">
              <Index entrees={entrees} partie="editorial" />
            </div>
          </div>
        </section>
        <section id="produit" className="px-6 md:px-9 py-section-ample">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4 flex flex-col gap-3">
              <Surtitre>Ce qu’on utilise</Surtitre>
              <h2 className="m-0 font-titre font-grasse text-titre-2">Produit</h2>
              <p className="m-0 text-texte-secondaire">Les SaaS internes comme kstart et parkour, les apps Flutter.</p>
            </div>
            <div className="md:col-span-8">
              <Index entrees={entrees} partie="produit" />
            </div>
          </div>
        </section>
      </main>
      <Pied />
    </>
  )
}

export function FicheB({ fiche, entrees }: { fiche: Fiche; entrees: Entree[] }) {
  const regles = toutesLesRegles(fiche).filter((r) => r.niveau === 'Floor')
  const aFaire = regles.filter((r) => r.sorte !== 'À éviter')
  const aEviter = regles.filter((r) => r.sorte === 'À éviter')
  const apercu = <Apercu fiche={fiche} bascule={false} />
  const voisins = entrees.filter((e) => e.partie === fiche.partie && e.sorte === fiche.sorte && e.slug !== fiche.slug)
  return (
    <>
      <Tete />
      <main>
        <section className="px-6 md:px-9 pt-9 grid gap-8 md:grid-cols-12 items-end">
          <div className="md:col-span-7 flex flex-col gap-4">
            <Surtitre>
              {PARTIES[fiche.partie]}, {SORTES[fiche.sorte].toLowerCase().replace(/s$/, '')}
            </Surtitre>
            <h1 className="m-0 font-titre font-extra-grasse text-titre-1 leading-serre tracking-affiche">{fiche.nom}</h1>
            <p className="m-0 text-chapo" dangerouslySetInnerHTML={{ __html: fiche.resume }} />
            <p className="m-0 flex gap-5 items-center">
              <Statut statut={fiche.statut} />
              <LienBrut fiche={fiche} />
            </p>
          </div>
          <div className="md:col-span-5">{apercu}</div>
        </section>
        {regles.length > 0 && (
          <section aria-labelledby="essentiel" className="bg-aplat text-sur-aplat mt-section-ample px-6 md:px-9 py-9 sur-aplat">
            <h2 id="essentiel" className="m-0 mb-6 font-titre font-grasse text-titre-2">
              Ce qui ne se négocie pas
            </h2>
            <div className="grid gap-8 md:grid-cols-2">
              {[
                ['À faire', aFaire],
                ['À éviter', aEviter],
              ].map(([titre, liste]) => (
                <div key={titre as string}>
                  <h3 className="m-0 mb-3 font-grasse text-corps text-sur-aplat-secondaire">{titre as string}</h3>
                  <ul className="m-0 p-0 list-none flex flex-col gap-4">
                    {(liste as typeof regles).map((r) => (
                      <li key={r.html} className="border-t border-sur-aplat-secondaire pt-3">
                        <p className="m-0 prose-fiche" dangerouslySetInnerHTML={{ __html: r.html }} />
                        <div className="flex gap-3 items-center mt-2">
                          <Pastille niveau={r.niveau} surAplat />
                          <Verifie regle={r} surAplat />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
        <div className="px-6 md:px-9">
          {fiche.sections.map((s, i) => (
            <section
              key={s.ancre}
              aria-labelledby={s.ancre}
              className="grid gap-8 md:grid-cols-12 py-8 border-t border-texte first:border-t-0"
            >
              <div className="md:col-span-4">
                <p className="m-0 font-titre font-extra-grasse text-chiffre leading-serre text-texte-secondaire">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h2 id={s.ancre} className="m-0 mt-2 font-titre font-grasse text-titre-2">
                  {s.titre}
                </h2>
              </div>
              <div className="md:col-span-8 min-w-0">
                {s.blocs.map((b, j) =>
                  b.type === 'code' ? (
                    // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                    <CodeCopiable key={j} code={b.code} sombre />
                  ) : (
                    // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                    <RenduBloc key={j} bloc={b} fiche={fiche} />
                  ),
                )}
                <ExemplesApres fiche={fiche} section={s.titre} />
              </div>
            </section>
          ))}
        </div>
        <section className="bg-fond-discret px-6 md:px-9 py-9">
          <h2 className="m-0 mb-5 font-titre font-grasse text-titre-2">
            Les autres {SORTES[fiche.sorte].toLowerCase()} {fiche.partie === 'socle' ? 'du Socle' : `de ${PARTIES[fiche.partie]}`}
          </h2>
          <ul className="m-0 p-0 list-none" style={{ columns: 3, columnGap: 32 }}>
            {voisins.map((e) => (
              <li key={e.slug} className="py-1">
                <a href={lien(e)} className="text-texte underline">
                  {e.nom}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Pied />
    </>
  )
}
