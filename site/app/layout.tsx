// La racine Éditoriale du site (spec #117) : le pont `tailwind-editorial.css`, en clair seulement
// (Éditorial n'a pas de Thème sombre), la barre de tête et le pied de page sur chaque page.
import './site.css'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Pied, Tete } from './composants/habillage.tsx'

export const metadata: Metadata = {
  // Le nom du site après un tiret cadratin (Rédaction, « Le titre d’une page web »).
  title: { default: 'Design system Katalyx', template: '%s — design system Katalyx' },
  description:
    'Le design system de Katalyx : le Socle, la Déclinaison Éditorial et la Déclinaison Produit, Fiche par Fiche.',
}

export default function Racine({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-fond font-texte text-corps text-texte">
        <Tete />
        {children}
        <Pied />
      </body>
    </html>
  )
}
