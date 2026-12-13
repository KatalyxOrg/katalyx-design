// La liste fermée des mots creux et du registre IA (ADR 0012), vérification 12 de `katalyx-doc`.
// Une expression est cherchée en minuscules, en mot entier, apostrophe droite. La source de la
// liste est la Fiche Rédaction du Socle : cette copie doit la suivre (un test de divergence viendra
// avec la Fiche et les règles GritQL du premier lot).
export const MOTS_INTERDITS = [
  // Mots creux de la promesse publicitaire.
  'découvrez',
  'découvre',
  'en toute simplicité',
  'fluide',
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
