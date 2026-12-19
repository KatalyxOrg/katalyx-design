// PROTOTYPE : la racine des cadres Produit, avec sa propre feuille (les rôles de Produit ont les
// mêmes noms que ceux d'Éditorial, d'où l'isolement dans un iframe).
import '../../styles/cadre.css'
import type { ReactNode } from 'react'

export default function Racine({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
