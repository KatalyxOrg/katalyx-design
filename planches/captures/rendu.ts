// Les assertions de rendu d'une Planche : un échec qui dit ce qui ne va pas vaut mieux qu'un diff
// d'image. `constatsDeRendu` s'exécute dans la page (`locator.evaluate`) : elle ne ferme sur rien du
// module, ses aides sont déclarées dedans. Repris de Kather.

export interface Constat {
  regle: 'cible-trop-petite' | 'debordement-horizontal' | 'libelle-sur-deux-lignes'
  /** L'élément en cause : sa balise et son nom accessible ou son texte. */
  element: string
  detail: string
}

export function constatsDeRendu(racine: Element): Constat[] {
  /** WCAG 2.5.8, `dimension.cible-minimale`. */
  const CIBLE = 24
  /** L'arrondi des positions fractionnaires de la mise en page. */
  const TOLERANCE = 1
  const INTERACTIFS = [
    'a[href]',
    'button',
    'input:not([type="hidden"])',
    'select',
    'textarea',
    'summary',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="checkbox"]',
    '[role="radio"]',
    '[role="switch"]',
    '[role="menuitem"]',
    '[role="option"]',
    '[tabindex]:not([tabindex="-1"]):not([role="tabpanel"]):not([data-base-ui-focus-guard])',
  ].join(',')

  const nom = (el: Element) => {
    const texte = (
      el.getAttribute('aria-label') ??
      (el as HTMLElement).innerText ??
      el.textContent ??
      ''
    )
      .replace(/\s+/g, ' ')
      .trim()
    const court = texte.length > 40 ? `${texte.slice(0, 39)}…` : texte
    return court ? `${el.localName} « ${court} »` : el.localName
  }
  // Le texte masqué (`sr-only`, `clip-path: inset(50%)`) n'est donné qu'au lecteur d'écran. Un
  // élément sans boîte n'est pas rendu du tout.
  const visible = (el: Element) => {
    const style = getComputedStyle(el)
    return (
      el.getClientRects().length > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.clipPath !== 'inset(50%)' &&
      !(style.position === 'absolute' && el.getBoundingClientRect().width <= 1)
    )
  }

  const constats: Constat[] = []

  for (const el of racine.querySelectorAll(INTERACTIFS)) {
    if (!visible(el)) continue
    const { width, height } = el.getBoundingClientRect()
    if (width + TOLERANCE < CIBLE || height + TOLERANCE < CIBLE)
      constats.push({
        regle: 'cible-trop-petite',
        element: nom(el),
        detail: `${Math.round(width)} × ${Math.round(height)} px, au lieu de ${CIBLE} × ${CIBLE} au moins`,
      })
  }

  // Une marque en position absolue peut déborder de son Composant : rien n'est coupé tant que la
  // boîte ne coupe pas (`overflow` visible). Elle déborde vraiment si elle fait déborder la
  // Planche, ou une boîte qui la coupe.
  const positionne = (el: Element) => ['absolute', 'fixed'].includes(getComputedStyle(el).position)
  const debordeSansSesMarques = (el: Element) => {
    const marques = [...el.querySelectorAll('*')].filter(positionne) as HTMLElement[]
    const avant = marques.map((m) => m.style.display)
    for (const m of marques) m.style.display = 'none'
    const deborde = el.scrollWidth > el.clientWidth + TOLERANCE
    marques.forEach((m, i) => {
      m.style.display = avant[i] ?? ''
    })
    return deborde
  }

  for (const el of [racine, ...racine.querySelectorAll('*')]) {
    if (!visible(el) || el.clientWidth === 0) continue
    // Le contenu d'un SVG n'a pas de boîte CSS : ce qui sort du dessin est coupé par le `<svg>`,
    // jugé, lui, comme une boîte.
    if (el instanceof SVGElement && el.localName !== 'svg') continue
    const coupe = getComputedStyle(el).overflowX !== 'visible'
    if (
      el.scrollWidth > el.clientWidth + TOLERANCE &&
      (el === racine || coupe || debordeSansSesMarques(el))
    )
      constats.push({
        regle: 'debordement-horizontal',
        element: nom(el),
        detail: `contenu de ${el.scrollWidth} px dans ${el.clientWidth} px`,
      })
  }

  // Le libellé d'un Bouton tient sur une ligne (Fiche Bouton) : aucun de ses textes ne passe à la
  // ligne. Deux textes empilés à dessein (le nombre et le libellé d'un Compteur de statut, le nom et
  // le détail du Menu de l'utilisateur) sont chacun sur une ligne.
  for (const el of racine.querySelectorAll('button:not([role^="menuitem"]), [role="button"]')) {
    if (!visible(el)) continue
    let pire = 1
    const parcours = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let noeud = parcours.nextNode(); noeud; noeud = parcours.nextNode()) {
      if (!noeud.textContent?.trim()) continue
      const plage = document.createRange()
      plage.selectNodeContents(noeud)
      const boites = [...plage.getClientRects()].filter((r) => r.width > 0)
      // Une nouvelle ligne commence sous le bas de la précédente.
      let lignes = 0
      let bas = Number.NEGATIVE_INFINITY
      for (const r of boites.sort((a, b) => a.top - b.top)) {
        if (r.top >= bas - TOLERANCE) lignes += 1
        bas = Math.max(bas, r.bottom)
      }
      pire = Math.max(pire, lignes)
    }
    if (pire > 1)
      constats.push({
        regle: 'libelle-sur-deux-lignes',
        element: nom(el),
        detail: `le libellé tient sur ${pire} lignes`,
      })
  }

  return constats
}
