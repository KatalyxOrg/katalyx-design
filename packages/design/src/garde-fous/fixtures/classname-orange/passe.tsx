import { Bouton } from '@katalyx/design/react'
import Link from 'next/link'

export const Envoyer = () => (
  <>
    <Bouton className="mt-4">Envoyer</Bouton>
    <Link href="/aide" className="text-accent-texte">
      Aide
    </Link>
  </>
)
