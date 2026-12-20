import type { Bac } from './bac.ts'

export default {
  composant: 'Notice',
  enfants: 'Les leads apparaîtront dans la liste dans quelques minutes.',
  depart: { tone: 'info', title: 'L’import est en cours.' },
} satisfies Bac
