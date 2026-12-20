import type { Bac } from './bac.ts'

const choixUnique: Bac = {
  composant: 'RadioGroup',
  depart: { label: 'Votre niveau en Python', hint: 'Une seule réponse.' },
  fixes: {
    options: [
      { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
      { value: 'pratique', label: 'Pratique' },
      { value: 'maitrise', label: 'Maîtrise' },
    ],
  },
  // Le nom et le choix au départ ne changent rien à ce qu'on voit ; les ids, le formulaire.
  ignorer: ['aria-describedby', 'name', 'defaultValue'],
}

export default choixUnique
