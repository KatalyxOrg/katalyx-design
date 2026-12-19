// L'Espacement, le Rayon, l'Élévation et les Icônes (récits 31 et 32) : la réglette des crans et des
// intervalles, des échantillons de rayon, d'ombre, de voile et de trait, les trois tailles de Lucide.
// Chaque mesure vient du tableau de la Fiche ; un échantillon montre la valeur, il ne l'emploie pas
// dans la page (Éditorial n'a ni ombre ni rayon).
import { Download, ExternalLink, Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Tableau } from '../../../lib/fiche.ts'
import { lignesDe, mesure } from '../../../lib/fondations.ts'

/** La légende d'un jeton : son nom, sa valeur, son emploi quand la Fiche en donne un. */
function Legende({ jeton, valeur, emploi }: { jeton: string; valeur: string; emploi?: string }) {
  return (
    <p className="m-0 text-legende">
      <code className="font-code">{jeton}</code> <span className="font-grasse">{valeur}</span>
      {emploi && <span className="text-texte-secondaire"> : {emploi}</span>}
    </p>
  )
}

function Lignes({ children }: { children: ReactNode }) {
  return <ul className="m-0 list-none border-t border-trait p-0">{children}</ul>
}

export function Reglette({ tableau }: { tableau: Tableau }) {
  return (
    <Lignes>
      {lignesDe(tableau).map(({ jeton, valeur, emploi }) => (
        <li key={jeton} className="border-b border-trait py-3">
          <div
            aria-hidden
            className="h-3 max-w-full bg-texte"
            style={{ width: `${mesure(valeur)}px` }}
          />
          <div className="mt-2">
            <Legende jeton={jeton} valeur={valeur} emploi={emploi} />
          </div>
        </li>
      ))}
    </Lignes>
  )
}

export function Rayons({ tableau }: { tableau: Tableau }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-7 p-0">
      {lignesDe(tableau, 'Choisi par').map(({ jeton, valeur, emploi }) => (
        <li key={jeton} className="max-w-full">
          <div
            aria-hidden
            className="size-9 border-2 border-texte bg-fond-discret"
            style={{ borderRadius: `${mesure(valeur)}px` }}
          />
          <div className="mt-2">
            <Legende jeton={jeton} valeur={valeur} emploi={emploi} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Un échantillon selon la sorte du jeton : une ombre, un voile, un trait. */
function Echantillon({ jeton, valeur }: { jeton: string; valeur: string }) {
  if (jeton.startsWith('ombre.'))
    return <div className="h-8 w-9 border border-trait bg-fond" style={{ boxShadow: valeur }} />
  if (jeton.startsWith('couleur.'))
    return (
      <div className="relative h-8 w-9 border border-trait bg-fond p-2">
        <div className="h-2 w-full bg-texte" />
        <div className="mt-2 h-2 w-6 bg-texte-secondaire" />
        <div className="absolute inset-0" style={{ backgroundColor: valeur }} />
      </div>
    )
  return <div className="w-9 bg-texte" style={{ height: `${mesure(valeur)}px` }} />
}

export function Elevation({ tableau }: { tableau: Tableau }) {
  return (
    <Lignes>
      {lignesDe(tableau).map(({ jeton, valeur, emploi }) => (
        <li
          key={jeton}
          className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-trait py-5"
        >
          <div aria-hidden className="flex w-9 shrink-0 justify-center">
            <Echantillon jeton={jeton} valeur={valeur} />
          </div>
          <div className="min-w-0 flex-1">
            <Legende jeton={jeton} valeur={valeur} emploi={emploi} />
          </div>
        </li>
      ))}
    </Lignes>
  )
}

/** Des icônes qui ont une fonction dans Éditorial (menu, lien externe, téléchargement). */
const EXEMPLES = [Menu, ExternalLink, Download]

export function Icones({ tableau }: { tableau: Tableau }) {
  return (
    <Lignes>
      {lignesDe(tableau).map(({ jeton, valeur, emploi }) => (
        <li
          key={jeton}
          className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-trait py-3"
        >
          <div aria-hidden className="flex min-w-9 shrink-0 items-center gap-3">
            {/* Le trait de 2 de Lucide, tel quel. */}
            {EXEMPLES.map((Icone, i) => (
              <Icone key={i} size={mesure(valeur)} />
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <Legende jeton={jeton} valeur={valeur} emploi={emploi} />
          </div>
        </li>
      ))}
    </Lignes>
  )
}
