import { Users } from 'lucide-react'
import type { Bac } from './bac.ts'

export default {
  composant: 'EmptyState',
  depart: { title: 'Aucun lead pour l’instant', icon: true },
  elements: {
    icon: {
      libelle: 'Icône',
      element: <Users />,
      code: '<Users />',
      module: 'lucide-react',
      noms: ['Users'],
    },
  },
} satisfies Bac
