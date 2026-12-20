import type { Bac } from './bac.ts'

export default {
  composant: 'SegmentedControl',
  depart: { label: 'Vue' },
  fixes: {
    options: [
      { value: 'liste', label: 'Liste' },
      { value: 'tableau', label: 'Tableau' },
      { value: 'agenda', label: 'Agenda' },
    ],
  },
  // Le choix au départ ne change rien à ce qu'on voit : le premier segment actif est coché.
  ignorer: ['defaultValue'],
} satisfies Bac
