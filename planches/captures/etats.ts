// Les états forcés d'une Planche : `CSS.forcePseudoState` du protocole de Chromium sur chaque
// élément marqué `data-forcer="hover"` (ou `focus-visible`, `active`, plusieurs séparés par une
// espace). La session reste ouverte avec la page : l'état tient jusqu'à la capture. Repris de Kather.
import type { Page } from '@playwright/test'

export async function forcerLesEtats(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 })
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: '[data-forcer]',
  })
  for (const nodeId of nodeIds) {
    const { attributes } = await cdp.send('DOM.getAttributes', { nodeId })
    const valeur = attributes[attributes.indexOf('data-forcer') + 1] ?? ''
    await cdp.send('CSS.forcePseudoState', {
      nodeId,
      forcedPseudoClasses: valeur.split(/\s+/).filter(Boolean),
    })
  }
  return nodeIds.length
}
