'use client'
// Le vérificateur de contraste (récit 29), repris du prototype : il calcule le ratio de deux jetons
// choisis, en WCAG 2 comme la chaîne, et dit si la paire est déclarée par une Fiche. Seule une paire
// déclarée se pose, même au-dessus de son seuil.
import { useId, useState } from 'react'
import { type Paire, verifierPaire } from '../../../lib/fondations.ts'
import { enFrancais, Verdict } from './couleur.tsx'

const ATTEINT = {
  texte: 'Au-dessus du seuil d’un texte',
  'non-textuel': 'Au-dessus du seuil d’un élément non textuel seulement',
  aucun: 'Sous tous les seuils',
}

export function Verificateur({
  couleurs,
  paires,
}: {
  couleurs: Record<string, string>
  paires: Paire[]
}) {
  const id = useId()
  const noms = Object.keys(couleurs)
  // La paire de départ : la première déclarée qui se lit en texte (le texte sur le papier).
  const depart = paires.find(
    (p) => verifierPaire(p.texte, p.fond, couleurs, paires).atteint === 'texte',
  )
  const [texte, setTexte] = useState(depart?.texte ?? noms[0] ?? '')
  const [fond, setFond] = useState(depart?.fond ?? noms[0] ?? '')
  const v = verifierPaire(texte, fond, couleurs, paires)

  const choix = (nom: string, valeur: string, changer: (v: string) => void) => (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <label htmlFor={`${id}-${nom}`} className="text-legende font-grasse">
        {nom}
      </label>
      <select
        id={`${id}-${nom}`}
        value={valeur}
        onChange={(e) => changer(e.target.value)}
        className="min-h-6 border border-texte bg-fond px-2 font-code text-legende text-texte"
      >
        {noms.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <section aria-labelledby={`${id}-titre`} className="mt-7 border-t-2 border-texte pt-4">
      <h3 id={`${id}-titre`} className="m-0 font-titre text-titre-3 font-grasse">
        Vérifier une paire
      </h3>
      <p className="m-0 mt-2 text-texte-secondaire">
        Choisir deux jetons : le vérificateur calcule leur ratio et dit si une Fiche déclare la
        paire.
      </p>
      <div className="mt-4 flex flex-wrap gap-4">
        {choix('Texte', texte, setTexte)}
        {choix('Fond', fond, setFond)}
      </div>
      <div
        aria-hidden
        className="mt-4 border border-trait p-5"
        style={{ backgroundColor: couleurs[fond], color: couleurs[texte] }}
      >
        <p className="m-0 font-titre text-titre-2 font-grasse">Un titre de mémo</p>
        <p className="m-0 mt-2">Le texte courant d’une page, posé sur ce fond.</p>
      </div>
      <div aria-live="polite" className="mt-4">
        <p className="m-0 flex flex-wrap items-baseline gap-x-4">
          <span className="font-titre text-chiffre leading-serre font-extra-grasse">
            {enFrancais(v.ratio)}:1
          </span>
          <span className="font-grasse">{ATTEINT[v.atteint]}</span>
        </p>
        <p className="m-0 mt-2">
          {v.declaree ? (
            <>
              <Verdict tient={v.declaree.tient} seuil={v.declaree.seuil} />
               : paire déclarée, {v.declaree.emploi}.
            </>
          ) : (
            'Paire non déclarée : même au-dessus d’un seuil, elle ne se pose pas sans un rôle qui la déclare.'
          )}
        </p>
      </div>
    </section>
  )
}
