// PROTOTYPE : les pièces partagées (rendu des blocs d'une Fiche, nuancier, pastilles). Chaque
// variante garde sa propre mise en page.
import logoBlanc from '@katalyx/design/logos/logo-blanc.svg'
import logoNoir from '@katalyx/design/logos/logo-noir.svg'
import type { ReactNode } from 'react'
import { EXEMPLES } from '@/lib/exemples'
import { type Bloc, type Fiche, GITHUB, lireGlossaire, type Niveau, type Regle, type Tableau } from '@/lib/fiche'
import { CadreProduit, CodeCopiable } from './client'

export function Logo({ blanc = false }: { blanc?: boolean }) {
  const src = (blanc ? logoBlanc : logoNoir) as unknown as { src: string }
  return <img src={src.src} alt="Katalyx" width={140} style={{ display: 'block', height: 'auto' }} />
}

export function Surtitre({ children, surAplat = false }: { children: ReactNode; surAplat?: boolean }) {
  return (
    <p
      className={`m-0 flex items-baseline gap-2 text-legende font-grasse ${surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'}`}
    >
      <span aria-hidden className="inline-block bg-accent" style={{ width: '0.6em', height: '0.6em' }} />
      <span>{children}</span>
    </p>
  )
}

const DEFINITIONS: Record<Niveau, string> = (() => {
  const g = lireGlossaire()
  return { Floor: g.Floor, Reflex: g.Reflex, Finish: g.Finish }
})()

const LIBELLES_NIVEAU: Record<Niveau, string> = {
  Floor: 'Bloquant',
  Reflex: 'Par défaut',
  Finish: 'Soin',
}

/** Q13 : le niveau devient une pastille, sa définition du glossaire au survol. */
export function Pastille({ niveau, surAplat = false }: { niveau: Niveau; surAplat?: boolean }) {
  const plein = niveau === 'Floor'
  const cls = surAplat
    ? plein
      ? 'bg-sur-aplat text-aplat'
      : 'border border-sur-aplat-secondaire text-sur-aplat'
    : plein
      ? 'bg-aplat text-sur-aplat'
      : niveau === 'Reflex'
        ? 'border border-texte text-texte'
        : 'border border-trait text-texte-secondaire'
  return (
    <abbr
      title={`${niveau} : ${DEFINITIONS[niveau]}`}
      className={`inline-block px-2 text-legende font-grasse no-underline whitespace-nowrap ${cls}`}
      style={{ textDecoration: 'none', lineHeight: 1.6 }}
    >
      {LIBELLES_NIVEAU[niveau]}
    </abbr>
  )
}

export function Verifie({ regle, surAplat = false }: { regle: Regle; surAplat?: boolean }) {
  return (
    <details className={`text-legende ${surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'}`}>
      <summary className="cursor-pointer">Vérifié par</summary>
      {regle.verificateurs}
      {regle.identifiant && (
        <>
          {' '}
          : <code className="font-code">{regle.identifiant}</code>
        </>
      )}
    </details>
  )
}

export function ListeRegles({ regles }: { regles: Regle[] }) {
  return (
    <ul className="m-0 p-0 list-none flex flex-col gap-4 my-4">
      {regles.map((r) => (
        <li key={r.html} className="grid gap-2" style={{ gridTemplateColumns: '7rem 1fr' }}>
          <div className="flex flex-col gap-1 items-start">
            <span className="font-grasse text-legende">{r.sorte}</span>
            <Pastille niveau={r.niveau} />
          </div>
          <div>
            <p className="m-0 prose-fiche" dangerouslySetInnerHTML={{ __html: r.html }} />
            <Verifie regle={r} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function TableauHtml({ tableau }: { tableau: Tableau }) {
  return (
    <div className="overflow-x-auto prose-fiche">
      <table>
        <thead>
          <tr>
            {tableau.entetes.map((h) => (
              <th key={h} dangerouslySetInnerHTML={{ __html: h }} />
            ))}
          </tr>
        </thead>
        <tbody>
          {tableau.lignes.map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: prototype
            <tr key={i}>
              {l.map((c, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                <td key={j} dangerouslySetInnerHTML={{ __html: c }} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const HEX = /^#[0-9a-f]{6}$/i

/** Q11 : une Fondation s'illustre par des visuels générés depuis ses jetons. */
export function Nuancier({ tableau }: { tableau: Tableau }) {
  return (
    <div className="grid gap-4 my-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))' }}>
      {tableau.brut.map(([jeton, valeur, emploi]) => (
        <div key={jeton}>
          <div className="border border-trait" style={{ backgroundColor: valeur, height: 72 }} />
          <p className="m-0 pt-2 font-code text-legende">{jeton.replace('couleur.', '')}</p>
          <p className="m-0 font-code text-legende text-texte-secondaire">{valeur}</p>
          <p className="m-0 text-legende text-texte-secondaire">{emploi}</p>
        </div>
      ))}
    </div>
  )
}

export function Contrastes({ tableau, valeurs }: { tableau: Tableau; valeurs: Record<string, string> }) {
  return (
    <div className="grid gap-3 my-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))' }}>
      {tableau.brut.map(([texte, fond, , ratio, tient, emploi]) => (
        <div key={`${texte}${fond}`} className="border border-trait">
          <div
            className="p-4 flex items-baseline justify-between"
            style={{ backgroundColor: valeurs[fond], color: valeurs[texte] }}
          >
            <span className="font-titre font-grasse text-titre-2">Aa</span>
            <span className="font-grasse">{ratio}</span>
          </div>
          <div className="p-3 text-legende">
            <p className="m-0 font-grasse">{tient === 'oui' ? 'Tient son seuil' : 'Ne se pose jamais'}</p>
            <p className="m-0 text-texte-secondaire">{emploi}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export function valeursDe(fiche: Fiche): Record<string, string> {
  const v: Record<string, string> = {}
  for (const s of fiche.sections)
    for (const b of s.blocs)
      if (b.type === 'jetons')
        for (const [jeton, valeur] of b.tableau.brut) if (HEX.test(valeur ?? '')) v[jeton] = valeur
  return v
}

export function JetonsComposant({ tableau }: { tableau: Tableau }) {
  return (
    <div className="overflow-x-auto prose-fiche">
      <table>
        <thead>
          <tr>
            {tableau.entetes.map((h) => (
              <th key={h} dangerouslySetInnerHTML={{ __html: h }} />
            ))}
          </tr>
        </thead>
        <tbody>
          {tableau.brut.map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: prototype
            <tr key={i}>
              {l.map((c, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: prototype
                <td key={j}>
                  {HEX.test(c) ? (
                    <span className="inline-flex items-center gap-2 font-code">
                      <span className="inline-block border border-trait" style={{ background: c, width: 16, height: 16 }} />
                      {c}
                    </span>
                  ) : j === 0 ? (
                    <a href="/socle/couleur" className="font-code">
                      {c}
                    </a>
                  ) : (
                    c
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Le rendu générique d'un bloc ; une variante peut le court-circuiter pour un type donné. */
export function RenduBloc({
  bloc,
  fiche,
  surAplat = false,
}: {
  bloc: Bloc
  fiche: Fiche
  surAplat?: boolean
}) {
  switch (bloc.type) {
    case 'html':
      return <div className="prose-fiche" dangerouslySetInnerHTML={{ __html: bloc.html }} />
    case 'sous-titre':
      return <h3 className="font-titre font-grasse text-titre-3 mt-6 mb-2">{bloc.titre}</h3>
    case 'regles':
      return <ListeRegles regles={bloc.regles} />
    case 'jetons':
      if (bloc.famille === 'contraste') return <Contrastes tableau={bloc.tableau} valeurs={valeursDe(fiche)} />
      if (bloc.famille.startsWith('couleur-')) return <Nuancier tableau={bloc.tableau} />
      return <JetonsComposant tableau={bloc.tableau} />
    case 'tableau':
      return <TableauHtml tableau={bloc.tableau} />
    case 'code':
      return <CodeCopiable code={bloc.code} sombre={surAplat} />
  }
}

export function ExemplesApres({ fiche, section }: { fiche: Fiche; section: string }) {
  const ex = EXEMPLES[`${fiche.partie}/${fiche.slug}`]?.apres[section]
  if (!ex) return null
  return (
    <div className="flex flex-col gap-5 my-5">
      {ex.map((e) => (
        <div key={e.scene} className="flex flex-col gap-0">
          <CadreProduit composant={fiche.slug} scene={e.scene} titre={e.titre} />
          <CodeCopiable code={e.code} />
        </div>
      ))}
    </div>
  )
}

export function Apercu({ fiche, bascule = true }: { fiche: Fiche; bascule?: boolean }) {
  const ex = EXEMPLES[`${fiche.partie}/${fiche.slug}`]?.apercu
  if (!ex) return null
  return <CadreProduit composant={fiche.slug} scene={ex.scene} titre={ex.titre} bascule={bascule} />
}

export function Statut({ statut }: { statut: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-legende">
      <span
        aria-hidden
        className={`inline-block ${statut === 'Prête' ? 'bg-succes' : statut === 'Dépréciée' ? 'bg-erreur' : 'bg-attention'}`}
        style={{ width: 8, height: 8 }}
      />
      {statut}
    </span>
  )
}

export function LienBrut({ fiche, surAplat = false }: { fiche: Fiche; surAplat?: boolean }) {
  return (
    <a
      href={`${GITHUB}${fiche.chemin}`}
      className={`text-legende underline ${surAplat ? 'text-sur-aplat' : 'text-texte-secondaire'}`}
    >
      Lire la Fiche source sur GitHub
    </a>
  )
}

export const toutesLesRegles = (fiche: Fiche) =>
  fiche.sections.flatMap((s) => s.blocs.flatMap((b) => (b.type === 'regles' ? b.regles : [])))
