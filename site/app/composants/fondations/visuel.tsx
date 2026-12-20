// Le visuel d'un tableau de jetons (#121) : il prend la place du tableau dans sa rubrique, choisi par
// la famille que le module de lecture donne (`visuelDe`). Une famille sans visuel garde son tableau.
// Chaque visuel lit ses valeurs dans le tableau de la Fiche, régénéré par `pnpm design:tokens`, ou
// dans la source des jetons : aucune n'est écrite ici (récit 34, vérifié par `fondations.test.ts`).
import type { ReactNode } from 'react'
import { COULEURS, PAIRES } from '../../../lib/donnees.ts'
import type { Tableau } from '../../../lib/fiche.ts'
import { pairesDe, visuelDe } from '../../../lib/fondations.ts'
import { Nuancier, Paires } from './couleur.tsx'
import { Logo } from './logo.tsx'
import { Elevation, Icones, Rayons, Reglette } from './mesures.tsx'
import { Mouvement } from './mouvement.tsx'
import { Echelle, Graisses, Polices } from './typographie.tsx'
import { Verificateur } from './verificateur.tsx'

/** Le visuel d'un tableau de jetons, ou rien quand le tableau suffit. */
export function VisuelDeJetons({
  famille,
  tableau,
}: {
  famille: string
  tableau: Tableau
}): ReactNode {
  const visuel = visuelDe(famille)
  if (!visuel) return null
  const contenu = (() => {
    switch (visuel) {
      case 'nuancier':
        return <Nuancier tableau={tableau} />
      case 'paires':
        return (
          <>
            <Paires paires={pairesDe(tableau)} couleurs={COULEURS} />
            {/* Le vérificateur suit le tableau des paires de la Fiche Couleur (récit 29). */}
            {famille === 'contraste' && <Verificateur couleurs={COULEURS} paires={PAIRES} />}
          </>
        )
      case 'polices':
        return <Polices tableau={tableau} />
      case 'echelle':
        return <Echelle tableau={tableau} />
      case 'graisses':
        return <Graisses tableau={tableau} />
      case 'reglette':
        return <Reglette tableau={tableau} />
      case 'rayons':
        return <Rayons tableau={tableau} />
      case 'elevation':
        return <Elevation tableau={tableau} />
      case 'mouvement':
        return <Mouvement tableau={tableau} />
      case 'logo':
        return <Logo tableau={tableau} />
      case 'icones':
        return <Icones tableau={tableau} />
    }
  })()
  return (
    <div className="my-5" data-visuel={visuel} data-famille={famille}>
      {contenu}
    </div>
  )
}
