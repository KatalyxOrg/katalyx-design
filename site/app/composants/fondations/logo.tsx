// Le Logo (récit 33) : les fichiers du paquet posés tels que livrés (`logo-deforme`), chacun sur son
// fond et à sa largeur minimale, entouré de sa zone de protection (`logo-sans-zone`), puis cette zone
// tracée autour du symbole. Les largeurs viennent du
// tableau de la Fiche, le rapport de la zone de son texte, la hauteur du X des proportions du fichier.
import {
  logo,
  type NomDeLogo,
  partDuX,
  proportionDuLogo,
  ZONE_DE_PROTECTION,
} from '../../../lib/donnees.ts'
import type { Tableau } from '../../../lib/fiche.ts'
import { lignesDe, mesure } from '../../../lib/fondations.ts'
import { enFrancais } from './couleur.tsx'

const SURFACES = {
  clair: { classe: 'border border-trait bg-fond', nom: 'un fond clair' },
  aplat: { classe: 'bg-aplat', nom: 'l’aplat' },
  orange: { classe: 'bg-accent', nom: 'l’orange' },
}

const FONDS: { nom: NomDeLogo; fond: keyof typeof SURFACES }[] = [
  { nom: 'logo-noir', fond: 'clair' },
  { nom: 'logo-blanc', fond: 'aplat' },
  { nom: 'logo-encre', fond: 'orange' },
  { nom: 'symbole-noir', fond: 'clair' },
  { nom: 'symbole-blanc', fond: 'aplat' },
]

export function Logo({ tableau }: { tableau: Tableau }) {
  const largeur = (jeton: string) =>
    mesure(lignesDe(tableau).find((l) => l.jeton === jeton)?.valeur ?? '')
  const largeurDe = (nom: NomDeLogo) =>
    largeur(
      nom.startsWith('logo')
        ? 'dimension.logo-largeur-minimale'
        : 'dimension.symbole-largeur-minimale',
    )
  // La zone de protection d'un fichier à sa largeur minimale (`logo-sans-zone`) : 1,618 fois sa
  // hauteur du X, que chaque échantillon garde libre autour de lui, bord de son fond compris.
  const zoneDe = (nom: NomDeLogo) =>
    largeurDe(nom) * proportionDuLogo(nom) * partDuX(nom) * ZONE_DE_PROTECTION
  const symbole = largeurDe('symbole-noir')
  const zone = zoneDe('symbole-noir')

  return (
    <div>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
        {FONDS.map(({ nom, fond }) => (
          <li key={nom}>
            <div
              className={`flex items-center justify-center ${SURFACES[fond].classe}`}
              style={{ padding: zoneDe(nom) }}
            >
              <img src={logo(nom)} alt="Katalyx" width={largeurDe(nom)} className="block" />
            </div>
            <p className="m-0 mt-2 text-legende">
              <code className="font-code">logos/{nom}.svg</code>{' '}
              <span className="text-texte-secondaire">
                sur {SURFACES[fond].nom}, à sa largeur minimale de {largeurDe(nom)} px
              </span>
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div
          className="shrink-0 border border-dashed border-texte-secondaire"
          style={{ padding: `${zone}px` }}
        >
          <img src={logo('symbole-noir')} alt="" width={symbole} className="block" />
        </div>
        <p className="m-0 min-w-0 flex-1 text-legende">
          <span className="font-grasse">La zone de protection</span>
          <span className="text-texte-secondaire">
              : {enFrancais(ZONE_DE_PROTECTION, 3)} fois la hauteur du X tout autour, ici le
            pointillé, libre de tout texte et de tout trait.
          </span>
        </p>
      </div>
    </div>
  )
}
