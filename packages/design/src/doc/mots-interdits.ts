// La liste fermée des mots creux et du registre IA (ADR 0012), vérification 12 de `katalyx-doc`.
// Une expression est cherchée en minuscules, en mot entier, apostrophe droite. La source de la
// liste est la Fiche Rédaction du Socle, arrêtée en #26 (24 expressions) : cette copie la suit,
// comme le plugin GritQL `mots-creux` (le test de divergence est `coherence/mots-creux.ts`).
export const MOTS_INTERDITS = [
  // Mots creux de la promesse publicitaire.
  'découvrez',
  'à découvrir',
  'en toute simplicité',
  'puissant',
  'puissante',
  'puissants',
  'puissantes',
  'sans couture',
  'de nouvelle génération',
  'révolutionner',
  'révolutionnaire',
  'booster',
  'propulser',
  'libérer le potentiel',
  "n'hésitez pas",
  'il convient de',
  'dans un contexte de',
  // Registre IA.
  'dans le paysage actuel',
  'il est important de noter',
  'il est essentiel de noter',
  'plongeons',
  "à l'ère du numérique",
  'en constante évolution',
  'en conclusion',
]
