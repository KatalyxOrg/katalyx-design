// Les éléments des pages écrites à la main (#122) : le haut d'une page, une commande à copier, et
// un texte qui porte du code entre accents graves. Le site code ses éléments Éditoriaux à partir
// des Fiches, comme katalyx.fr (ADR 0016, 0017).
import type { ReactNode } from 'react'
import { CodeCopiable } from './exemple.tsx'
import { Surtitre } from './habillage.tsx'

/** Le haut d'une page écrite à la main : surtitre facultatif, le seul `h1`, un chapo. */
export function HautDePage({
  surtitre,
  titre,
  children,
}: {
  surtitre?: string
  titre: string
  children: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4">
      {surtitre && <Surtitre>{surtitre}</Surtitre>}
      <h1
        data-pagefind-meta="title"
        className="m-0 font-titre text-titre-1 leading-serre font-grasse tracking-affiche"
      >
        {titre}
      </h1>
      <p className="m-0 max-w-[68ch] text-chapo text-texte-secondaire">{children}</p>
    </header>
  )
}

/** Une rubrique d'une page écrite à la main, avec son ancre. */
export function Rubrique({
  id,
  titre,
  children,
}: {
  id: string
  titre: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2 id={id} className="m-0 mb-4 scroll-mt-4 font-titre text-titre-2 font-grasse">
        {titre}
      </h2>
      <div className="prose-fiche">{children}</div>
    </section>
  )
}

/** Une commande ou un extrait de code à copier, tel quel, lu entier : ses lignes reviennent à la ligne. */
export function Commande({
  code,
  titre,
  libelle,
}: {
  code: string
  titre: string
  libelle: string
}) {
  return <CodeCopiable code={code} titre={titre} libelle={libelle} retour />
}

/** Un texte dont les passages entre accents graves sont du code. */
export function AvecCode({ texte }: { texte: string }) {
  return (
    <>
      {texte.split(/`([^`]+)`/).map((morceau, i) =>
        i % 2 === 1 ? (
          <code key={i} className="font-code">
            {morceau}
          </code>
        ) : (
          morceau
        ),
      )}
    </>
  )
}
