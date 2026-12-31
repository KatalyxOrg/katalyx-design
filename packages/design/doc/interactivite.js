// L'interactivité des Composants Éditoriaux (ADR 0016, récit 46), injectée par `katalyx-doc` dans
// `<script data-katalyx>` : elle est dans le fichier, sans réseau. Elle n'ajoute que ce qui sert à
// l'écran, et l'impression se dégrade : le bouton de copie est retiré, un détail replié s'imprime
// déplié, l'étape en cours d'une Frise en direct n'est plus marquée. La Barre des statuts est
// calculée à partir du Tableau qu'elle résume. Rien ne change seul pendant la lecture.
;(() => {
  const ETATS = ['succes', 'attention', 'info', 'erreur', 'neutre']

  /** Bloc à copier : un bouton « Copier » dans l'en-tête, qui copie le contenu tel quel. */
  function blocsACopier() {
    for (const bloc of document.querySelectorAll('.k-code')) {
      const contenu = bloc.querySelector('.k-code__contenu')
      if (!contenu || bloc.querySelector('.k-code__copier')) continue
      let entete = bloc.querySelector('.k-code__entete')
      if (!entete) {
        entete = document.createElement('div')
        entete.className = 'k-code__entete'
        bloc.prepend(entete)
      }
      const titre = bloc.querySelector('.k-code__titre')?.textContent?.trim()
      const bouton = document.createElement('button')
      bouton.type = 'button'
      bouton.className = 'k-code__copier'
      bouton.textContent = 'Copier'
      if (titre) bouton.setAttribute('aria-label', `Copier : ${titre}`)
      bouton.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(contenu.textContent ?? '')
          bouton.textContent = 'Copié'
        } catch {
          bouton.textContent = 'Copie impossible'
        }
        setTimeout(() => {
          bouton.textContent = 'Copier'
        }, 2000)
      })
      entete.append(bouton)
    }
  }

  /** Barre des statuts : un segment par Statut du Tableau, proportionnel à son nombre, et sa légende. */
  function barresDesStatuts() {
    for (const barre of document.querySelectorAll('.k-barre-statuts[data-k-tableau]')) {
      const tableau = document.getElementById(barre.getAttribute('data-k-tableau') ?? '')
      if (!tableau) continue
      const groupes = new Map()
      for (const statut of tableau.querySelectorAll('.k-statut')) {
        const libelle = (statut.textContent ?? '').trim()
        const etat = ETATS.find((e) => statut.classList.contains(`k-statut--${e}`)) ?? 'neutre'
        const cle = `${etat} ${libelle}`
        const groupe = groupes.get(cle) ?? { etat, libelle, nombre: 0 }
        groupe.nombre++
        groupes.set(cle, groupe)
      }
      barre.replaceChildren()
      if (groupes.size === 0) continue
      const segments = document.createElement('div')
      segments.className = 'k-barre-statuts__barre'
      segments.setAttribute('aria-hidden', 'true')
      const legende = document.createElement('ul')
      legende.className = 'k-barre-statuts__legende'
      for (const { etat, libelle, nombre } of groupes.values()) {
        const segment = document.createElement('span')
        segment.className = `k-barre-statuts__segment k-barre-statuts__segment--${etat}`
        segment.style.flexGrow = String(nombre)
        // Le nombre distingue les segments en noir et blanc, dans l'ordre de la légende.
        segment.textContent = String(nombre)
        segments.append(segment)
        const entree = document.createElement('li')
        const statut = document.createElement('span')
        statut.className = `k-statut k-statut--${etat}`
        statut.textContent = libelle
        const compte = document.createElement('span')
        compte.className = 'k-barre-statuts__compte'
        compte.textContent = String(nombre)
        entree.append(statut, ' ', compte)
        legende.append(entree)
      }
      barre.append(segments, legende)
    }
  }

  /** Frise en direct : l'étape dont l'heure (`data-heure`, « 09:20 ») encadre l'heure du poste. */
  function frisesEnDirect() {
    const minutes = (heure) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(heure ?? '')
      return m ? Number(m[1]) * 60 + Number(m[2]) : undefined
    }
    const maintenant = new Date()
    const instant = maintenant.getHours() * 60 + maintenant.getMinutes()
    for (const frise of document.querySelectorAll('.k-frise--direct')) {
      const etapes = [...frise.querySelectorAll('.k-frise__etape')]
      etapes.forEach((etape, i) => {
        etape.removeAttribute('data-k-maintenant')
        if (etape.getAttribute('aria-current') === 'step') etape.removeAttribute('aria-current')
        const debut = minutes(etape.getAttribute('data-heure'))
        const suivante = minutes(etapes[i + 1]?.getAttribute('data-heure'))
        const fin = suivante ?? (debut ?? 0) + Number(etape.getAttribute('data-duree') ?? 0)
        if (debut !== undefined && instant >= debut && instant < fin) {
          etape.setAttribute('data-k-maintenant', '')
          etape.setAttribute('aria-current', 'step')
        }
      })
    }
  }

  /**
   * Un document A4 dans une fenêtre étroite : un Tableau plus large que sa colonne défile dans un
   * cadre à lui, que le clavier atteint et qui porte un nom ; la page, elle, ne défile pas de côté.
   */
  function tableauxDansUneFenetreEtroite() {
    if (document.documentElement.getAttribute('data-k-format') === 'presentation') return
    const etroite = matchMedia('(max-width: 40rem)')
    const encadrer = () => {
      for (const cadre of document.querySelectorAll('.k-tableau__defilement'))
        cadre.replaceWith(...cadre.childNodes)
      if (!etroite.matches) return
      for (const tableau of document.querySelectorAll('.k-tableau')) {
        if (tableau.offsetWidth <= (tableau.parentElement?.clientWidth ?? 0)) continue
        const cadre = document.createElement('div')
        cadre.className = 'k-tableau__defilement'
        cadre.tabIndex = 0
        cadre.setAttribute('role', 'region')
        cadre.setAttribute('aria-label', tableau.caption?.textContent?.trim() || 'Tableau')
        tableau.replaceWith(cadre)
        cadre.append(tableau)
      }
    }
    encadrer()
    // Les polices du document changent la largeur des Tableaux, la rotation du téléphone aussi.
    document.fonts.ready.then(encadrer)
    addEventListener('resize', encadrer)
  }

  /** Les détails repliés s'ouvrent à l'impression, puis se referment (le CSS fait de même). */
  function detailsALImpression() {
    let ouverts = []
    addEventListener('beforeprint', () => {
      ouverts = [...document.querySelectorAll('details:not([open])')]
      for (const d of ouverts) d.open = true
    })
    addEventListener('afterprint', () => {
      for (const d of ouverts) d.open = false
      ouverts = []
    })
  }

  const demarrer = () => {
    blocsACopier()
    barresDesStatuts()
    frisesEnDirect()
    tableauxDansUneFenetreEtroite()
    detailsALImpression()
    // La Frise en direct se recalcule au retour sur la page, jamais pendant la lecture.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') frisesEnDirect()
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer)
  else demarrer()
})()
