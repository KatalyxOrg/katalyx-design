// PROTOTYPE : ce que les balises `<!-- exemple … -->` (Q12) diraient, écrit ici en dur pour deux
// Fiches. Après la rubrique nommée, la page pose l'exemple.
export interface Exemple {
  scene: string
  titre: string
  code: string
}

export const EXEMPLES: Record<string, { apercu?: Exemple; apres: Record<string, Exemple[]> }> = {
  'produit/bouton': {
    apercu: {
      scene: 'apercu',
      titre: 'Les quatre variantes',
      code: `<Button variant="primary">Enregistrer</Button>
<Button>Annuler</Button>
<Button variant="ghost">Répondre</Button>
<Button variant="danger">Supprimer</Button>`,
    },
    apres: {
      Variantes: [
        {
          scene: 'tailles',
          titre: 'Les deux tailles, avec et sans icône',
          code: `<Button size="sm">Filtrer</Button>
<Button>Filtrer</Button>
<Button variant="primary" icon={<Plus />}>Ajouter</Button>
<Button icon={<Trash2 />} aria-label="Supprimer le lead" />`,
        },
      ],
      États: [
        {
          scene: 'etats',
          titre: 'Repos, désactivé, chargement',
          code: `<Button variant="primary">Enregistrer</Button>
<Button variant="primary" disabled>Enregistrer</Button>
<Button variant="primary" loading loadingLabel="Enregistrement de la fiche">Enregistrer</Button>`,
        },
      ],
    },
  },
}
