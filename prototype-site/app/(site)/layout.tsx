// PROTOTYPE jetable (branche proto/site-humain) : trois variantes du site humain du design system,
// switchables par `?variant=A|B|C`, sur trois pages types : l'Accueil, une Fondation, un Composant.
import '../../styles/site.css'
import type { ReactNode } from 'react'

export const metadata = { title: 'Design system Katalyx (prototype)' }

export default function Racine({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-fond text-texte font-texte text-corps">{children}</body>
    </html>
  )
}
