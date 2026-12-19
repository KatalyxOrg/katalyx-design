// Les pièces communes des Planches : une rangée titrée, des exemples nommés. Leur style n'est pas
// celui d'un Composant : il ne sert qu'à ranger les états sur la Planche.
import type { ReactNode } from 'react'
import { DISPOSITION } from './scenes.ts'

export function Rangees({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6 p-6">{children}</div>
}

export function Rangee({
  titre,
  note,
  children,
}: {
  titre: string
  note?: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 font-titre text-titre-3 leading-sous-titre font-demi-grasse text-texte">
        {titre}
      </h2>
      {note && <p className="m-0 text-legende leading-corps text-texte-secondaire">{note}</p>}
      {children}
    </section>
  )
}

export function Exemples({ children }: { children: ReactNode }) {
  return <ul className="m-0 flex list-none flex-wrap items-start gap-5 p-0">{children}</ul>
}

export function Exemple({
  nom,
  large = false,
  children,
}: {
  nom: string
  large?: boolean
  children: ReactNode
}) {
  return (
    <li className={large ? 'flex w-[280px] flex-col gap-2' : 'flex flex-col items-start gap-2'}>
      {children}
      <span className="font-code text-legende leading-corps text-texte-secondaire">{nom}</span>
    </li>
  )
}

/** Une scène : un fond d'écran neutre, sous ce qui flotte. */
export function Ecran({ children }: { children: ReactNode }) {
  return <div className="min-h-[800px] p-6">{children}</div>
}

/** Une scène partagée (`scenes.ts`) posée sur la Planche, dans la disposition que le site lui donne. */
export function Plateau({ children }: { children: ReactNode }) {
  return <div className={DISPOSITION}>{children}</div>
}
