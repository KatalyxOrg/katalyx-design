// L'habillage de chaque page (forme fixée par le prototype) : une barre de tête claire avec le logo,
// la navigation, la recherche et la version ; un pied de page sobre, sans Temps fort.
import type { ReactNode } from 'react'
import { logo } from '../../lib/donnees.ts'
import { DEPOT_GITHUB, type Partie, VERSION } from '../../lib/fiche.ts'
import { Recherche } from './recherche.tsx'

export const NOMS_DES_PARTIES: Record<Partie, string> = {
  socle: 'Socle',
  editorial: 'Éditorial',
  produit: 'Produit',
}

const NAVIGATION: [string, string][] = [
  ['Socle', '/socle/'],
  ['Éditorial', '/editorial/'],
  ['Produit', '/produit/'],
  ['Bien démarrer', '/bien-demarrer/'],
]

/** Le pied de page mène aux pages écrites à la main et au Glossaire. */
const PAGES_DU_PIED: [string, string][] = [
  ['Principes', '/principes/'],
  ['Contribuer', '/contribuer/'],
  ['Nouveautés', '/nouveautes/'],
  ['Glossaire', '/glossaire/'],
]

export function Tete({ courante }: { courante?: string }) {
  return (
    <header className="relative border-b border-trait">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-fond focus:p-3"
      >
        Aller au contenu
      </a>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4 px-5 py-4 md:px-6">
        <a href="/" className="shrink-0">
          {/* Le logotype du paquet, tel que livré, à sa largeur minimale (`logo-trop-petit`). */}
          <img src={logo('logo-noir')} alt="Katalyx, accueil du design system" width={140} />
        </a>
        <nav aria-label="Parties du design system" className="flex flex-wrap gap-x-5 gap-y-2">
          {NAVIGATION.map(([nom, adresse]) => (
            <a
              key={adresse}
              href={adresse}
              aria-current={courante === adresse ? 'page' : undefined}
              className={`font-grasse underline-offset-4 hover:underline ${courante === adresse ? 'underline' : ''}`}
            >
              {nom}
            </a>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end gap-5">
          <Recherche />
          <span className="text-legende text-texte-secondaire">v{VERSION}</span>
        </div>
      </div>
    </header>
  )
}

export function Pied() {
  return (
    <footer className="mt-section bg-fond-discret">
      <div className="flex flex-wrap justify-between gap-5 px-5 py-7 text-legende text-texte-secondaire md:px-6">
        <p className="m-0">
          Design system Katalyx, version {VERSION}. Code sous licence MIT ; le nom et le logo
          restent réservés.
        </p>
        <nav aria-label="Pages du site" className="flex flex-wrap gap-x-5 gap-y-2">
          {PAGES_DU_PIED.map(([nom, adresse]) => (
            <a key={adresse} href={adresse} className="text-texte underline">
              {nom}
            </a>
          ))}
          <a href={DEPOT_GITHUB} className="text-texte underline">
            Le dépôt sur GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}

/** Le Surtitre d'Éditorial : un carré orange, puis une ligne en grasse. */
export function Surtitre({
  children,
  surAplat = false,
}: {
  children: ReactNode
  surAplat?: boolean
}) {
  return (
    <p
      className={`m-0 flex items-baseline gap-2 text-legende font-grasse ${surAplat ? 'text-sur-aplat-secondaire' : 'text-texte-secondaire'}`}
    >
      <span aria-hidden className="inline-block size-[0.6em] shrink-0 bg-accent" />
      <span>{children}</span>
    </p>
  )
}
