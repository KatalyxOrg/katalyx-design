// Le cadre des exemples Éditoriaux (spec #117, récits 45 et 46) : la racine du site qui porte la
// feuille de `katalyx-doc`, isolée dans un iframe comme le cadre Produit. Chaque fragment a une page
// par rendu, `/cadres/editorial/<composant>/<fragment>/<rendu>/`, construite par `construire.ts`
// avec le fragment dedans et la feuille de son rendu (`ecran.css`, `a4.css`, `diapo.css`) : il se
// voit sans JavaScript. La diapositive pose aussi `data-k-format="presentation"` sur la racine,
// comme un document. Le web a la feuille d'un Support Éditorial web (`web.css`). Ce script l'enrichit : une page A4 ou une diapositive garde sa taille fixe et
// se réduit pour tenir dans la largeur du cadre, et le cadre annonce sa hauteur à la page parente,
// avec le protocole du cadre Produit.

function annoncerLaHauteur() {
  let derniere = 0
  const envoyer = () => {
    const hauteur = Math.ceil(document.documentElement.scrollHeight)
    if (hauteur === derniere) return
    derniere = hauteur
    window.parent.postMessage({ cadre: location.pathname, hauteur }, '*')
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

function monter() {
  const racine = document.getElementById('cadre')
  if (!racine) return
  const { composant, scene, rendu } = document.documentElement.dataset
  racine.dataset.scene = `${composant}:${scene}`
  // L'écran et le web suivent la largeur du cadre ; une page fixe s'y réduit.
  if (rendu !== 'ecran' && rendu !== 'web') ajuster(racine)
  annoncerLaHauteur()
}

monter()
