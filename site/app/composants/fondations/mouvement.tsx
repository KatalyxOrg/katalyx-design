'use client'
// Le Mouvement (récit 32) : chaque durée et chaque courbe, jouée seulement quand on la demande, jamais
// à l'arrivée sur la page (`defilement-automatique`, `fondu-d-apparition`). En mouvement réduit, le
// repère saute sans transition et la page le dit (`mouvement-reduit-ignore`). Une durée se joue sur la
// courbe d'entrée, une courbe sur la durée lente : les deux viennent du tableau de la Fiche.
import { useState, useSyncExternalStore } from 'react'
import type { Tableau } from '../../../lib/fiche.ts'
import { courbe, lignesDe, mesure } from '../../../lib/fondations.ts'

const REDUIT = '(prefers-reduced-motion: reduce)'

function useMouvementReduit(): boolean {
  return useSyncExternalStore(
    (changer) => {
      const requete = window.matchMedia(REDUIT)
      requete.addEventListener('change', changer)
      return () => requete.removeEventListener('change', changer)
    },
    () => window.matchMedia(REDUIT).matches,
    () => false,
  )
}

/** La courbe dessinée, du départ (en bas à gauche) à l'arrivée (en haut à droite). */
function Trace({ valeur }: { valeur: string }) {
  const [x1, y1, x2, y2] = courbe(valeur)
  const p = (x: number, y: number) => `${x * 100},${(1 - y) * 100}`
  return (
    <svg
      aria-hidden
      viewBox="-4 -4 108 108"
      className="size-8 shrink-0 border border-trait text-texte"
      fill="none"
    >
      <path d={`M0,100 C${p(x1, y1)} ${p(x2, y2)} 100,0`} stroke="currentColor" strokeWidth={4} />
    </svg>
  )
}

function Piste({
  nom,
  duree,
  courbe: transition,
  reduit,
}: {
  nom: string
  duree: number
  courbe: string
  reduit: boolean
}) {
  const [arrive, setArrive] = useState(false)
  return (
    <div className="flex flex-1 items-center gap-4">
      <button
        type="button"
        onClick={() => setArrive((a) => !a)}
        aria-label={`Jouer ${nom}`}
        className="min-h-6 shrink-0 border border-texte bg-fond px-3 text-legende font-grasse text-texte"
      >
        Jouer
      </button>
      <div aria-hidden className="h-4 min-w-0 flex-1 overflow-hidden bg-fond-discret">
        <div className="relative mr-4 h-full">
          {/* Le repère glisse par `transform` (`transition-hors-liste`) : sa piste fait la largeur
              de la course, et la translation de 100 % la parcourt. */}
          <div
            data-repere
            className="absolute inset-0"
            style={{
              transform: arrive ? 'translateX(100%)' : 'none',
              transition: reduit ? 'none' : `transform ${duree}ms ${transition}`,
            }}
          >
            <div className="size-4 bg-texte" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function Mouvement({ tableau }: { tableau: Tableau }) {
  const reduit = useMouvementReduit()
  const valeurDe = (jeton: string) => lignesDe(tableau).find((l) => l.jeton === jeton)?.valeur ?? ''
  const courbeEntree = valeurDe('courbe.entree')
  const dureeLente = mesure(valeurDe('duree.lente'))
  return (
    <div>
      {reduit && (
        <p className="m-0 mb-3 bg-fond-discret p-3 text-legende">
          Le mouvement réduit est demandé : le repère saute sans transition.
        </p>
      )}
      <ul className="m-0 list-none border-t border-trait p-0">
        {lignesDe(tableau).map(({ jeton, valeur, emploi }) => {
          const estCourbe = jeton.startsWith('courbe.')
          return (
            <li key={jeton} className="border-b border-trait py-4">
              <div className="flex items-center gap-4">
                {estCourbe && <Trace valeur={valeur} />}
                <Piste
                  nom={jeton}
                  duree={estCourbe ? dureeLente : mesure(valeur)}
                  courbe={estCourbe ? valeur : courbeEntree}
                  reduit={reduit}
                />
              </div>
              <p className="m-0 mt-2 text-legende">
                <code className="font-code">{jeton}</code>{' '}
                <span className="font-grasse">{valeur}</span>
                <span className="text-texte-secondaire"> : {emploi}</span>
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
