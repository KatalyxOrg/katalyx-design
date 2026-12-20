// Le cadre des exemples Éditoriaux (spec #117, récits 45 et 46) : la racine du site qui porte la
// feuille de `katalyx-doc`, isolée dans un iframe comme le cadre Produit. L'adresse choisit le
// fragment et le rendu : `/cadres/editorial/?composant=encadre&scene=attention&rendu=a4`. Chaque
// rendu a sa feuille (`ecran.css`, `a4.css`, `diapo.css`, construites par `construire.ts`) ; la
// diapositive pose aussi `data-k-format="presentation"` sur la racine, comme un document. Une page
// A4 ou une diapositive garde sa taille fixe et se réduit pour tenir dans la largeur du cadre. Le
// cadre annonce sa hauteur à la page parente, avec le protocole du cadre Produit.

/** Les fragments, par Fiche puis par nom, tels qu'écrits. */
export type Fragments = Record<string, Record<string, string>>

export const RENDUS_DU_CADRE = ['ecran', 'a4', 'diapo'] as const
type RenduDuCadre = (typeof RENDUS_DU_CADRE)[number]

const parametres = new URLSearchParams(location.search)

function annoncerLaHauteur() {
  let derniere = 0
  const envoyer = () => {
    const hauteur = Math.ceil(document.documentElement.scrollHeight)
    if (hauteur === derniere) return
    derniere = hauteur
    window.parent.postMessage({ cadre: location.search, hauteur }, '*')
  }
  envoyer()
  // La page qui s'hydrate après le chargement du cadre a manqué ses messages : elle les redemande.
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || !e.data?.demande) return
    derniere = 0
    envoyer()
  })
  new ResizeObserver(envoyer).observe(document.body)
  // Un détail qui s'ouvre change la hauteur.
  new MutationObserver(() => requestAnimationFrame(envoyer)).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
  })
}

/** Une page fixe (A4, diapositive) se réduit pour tenir dans la largeur du cadre, jamais ne grandit. */
function ajuster(racine: HTMLElement) {
  const reduire = () => {
    racine.style.zoom = '1'
    // La page se réduit à la boîte de contenu du `<body>`, dont la marge ne se réduit pas.
    const corps = getComputedStyle(document.body)
    const place =
      document.documentElement.clientWidth -
      Number.parseFloat(corps.paddingLeft) -
      Number.parseFloat(corps.paddingRight) -
      Number.parseFloat(corps.marginLeft) -
      Number.parseFloat(corps.marginRight)
    const echelle = Math.min(1, place / racine.getBoundingClientRect().width)
    racine.style.zoom = String(echelle)
  }
  reduire()
  window.addEventListener('resize', reduire)
}

/**
 * `logos` : la data URI de chaque logo du paquet, par nom. Le cadre pose chaque `<img data-k-logo>`
 * comme `katalyx-doc` le fait dans un document.
 */
export function monter(fragments: Fragments, logos: Record<string, string>) {
  const composant = parametres.get('composant') ?? ''
  const scene = parametres.get('scene') ?? ''
  const demande = parametres.get('rendu') ?? ''
  const rendu: RenduDuCadre = (RENDUS_DU_CADRE as readonly string[]).includes(demande)
    ? (demande as RenduDuCadre)
    : 'ecran'
  const racine = document.getElementById('cadre')
  const html = fragments[composant]?.[scene]
  if (!racine) return
  if (html === undefined) throw new Error(`Aucun fragment « ${scene} » pour « ${composant} »`)
  if (rendu === 'diapo') document.documentElement.dataset.kFormat = 'presentation'
  document.documentElement.dataset.rendu = rendu
  const feuille = document.createElement('link')
  feuille.rel = 'stylesheet'
  feuille.href = `${rendu}.css`
  feuille.addEventListener('load', () => {
    racine.innerHTML = html
    for (const img of racine.querySelectorAll<HTMLImageElement>('img[data-k-logo]')) {
      const source = logos[img.dataset.kLogo ?? '']
      if (source) img.src = source
    }
    racine.dataset.scene = `${composant}:${scene}`
    // L'interactivité des Composants (`k-code`, Barre des statuts, Frise en direct), après le fragment.
    const script = document.createElement('script')
    script.src = 'interactivite.js'
    document.body.append(script)
    if (rendu !== 'ecran') ajuster(racine)
    annoncerLaHauteur()
  })
  document.head.append(feuille)
}
