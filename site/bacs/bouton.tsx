import { Plus } from 'lucide-react'
import type { Bac } from './bac.ts'

export default {
  composant: 'Button',
  enfants: 'Enregistrer',
  depart: { variant: 'primary' },
  elements: {
    icon: {
      libelle: 'Icône',
      element: <Plus />,
      code: '<Plus />',
      module: 'lucide-react',
      noms: ['Plus'],
    },
  },
  ignorer: ['type', 'aria-label'],
} satisfies Bac
