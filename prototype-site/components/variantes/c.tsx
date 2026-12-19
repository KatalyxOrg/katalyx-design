// PROTOTYPE, variante C « Atelier » : la forme d'un outil. La recherche d'abord, un accueil par
// tâche ; sur une Fiche, l'établi (exemple manipulable, code, jetons) reste à droite pendant qu'on
// lit, et toutes les règles se rassemblent en une liste filtrable par niveau.
import { Recherche } from '@/components/client'
import {
  Apercu,
  ExemplesApres,
  LienBrut,
  ListeRegles,
  Logo,
  RenduBloc,
  Statut,
  toutesLesRegles,
  valeursDe,
} from '@/components/commun'
import { type Entree, type Fiche, PARTIES, SORTES } from '@/lib/fiche'
import { BacBouton, FiltreNiveaux, VerifContraste } from './c-client'

const pourRecherche = (entrees: Entree[]) =>
  entrees.map((e) => ({
    href: `/${e.partie}/${e.slug}`,
    nom: e.nom,
    contexte: `${PARTIES[e.partie]}, ${SORTES[e.sorte].toLowerCase().replace(/s$/, '')}`,
    resume: e.resume.replace(/`/g, ''),
  }))

function Tete({ entrees }: { entrees: Entree[] }) {
  return (
    <header className="bg-aplat text-sur-aplat">
      <div className="px-6 py-3 flex items-center gap-6">
        <a href="/" aria-label="Accueil du design system" className="flex-none">
          <Logo blanc />
        </a>
        <div className="flex-1 max-w-xl text-texte">
          <Recherche entrees={pourRecherche(entrees)} />
        </div>
        <nav aria-label="Raccourcis" className="flex gap-5 text-legende font-grasse ml-auto">
          <a href="/socle/couleur" className="text-sur-aplat">
            Couleur
          </a>
          <a href="/socle/redaction" className="text-sur-aplat">
            Rédaction
          </a>
          <a href="/produit/bouton" className="text-sur-aplat">
            Bouton
          </a>
        </nav>
      </div>
    </header>
  )
}

const TACHES: { titre: string; etapes: string[]; lien: [string, string] }[] = [
  {
    titre: 'Coder un écran de SaaS',
    etapes: [
      'npm install @katalyx/design',
      'Dans la feuille globale : @import "@katalyx/design/tailwind.css"',
      'npx katalyx-design init --declinaison produit',
      'Prendre un Composant : import { Button } from "@katalyx/design/react"',
    ],
    lien: ['Le Bouton', '/produit/bouton'],
  },
  {
    titre: 'Produire un document',
    etapes: [
      'Installer le skill katalyx-doc',
      'Choisir la Forme : mémo d’analyse, proposition, programme, présentation…',
      'Rendre le HTML et le PDF ; la commande refuse tant qu’une vérification échoue',
    ],
    lien: ['L’Aplat', '/editorial/aplat'],
  },
  {
    titre: 'Intégrer Éditorial sur un site',
    etapes: [
      'Une seule feuille : @import "@katalyx/design/tailwind-editorial.css"',
      'Coder les Composants depuis leurs Fiches au rendu web',
      'Sous 48 rem, suivre la rubrique Écran étroit de chaque Fiche',
    ],
    lien: ['L’Ouverture de page', '/editorial/ouverture-de-page'],
  },
  {
    titre: 'Faire travailler un agent dans un Support',
    etapes: [
      'npx skills add KatalyxOrg/katalyx-design#v1.6.0 --skill design-system',
      'Lancer pnpm design:check jusqu’au vert',
    ],
    lien: ['Les règles du Socle', '/socle/accessibilite'],
  },
]

export function AccueilC({ entrees }: { entrees: Entree[] }) {
  const pretes = entrees.filter((e) => e.statut === 'Prête').length
  return (
    <>
      <Tete entrees={entrees} />
      <main className="px-6">
        <section className="py-9 max-w-3xl">
          <h1 className="m-0 font-titre font-grasse text-titre-1 leading-serre tracking-affiche">
            Que voulez-vous faire ?
          </h1>
          <p className="m-0 mt-3 text-chapo text-texte-secondaire">
            Le design system Katalyx, ses {entrees.length} Fiches et leurs exemples. Cherchez un nom, ou partez de votre
            tâche.
          </p>
          <div className="mt-6">
            <Recherche entrees={pourRecherche(entrees)} grand />
          </div>
        </section>
        <section aria-labelledby="taches" className="pb-9">
          <h2 id="taches" className="sr-only">
            Par tâche
          </h2>
          <div className="border-t-2 border-texte">
            {TACHES.map((t, i) => (
              <details key={t.titre} open={i === 0} className="border-b border-trait">
                <summary className="cursor-pointer py-4 font-titre font-grasse text-titre-3">{t.titre}</summary>
                <ol className="m-0 mb-5 pl-6 flex flex-col gap-2">
                  {t.etapes.map((e) => (
                    <li key={e}>
                      <code className="font-code text-cellule">{e}</code>
                    </li>
                  ))}
                </ol>
                <p className="m-0 mb-5">
                  Pour commencer : <a href={t.lien[1]} className="text-accent-texte underline">{t.lien[0]}</a>
                </p>
              </details>
            ))}
          </div>
        </section>
        <section aria-labelledby="etat" className="pb-9 grid gap-6 md:grid-cols-4">
          <h2 id="etat" className="sr-only">
            État du design system
          </h2>
          {[
            [String(entrees.length), 'Fiches'],
            [String(pretes), 'Prêtes'],
            [String(entrees.filter((e) => e.sorte === 'composant').length), 'Composants'],
            ['1.6.0', 'Version publiée'],
          ].map(([chiffre, libelle]) => (
            <div key={libelle} className="border-t border-texte pt-3">
              <p className="m-0 font-titre font-extra-grasse text-chiffre leading-serre">{chiffre}</p>
              <p className="m-0 text-texte-secondaire">{libelle}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  )
}

function Etabli({ fiche }: { fiche: Fiche }) {
  if (fiche.partie === 'produit' && fiche.slug === 'bouton') return <BacBouton />
  if (fiche.slug === 'couleur') {
    const valeurs = valeursDe(fiche)
    const contraste = fiche.sections
      .flatMap((s) => s.blocs)
      .find((b) => b.type === 'jetons' && b.famille === 'contraste')
    const declarees =
      contraste && contraste.type === 'jetons'
        ? contraste.tableau.brut.filter((l) => l[4] === 'oui').map((l) => ({ texte: l[0], fond: l[1], emploi: l[5] }))
        : []
    return <VerifContraste valeurs={valeurs} declarees={declarees} />
  }
  const apercu = <Apercu fiche={fiche} />
  return apercu ?? <p className="m-0 text-texte-secondaire">Pas encore d’exemple pour cette Fiche.</p>
}

export function FicheC({ fiche, entrees }: { fiche: Fiche; entrees: Entree[] }) {
  const regles = toutesLesRegles(fiche)
  const par = (n: 'Floor' | 'Reflex' | 'Finish') => regles.filter((r) => r.niveau === n)
  return (
    <>
      <Tete entrees={entrees} />
      <main className="px-6 py-6 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7 min-w-0">
          <p className="m-0 text-legende text-texte-secondaire">
            <a href="/" className="text-texte-secondaire underline">
              Accueil
            </a>
            {' / '}
            {PARTIES[fiche.partie]}
            {' / '}
            {SORTES[fiche.sorte]}
          </p>
          <h1 className="m-0 mt-2 font-titre font-grasse text-titre-1 leading-serre tracking-affiche">{fiche.nom}</h1>
          <p className="m-0 mt-3 text-chapo" dangerouslySetInnerHTML={{ __html: fiche.resume }} />
          <p className="m-0 mt-3 flex gap-5 items-center">
            <Statut statut={fiche.statut} />
            <LienBrut fiche={fiche} />
          </p>
          {regles.length > 0 && (
            <section aria-labelledby="regles" className="mt-6 border-t-2 border-texte pt-4">
              <h2 id="regles" className="m-0 mb-3 font-titre font-grasse text-titre-3">
                Les {regles.length} règles de cette Fiche
              </h2>
              <FiltreNiveaux
                enfants={{
                  tous: <ListeRegles regles={regles} />,
                  Floor: <ListeRegles regles={par('Floor')} />,
                  Reflex: <ListeRegles regles={par('Reflex')} />,
                  Finish: <ListeRegles regles={par('Finish')} />,
                }}
              />
            </section>
          )}
          <div className="mt-6 border-t-2 border-texte">
            {fiche.sections.map((s, i) => {
              const blocs = s.blocs.filter((b) => b.type !== 'regles')
              if (!blocs.length) return null
              return (
                <details key={s.ancre} open={i < 2} className="border-b border-trait">
                  <summary id={s.ancre} className="cursor-pointer py-3 font-titre font-grasse text-titre-3">
                    {s.titre}
                  </summary>
                  <div className="pb-5">
                    {blocs.map((b, j) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                      <RenduBloc key={j} bloc={b} fiche={fiche} />
                    ))}
                    <ExemplesApres fiche={fiche} section={s.titre} />
                  </div>
                </details>
              )
            })}
          </div>
        </div>
        <aside aria-label="Établi" className="md:col-span-5 sticky top-0 self-start pt-2">
          <p className="m-0 mb-3 text-legende font-grasse text-texte-secondaire">Établi</p>
          <Etabli fiche={fiche} />
        </aside>
      </main>
    </>
  )
}
