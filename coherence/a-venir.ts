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
  // Les rangs 5 à 8 de l'inventaire, livrés par #32.
  produit: [],
}

/**
 * Les règles vérifiées par `lint` dont le plugin GritQL n'est pas encore écrit : celles du premier
 * lot de l'ADR 0015, livré par #30. Une règle qui passe au lint s'y inscrit jusqu'à son plugin.
 */
export const REGLES_LINT_A_VENIR: string[] = []

/**
 * Les Composants P1 (par leur identifiant) et les Modèles P1 (par le nom de leur Fiche) d'Éditorial
 * qu'aucun exemple de Forme ne montre encore. La Diapositive de capture (#127) montre le vrai écran
 * d'un outil : les exemples des Formes, au contenu réel et public, n'en ont pas encore ; elle en
 * sort quand une Forme reçoit une capture réelle. Le Clavier et la Diapositive de format (#134),
 * l'Équipe et sa diapositive (#137) attendent la réécriture de l'exemple de la présentation
 * commerciale (#138).
 */
export const EXEMPLES_A_VENIR: string[] = [
  'diapositive-de-capture',
  'k-clavier',
  'diapositive-de-format',
  'k-equipe',
  'diapositive-d-equipe',
]
