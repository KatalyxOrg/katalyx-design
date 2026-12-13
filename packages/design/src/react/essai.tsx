// Les aides des tests des Composants (seam 3) : chargées avant chaque fichier de test, elles
// démontent le rendu après chaque test et passent axe sur ce qui est rendu. Hors du build publié.
import { cleanup } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach } from 'vitest'

afterEach(cleanup)

/**
 * Les violations d'axe dans ce qui est rendu, en une ligne chacune (règle, cible, message). Le
 * contraste n'est pas jugé ici : happy-dom n'applique pas les feuilles, et les paires de jetons sont
 * vérifiées par la chaîne (seam 1). `region` vise une page entière, pas un Composant isolé.
 */
export async function violationsAxe(racine: Element = document.body): Promise<string[]> {
  const resultat = await axe.run(racine, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  return resultat.violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${v.help}`),
  )
}
