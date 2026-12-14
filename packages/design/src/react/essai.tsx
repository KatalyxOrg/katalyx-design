// Les aides des tests des Composants (seam 3) : chargées avant chaque fichier de test, elles
// démontent le rendu après chaque test et passent axe sur ce qui est rendu. Hors du build publié.
import { cleanup } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach } from 'vitest'

afterEach(cleanup)

/**
 * Les violations d'axe dans ce qui est rendu, en une ligne chacune (règle, cible, message). Le
 * contraste n'est pas jugé ici : happy-dom n'applique pas les feuilles, et les paires de jetons sont
 * vérifiées par la chaîne (seam 1). `region` vise une page entière, pas un Composant isolé. Les
 * gardes de focus de Base UI (Menu, Infobulle) sont écartées : des `span` `aria-hidden` focalisables
 * à dessein, qui renvoient le focus dans le Menu ou à son déclencheur, et qu'aucun lecteur d'écran
 * n'atteint.
 */
export async function violationsAxe(racine: Element = document.body): Promise<string[]> {
  const contexte = { include: [racine], exclude: [['[data-base-ui-focus-guard]']] }
  const resultat = await axe.run(contexte as axe.ElementContext, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  return resultat.violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id} : ${n.target.join(' ')} : ${v.help}`),
  )
}

/** La description accessible d'un élément : le texte de ce que nomme son `aria-describedby`. */
export function descriptionDe(element: Element): string {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim()
}
