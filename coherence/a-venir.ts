// Ce que la doc annonce sans l'avoir encore livré. Chaque ticket qui livre vide la liste qui le
// concerne, et les tests échouent si une entrée livrée y reste, ou si une entrée manquante n'y est
// pas. Vides à la fin de la spec #23.

/**
 * Les P1 d'un inventaire dont la Fiche n'est pas encore écrite. Un inventaire écrit par #28
 * (Éditorial) ou #31 (Produit) y inscrit ses P1 ; chaque livraison de Fiche les en retire. Une P2
 * promue en P1 s'y inscrit le temps d'écrire sa Fiche.
 */
export const FICHES_A_VENIR: Record<'editorial' | 'produit', string[]> = {
  editorial: [],
  produit: [],
}

/**
 * Les règles vérifiées par `lint` dont le plugin GritQL n'est pas encore écrit : celles du premier
 * lot de l'ADR 0015, que #30 livre. Une règle qui passe au lint s'y inscrit jusqu'à son plugin.
 */
export const REGLES_LINT_A_VENIR: string[] = [
  'couleur-en-dur',
  'police-hors-design-system',
  'degrade-ou-halo',
  'emoji-comme-icone',
  'bouton-icone-sans-nom',
  'orange-en-statut',
  'icone-sur-pastille',
  'classname-orange',
  'typographie-francaise',
  'mots-creux',
  'classname-visuel',
  'rayon-en-dur',
  'exclamation',
]
