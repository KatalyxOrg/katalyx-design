// Les vérifications faites dans la page, avant l'impression, sur le DOM tel que Chrome l'a mis en
// page : 1 (polices déclarées), 2, 3, 4, 6, 9, 10, 11, 12 et 13. `rendre.ts` l'appelle à l'écran puis
// pour l'impression ; seule la 1 garde les fautes des deux médias, les autres ne dépendent pas du
// média ou ne valent que pour l'impression (la 3). La 5 (réseau) est relevée par le routage de
// Playwright, et la part de la 1 qui lit les polices réellement employées passe par le protocole de
// Chrome (`polices.ts`).
//
// `verifierLaPage` est envoyée telle quelle dans la page par `page.evaluate` : elle ne doit rien
// référencer hors de son corps.
import type { Faute, Passage } from './verifications.ts'

export interface EntreeDeLaPage {
  /** Les familles du design system. */
  familles: string[]
  /** Les plages de points de code couvertes par au moins une police de la pile, triées. */
  couverture: [number, number][]
  /** La liste fermée des mots interdits, en minuscules, apostrophe droite. */
  mots: string[]
  /** Les motifs des nombres aux espaces ordinaires (`corriger.ts`) : milliers, unité, durée. */
  nombres: string[]
  /** Le motif d'un jalon (« J+30 ») écrit avec des espaces (`corriger.ts`). */
  jalon: string
  /** Le nombre de mots au plus d'un titre de diapositive (vérification 13). */
  motsParTitre: number
  /** Les seuils des avertissements d'une présentation (#97, #125), qui ne bloquent pas le rendu. */
  seuils: {
    /** Selon la densité de la présentation (#132). */
    motsParDiapositive: number
    memeModeleALaSuite: number
    /** Un Tableau au plus pour ce nombre de diapositives à la suite (`tableau-diapo`). */
    diapositivesParTableau: number
  }
}

export interface SortieDeLaPage {
  /** Les fautes par numéro de vérification. */
  fautes: Record<number, Faute[]>
  /** Les éléments qui contiennent un caractère hors de la pile (sa police système en découle). */
  cheminsDesGlyphesAbsents: string[]
  /** Les avertissements Reflex d'une présentation : densité et rythme des diapositives (#97). */
  avertissements: Faute[]
}

export async function verifierLaPage({
  familles,
  couverture,
  mots,
  nombres,
  jalon,
  motsParTitre,
  seuils,
}: EntreeDeLaPage): Promise<SortieDeLaPage> {
  const fautes: Record<number, Faute[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    6: [],
    9: [],
    10: [],
    11: [],
    12: [],
    13: [],
  }
  const faute = (numero: number, regle: string, message: string, passage?: Passage) =>
    fautes[numero]?.push(passage ? { regle, message, passage } : { regle, message })

  /** Un chemin lisible jusqu'à l'élément : `body > main > p:nth-of-type(2)`, ou `#id > …`. */
  const chemin = (element: Element | null): string => {
    const parties: string[] = []
    let courant = element
    while (courant && courant !== document.documentElement) {
      const nom = courant.localName
      if (courant.id) {
        parties.unshift(`${nom}#${courant.id}`)
        break
      }
      const parent: Element | null = courant.parentElement
      const freres = parent ? [...parent.children].filter((e) => e.localName === nom) : []
      parties.unshift(
        freres.length > 1 ? `${nom}:nth-of-type(${freres.indexOf(courant) + 1})` : nom,
      )
      courant = parent
    }
    return parties.join(' > ') || 'html'
  }
  /** Le texte autour de `index`, tel que le passage d'une faute le donne. */
  const autour = (texte: string, index: number) => {
    const debut = Math.max(0, index - 25)
    const fin = Math.min(texte.length, index + 25)
    const brut = texte.slice(debut, fin).replace(/\s+/g, ' ').trim()
    return `${debut > 0 ? '…' : ''}${brut}${fin < texte.length ? '…' : ''}`
  }
  /** Le même, cité dans le message. */
  const extrait = (texte: string, index: number) => `« ${autour(texte, index)} »`
  const point = (c: string) =>
    `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`

  // Les nœuds de texte du document, titre compris, hors script, style et gabarits.
  const textes: Text[] = []
  const marcheur = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT)
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
    if (!n.parentElement?.closest('script, style, noscript, template')) textes.push(n as Text)
  }

  // 1. Polices déclarées : une famille hors design system, ou une police qui n'a pas pu charger.
  const autorisees = new Set(familles)
  for (const police of document.fonts) {
    const famille = police.family.replace(/^["']|["']$/g, '')
    const description = `${famille} ${police.weight} ${police.style}`
    if (!autorisees.has(famille))
      faute(
        1,
        'police-hors-design-system',
        `@font-face « ${famille} » déclarée : seules ${familles.join(', ')} sont permises`,
      )
    else if (police.status === 'error')
      faute(
        1,
        'police-non-chargee',
        `la police ${description} n'a pas pu être chargée (source illisible)`,
      )
  }

  // 2. Caractère absent des trois polices de la pile de repli, d'après leur couverture publiée.
  const invisibles = /[\u0000-\u001f\u007f-\u009f­​-‍⁠﻿]/
  const couvert = (code: number) => {
    let bas = 0
    let haut = couverture.length - 1
    while (bas <= haut) {
      const milieu = (bas + haut) >> 1
      const [debut, fin] = couverture[milieu] as [number, number]
      if (code < debut) haut = milieu - 1
      else if (code > fin) bas = milieu + 1
      else return true
    }
    return false
  }
  const cheminsDesGlyphesAbsents = new Set<string>()
  for (const texte of textes) {
    const valeur = texte.data
    let index = 0
    for (const c of valeur) {
      if (!invisibles.test(c) && !couvert(c.codePointAt(0) ?? 0)) {
        const ou = chemin(texte.parentElement)
        cheminsDesGlyphesAbsents.add(ou)
        faute(
          2,
          'glyphe-absent',
          `« ${c} » (${point(c)}) n'existe ni dans Bricolage Grotesque, ni dans Schibsted Grotesk, ni dans JetBrains Mono : ${ou}, ${extrait(valeur, index)}`,
          { chemin: ou, extrait: autour(valeur, index) },
        )
      }
      index += c.length
    }
  }

  // 3. Page de taille fixe (diapositive, couverture) qui déborde. Ce qui est à fond perdu par
  // construction (`data-k-fond-perdu` : le motif, l'image d'un demi-cadre) n'est pas mesuré, ni rien
  // de ce qu'il contient (#125) ; un texte qui déborde ailleurs dans la page bloque toujours.
  const FOND_PERDU = '[data-k-fond-perdu]'
  const borneDe = (e: Element) => getComputedStyle(e).getPropertyValue('--k-borne').trim()
  /** Un Disque, que le bord de la page peut couper, et l'image qu'il cadre ; son texte, jamais. */
  const estUneForme = (e: Element) =>
    borneDe(e) === 'forme' ||
    (/^(img|svg)$/.test(e.localName) &&
      e.parentElement !== null &&
      borneDe(e.parentElement) === 'forme')
  const pages = [...document.querySelectorAll('.k-page')]
  pages.forEach((page, i) => {
    const cadre = page.getBoundingClientRect()
    // Une illustration découpe ses formes : c'est elle qu'on mesure, pas ce qu'elle contient.
    const exempte = (e: Element) =>
      e.closest(FOND_PERDU) !== null || e.parentElement?.closest('.k-illustration') != null
    const sort = (enfant: Element) => {
      if (exempte(enfant) || estUneForme(enfant)) return false
      const r = enfant.getBoundingClientRect()
      if (r.width === 0 && r.height === 0) return false
      return (
        r.right > cadre.right + 1 ||
        r.bottom > cadre.bottom + 1 ||
        r.left < cadre.left - 1 ||
        r.top < cadre.top - 1
      )
    }
    const debords: string[] = []
    // Le marqueur n'abrite que des formes : un texte posé dessous échapperait à la mesure.
    for (const abri of page.querySelectorAll(FOND_PERDU))
      if ((abri.textContent ?? '').trim() !== '')
        debords.push(
          `un élément data-k-fond-perdu porte du texte (« ${(abri.textContent ?? '').trim().slice(0, 40)} ») : le marqueur n'abrite que des formes`,
        )
    if (
      page.querySelector(FOND_PERDU) === null &&
      ![...page.querySelectorAll('*')].some(estUneForme)
    ) {
      if (page.scrollHeight > page.clientHeight + 1)
        debords.push(`${page.scrollHeight - page.clientHeight} px en bas`)
      if (page.scrollWidth > page.clientWidth + 1)
        debords.push(`${page.scrollWidth - page.clientWidth} px à droite`)
    } else {
      // Le défilement de la page compte ce qui est à fond perdu : le débord se mesure sans lui, sur
      // les éléments et sur le texte de la page.
      const boites = [...page.querySelectorAll('*')]
        .filter((e) => !exempte(e) && !estUneForme(e))
        .map((e) => e.getBoundingClientRect())
      const marcheurDeLaPage = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
      for (let n = marcheurDeLaPage.nextNode(); n; n = marcheurDeLaPage.nextNode()) {
        if (n.parentElement && exempte(n.parentElement)) continue
        const plage = document.createRange()
        plage.selectNodeContents(n)
        boites.push(...plage.getClientRects())
      }
      const visibles = boites.filter((r) => r.width > 0 || r.height > 0)
      const bas = Math.round(Math.max(0, ...visibles.map((r) => r.bottom - cadre.bottom)))
      const droite = Math.round(Math.max(0, ...visibles.map((r) => r.right - cadre.right)))
      if (bas > 1) debords.push(`${bas} px en bas`)
      if (droite > 1) debords.push(`${droite} px à droite`)
    }
    // Le bloc à corriger, pas son conteneur : celui-ci ne sort que parce que son contenu en sort.
    let fautif = [...page.querySelectorAll('*')].find(sort)
    for (let dedans = fautif; dedans; ) {
      dedans = [...dedans.children].find(
        (e) => sort(e) && !getComputedStyle(e).display.startsWith('inline'),
      )
      if (dedans) fautif = dedans
    }
    const debutDuBloc = (fautif?.textContent ?? '').replace(/\s+/g, ' ').trim()
    const debut = `${debutDuBloc.slice(0, 50)}${debutDuBloc.length > 50 ? '…' : ''}`
    const citation = debutDuBloc === '' ? '' : `, « ${debut} »`
    if (debords.length > 0 || fautif)
      faute(
        3,
        'page-fixe-debordee',
        `la page fixe n° ${i + 1} (${chemin(page)}) déborde${debords.length > 0 ? ` de ${debords.join(' et ')}` : ''}${fautif ? ` : ${chemin(fautif)} sort de la page${citation}` : ''}`,
        fautif
          ? { chemin: chemin(fautif), ...(debutDuBloc === '' ? {} : { extrait: debut }) }
          : { chemin: chemin(page) },
      )
  })

  // 3, suite. Un texte coupé ou recouvert dans la page, sans en sortir : hors de la boîte de contenu
  // d'un bloc borné (`--k-borne: contenu`, une feuille, un bandeau), ou hors de la boîte d'un bloc qui
  // coupe ce qui dépasse. Une faute par bloc.
  const TOLERANCE = 3
  interface Boite {
    left: number
    right: number
    top: number
    bottom: number
  }
  const estBorne = (e: Element) => borneDe(e) === 'contenu'
  const horsFlux = (e: Element) => /absolute|fixed/.test(getComputedStyle(e).position)
  /** La boîte de contenu d'un bloc, sans ses marges intérieures. */
  const contenuDe = (e: Element): Boite => {
    const b = e.getBoundingClientRect()
    const style = getComputedStyle(e)
    const marge = (cote: string) => Number.parseFloat(style.getPropertyValue(`padding-${cote}`))
    return {
      left: b.left + marge('left'),
      right: b.right - marge('right'),
      top: b.top + marge('top'),
      bottom: b.bottom - marge('bottom'),
    }
  }
  const enHauteur = (r: Boite, boite: Boite) =>
    r.top >= boite.top - TOLERANCE && r.bottom <= boite.bottom + TOLERANCE
  const enLargeur = (r: Boite, boite: Boite) =>
    r.left >= boite.left - TOLERANCE && r.right <= boite.right + TOLERANCE
  for (const [i, page] of pages.entries()) {
    const signales = new Set<Element>()
    const coupe = (texte: Element, bloc: Element) => {
      if (signales.has(bloc)) return
      signales.add(bloc)
      const lu = (texte.textContent ?? '').replace(/\s+/g, ' ').trim()
      const debut = `${lu.slice(0, 50)}${lu.length > 50 ? '…' : ''}`
      faute(
        3,
        'page-fixe-debordee',
        `la page fixe n° ${i + 1} (${chemin(page)}) a un texte coupé : ${chemin(texte)} ne tient pas dans ${chemin(bloc)}, « ${debut} » : raccourcir le texte, ou le porter sur une autre page`,
        { chemin: chemin(texte), extrait: debut },
      )
    }
    const marcheurDuTexte = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
    for (let n = marcheurDuTexte.nextNode(); n; n = marcheurDuTexte.nextNode()) {
      const parent = n.parentElement
      if (!parent || (n.textContent ?? '').trim() === '') continue
      if (parent.closest(`${FOND_PERDU}, svg`)) continue
      // Masqué au lecteur d'écran, un texte se voit encore : seul un texte invisible n'est pas coupé.
      if (!parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
      const plage = document.createRange()
      plage.selectNodeContents(n)
      // La boîte d'une ligne compte l'ascendante et la descendante de la police, plus hautes que
      // l'interligne serré d'un titre : on garde le corps du texte, centré.
      const corps = Number.parseFloat(getComputedStyle(parent).fontSize)
      const lignes = [...plage.getClientRects()]
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => {
          const rogne = Math.max(0, r.height - corps) / 2
          return { left: r.left, right: r.right, top: r.top + rogne, bottom: r.bottom - rogne }
        })
      // Un élément en position absolue se place aussi dans la marge intérieure de son bloc : c'est
      // alors la boîte entière qui le borne.
      let place = false
      for (let bloc: Element = parent; bloc !== page; bloc = bloc.parentElement as Element) {
        const borne = estBorne(bloc)
        if (borne || /hidden|clip/.test(getComputedStyle(bloc).overflow)) {
          const boite = borne && !place ? contenuDe(bloc) : bloc.getBoundingClientRect()
          if (!lignes.every((l) => enHauteur(l, boite) && enLargeur(l, boite))) {
            coupe(parent, bloc)
            break
          }
        }
        place ||= horsFlux(bloc)
      }
    }
    // Un enfant qui sort d'un bloc borné en déforme le dessin, même si son texte y tient encore.
    for (const bloc of [page, ...page.querySelectorAll('*')].filter(estBorne)) {
      const boite = contenuDe(bloc)
      const enfant = [...bloc.children].find((e) => {
        const r = e.getBoundingClientRect()
        const vide = (e.textContent ?? '').trim() === '' || r.height === 0
        return !vide && !horsFlux(e) && !enHauteur(r, boite)
      })
      if (enfant) coupe(enfant, bloc)
    }
  }

  // 4 et 9. Images : cassées, ou sans `alt`. Une image servie par le réseau relève de la 5.
  for (const image of document.images) {
    const source = image.getAttribute('src') ?? ''
    const ou = chemin(image)
    if (!image.hasAttribute('alt'))
      faute(9, 'alt-manquant', `image sans attribut alt : ${ou} (alt="" si elle est décorative)`, {
        chemin: ou,
      })
    // Un logo de client (Références, #94) : son nom en `alt`, et le mois de son accord.
    if (image.closest('.k-references')) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(image.getAttribute('data-accord') ?? ''))
        faute(
          9,
          'logo-client-sans-accord',
          `logo de client sans accord noté : ${ou} (data-accord="AAAA-MM", le mois où le client a accepté de figurer)`,
          { chemin: ou },
        )
      if (image.hasAttribute('alt') && (image.getAttribute('alt') ?? '').trim() === '')
        faute(
          9,
          'alt-manquant',
          `logo de client sans le nom du client : ${ou} (alt="<nom du client>")`,
          {
            chemin: ou,
          },
        )
    }
    const locale = source === '' || /^(data|blob):/i.test(source)
    if (locale && (image.naturalWidth === 0 || source === ''))
      faute(4, 'image-cassee', `image cassée${source === '' ? ' (sans source)' : ''} : ${ou}`, {
        chemin: ou,
      })
  }

  // 9. Schéma sans nom accessible : un SVG ou un `role="img"` qui n'est pas masqué.
  const nomAccessible = (element: Element) => {
    if ((element.getAttribute('aria-label') ?? '').trim() !== '') return true
    const ids = (element.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
    if (ids.some((id) => (document.getElementById(id)?.textContent ?? '').trim() !== ''))
      return true
    const titre = [...element.children].find((e) => e.localName === 'title')
    return (titre?.textContent ?? '').trim() !== ''
  }
  for (const schema of document.querySelectorAll('svg, [role="img"]')) {
    if (schema.parentElement?.closest('svg')) continue
    // Une image `role="img"` est nommée par son `alt` ; sans `alt`, la boucle des images l'a relevée.
    const alt = schema.getAttribute('alt')
    if (schema.localName === 'img' && (alt === null || alt.trim() !== '')) continue
    if (schema.closest('[aria-hidden="true"]')) continue
    if (['presentation', 'none'].includes(schema.getAttribute('role') ?? '')) continue
    if (!nomAccessible(schema))
      faute(
        9,
        'alt-manquant',
        `schéma sans nom accessible : ${chemin(schema)} (role="img" et aria-label, ou aria-hidden="true" s'il est décoratif)`,
        { chemin: chemin(schema) },
      )
  }

  // 10. La langue du document.
  if ((document.documentElement.getAttribute('lang') ?? '').trim() === '')
    faute(10, 'lang-manquante', 'la balise <html> n’a pas d’attribut lang (lang="fr")')

  // 6. Marqueur `[À compléter]`, dans le texte ou dans un attribut.
  const marqueur = /\[\s*[àa]\s+compl[ée]ter[^\]]*\]/giu
  for (const texte of textes) {
    for (const m of texte.data.matchAll(marqueur))
      faute(
        6,
        'a-completer-restant',
        `marqueur ${m[0]} : ${chemin(texte.parentElement)}, ${extrait(texte.data, m.index ?? 0)}`,
        { chemin: chemin(texte.parentElement), extrait: autour(texte.data, m.index ?? 0) },
      )
  }
  for (const element of document.querySelectorAll('*')) {
    if (element.closest('script, style, template')) continue
    for (const attribut of element.attributes) {
      for (const m of attribut.value.matchAll(marqueur))
        faute(
          6,
          'a-completer-restant',
          `marqueur ${m[0]} dans l’attribut ${attribut.name} : ${chemin(element)}`,
          { chemin: chemin(element), extrait: autour(attribut.value, m.index ?? 0) },
        )
    }
  }

  // 11. La Rédaction, sur le texte français hors code (amendement ADR 0015).
  // Le passage d'une Citation, dans sa structure (#111) : une classe seule n'exempte pas un texte.
  const CITATION = 'figure.k-citation > blockquote.k-citation__texte'
  const francais = (texte: Text) => {
    const parent = texte.parentElement
    if (!parent || parent.closest('code, pre, kbd, samp')) return false
    const lang = parent.closest('[lang]')?.getAttribute('lang') ?? ''
    return /^fr\b/i.test(lang)
  }
  const insecables = '\u00a0\u202f'
  const ordinaires = /[ \t\n\r]/
  let precedent = ''
  let guillemetOuvert: { ou: string; texte: string; index: number } | undefined
  for (const texte of textes) {
    const valeur = texte.data
    const verifie = francais(texte)
    const ou = chemin(texte.parentElement)
    // Le texte d'une Citation (#111) : ses signes sont ceux de son auteur, seule sa typographie se juge.
    const cite = texte.parentElement?.closest(CITATION) != null
    if (verifie) {
      if (guillemetOuvert && valeur.length > 0) {
        if (!insecables.includes(valeur[0] ?? ''))
          faute(
            11,
            'typographie-francaise',
            `espace insécable manquante après « : ${guillemetOuvert.ou}, ${extrait(guillemetOuvert.texte, guillemetOuvert.index)}`,
            {
              chemin: guillemetOuvert.ou,
              extrait: autour(guillemetOuvert.texte, guillemetOuvert.index),
            },
          )
        guillemetOuvert = undefined
      }
      for (let i = 0; i < valeur.length; i++) {
        const c = valeur[i] as string
        const avant = i > 0 ? (valeur[i - 1] as string) : precedent
        const apres = valeur[i + 1] ?? ''
        if (';:!?'.includes(c)) {
          const mot =
            (valeur.slice(0, i).match(/\S*$/)?.[0] ?? '') +
            (valeur.slice(i).match(/^\S*/)?.[0] ?? '')
          const url = /:\/\/|^www\./i.test(mot)
          const heure = c === ':' && /\d/.test(avant) && /\d/.test(apres)
          if (url || heure || avant === '' || insecables.includes(avant) || ';:!?'.includes(avant))
            continue
          faute(
            11,
            'typographie-francaise',
            ordinaires.test(avant)
              ? `espace ordinaire avant « ${c} », à remplacer par une espace insécable (U+00A0) : ${ou}, ${extrait(valeur, i)}`
              : `espace insécable manquante avant « ${c} » : ${ou}, ${extrait(valeur, i)}`,
            { chemin: ou, extrait: autour(valeur, i) },
          )
        } else if ('"“”'.includes(c)) {
          faute(
            11,
            'typographie-francaise',
            `guillemet ${c} : les guillemets français sont « », avec des espaces insécables : ${ou}, ${extrait(valeur, i)}`,
            { chemin: ou, extrait: autour(valeur, i) },
          )
        } else if (c === '«') {
          if (apres === '') guillemetOuvert = { ou, texte: valeur, index: i }
          else if (!insecables.includes(apres))
            faute(
              11,
              'typographie-francaise',
              `espace insécable manquante après « : ${ou}, ${extrait(valeur, i)}`,
              { chemin: ou, extrait: autour(valeur, i) },
            )
        } else if (c === '»') {
          if (!insecables.includes(avant))
            faute(
              11,
              'typographie-francaise',
              `espace insécable manquante avant » : ${ou}, ${extrait(valeur, i)}`,
              { chemin: ou, extrait: autour(valeur, i) },
            )
        } else if (c === '·' && !cite) {
          faute(
            11,
            'point-median',
            `point médian : ni écriture inclusive ni séparateur de gabarit : ${ou}, ${extrait(valeur, i)}`,
            { chemin: ou, extrait: autour(valeur, i) },
          )
        }
      }
    } else {
      guillemetOuvert = undefined
    }
    if (valeur.length > 0) precedent = valeur[valeur.length - 1] as string
  }

  // 12. Les mots interdits, sur le texte de chaque bloc : une expression coupée par un élément en
  // ligne (`en <em>toute</em> simplicité`) reste une expression. Un texte exclu (code, autre
  // langue) ou un bloc imbriqué sépare le texte, pour ne pas souder deux morceaux.
  const SEPARATEUR = ' … '
  const blocDe = (texte: Text) => {
    let element = texte.parentElement
    while (element && element !== document.body) {
      if (!getComputedStyle(element).display.startsWith('inline')) return element
      element = element.parentElement
    }
    return element ?? document.documentElement
  }
  const blocs = new Map<Element, { texte: string; francais: boolean; coupe: boolean }>()
  let blocPrecedent: { coupe: boolean } | undefined
  for (const texte of textes) {
    const bloc = blocDe(texte)
    const entree = blocs.get(bloc) ?? { texte: '', francais: false, coupe: false }
    blocs.set(bloc, entree)
    if (blocPrecedent && blocPrecedent !== entree) blocPrecedent.coupe = true
    if (!francais(texte)) entree.coupe = true
    else {
      // Le séparateur n'est posé qu'entre deux morceaux, jamais en fin de bloc.
      if (entree.coupe && entree.texte !== '') entree.texte += SEPARATEUR
      entree.texte += texte.data
      entree.francais = true
      entree.coupe = false
    }
    blocPrecedent = entree
  }
  for (const [bloc, { texte: valeur, francais: verifie }] of blocs) {
    if (!verifie) continue
    // 11, suite. Les nombres, lus par bloc : deux cellules voisines ne forment pas un nombre.
    for (const motif of nombres) {
      for (const m of valeur.matchAll(new RegExp(motif, 'gu'))) {
        if (!ordinaires.test(m[0])) continue
        faute(
          11,
          'typographie-francaise',
          `espace ordinaire dans « ${m[0].replace(/\s+/g, ' ')} », à remplacer par une espace insécable (U+00A0) : ${chemin(bloc)}, ${extrait(valeur, m.index ?? 0)}`,
          { chemin: chemin(bloc), extrait: autour(valeur, m.index ?? 0) },
        )
      }
    }
    for (const m of valeur.matchAll(new RegExp(jalon, 'gu'))) {
      if (!/[\s\u00a0\u202f]/.test(m[0])) continue
      faute(
        11,
        'typographie-francaise',
        `jalon « ${m[0].replace(/[\s\u00a0\u202f]+/g, ' ')} » : il s’écrit sans espace, « ${m[0].replace(/[\s\u00a0\u202f]+/g, '')} » : ${chemin(bloc)}, ${extrait(valeur, m.index ?? 0)}`,
        { chemin: chemin(bloc), extrait: autour(valeur, m.index ?? 0) },
      )
    }
    // Le texte d'une Citation est cité mot pour mot (#111) : sa typographie se corrige, ses mots non.
    const cite = bloc.closest(CITATION) !== null
    const minuscule = valeur.toLowerCase().replace(/[’ʼ]/g, "'")
    for (const expression of cite ? [] : mots) {
      const motif = new RegExp(
        `(?<![\\p{L}\\p{N}])${expression.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`,
        'gu',
      )
      for (const m of minuscule.matchAll(motif))
        faute(
          12,
          'mots-creux',
          `« ${valeur.slice(m.index, (m.index ?? 0) + m[0].length)} » est dans la liste des mots interdits : ${chemin(bloc)}, ${extrait(valeur, m.index ?? 0)}`,
          { chemin: chemin(bloc), extrait: autour(valeur, m.index ?? 0) },
        )
    }
  }

  /** Les mots d'un texte : ce qui, entre deux espaces, porte une lettre ou un chiffre. */
  const compterLesMots = (texte: string) =>
    texte.split(/[\s\u00a0\u202f]+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length

  // 13. Le titre d'une diapositive tient en peu de mots : sa taille ne doit pas pousser au débordement
  // (#89). La phrase d'une Diapositive en une phrase a sa propre règle (vingt mots, relecture).
  if (document.documentElement.getAttribute('data-k-format') === 'presentation') {
    for (const titre of document.querySelectorAll('.k-page :is(h1, h2)')) {
      if (titre.closest('.k-phrase')) continue
      // Le texte tel qu'il s'affiche : un `<br>` sépare deux mots, un élément en ligne non.
      const texte = (titre as HTMLElement).innerText.replace(/\s+/g, ' ').trim()
      const nombre = compterLesMots(texte)
      if (nombre > motsParTitre)
        faute(
          13,
          'titre-diapo-long',
          `titre de diapositive de ${nombre} mots, ${motsParTitre} au plus : couper la diapositive, ou porter le détail dans son contenu : ${chemin(titre)}, « ${texte} »`,
          { chemin: chemin(titre), extrait: texte },
        )
    }
  }

  // Les avertissements d'une présentation (#97), règles Reflex : ils ne bloquent pas le rendu.
  const avertissements: Faute[] = []
  if (document.documentElement.getAttribute('data-k-format') === 'presentation') {
    const diapositives = [...document.querySelectorAll('.k-page')]
    diapositives.forEach((diapositive, i) => {
      // Le texte tel qu'il s'affiche sur la diapositive, sans son pied (logo et numéro).
      const pieds = [...diapositive.querySelectorAll<HTMLElement>('.k-pied')]
      const nombre =
        compterLesMots((diapositive as HTMLElement).innerText) -
        pieds.reduce((n, pied) => n + compterLesMots(pied.innerText), 0)
      if (nombre > seuils.motsParDiapositive)
        avertissements.push({
          regle: 'diapo-dense',
          message: `la diapositive n° ${i + 1} compte ${nombre} mots, ${seuils.motsParDiapositive} au plus conseillés : la couper en deux, ou porter le détail dans un document remis`,
          passage: { chemin: chemin(diapositive) },
        })
    })
    let debut = 0
    diapositives.forEach((_, i) => {
      const modele = (n: number) => diapositives[n]?.getAttribute('data-k-modele') ?? ''
      if (i + 1 < diapositives.length && modele(i + 1) === modele(i) && modele(i) !== '') return
      const longueur = i - debut + 1
      if (modele(i) !== '' && longueur > seuils.memeModeleALaSuite)
        avertissements.push({
          regle: 'diapo-monotone',
          message: `les diapositives n° ${debut + 1} à ${i + 1} suivent toutes le Modèle « ${modele(i)} », ${seuils.memeModeleALaSuite} de suite au plus conseillées : alterner avec un autre Modèle`,
          passage: { chemin: chemin(diapositives[debut] ?? null) },
        })
      debut = i + 1
    })

    // Un Tableau au plus pour trois diapositives à la suite (#125) : un lexique se met en Grille.
    const CONSEIL_DES_TABLEAUX = `un au plus pour ${seuils.diapositivesParTableau} diapositives à la suite conseillé : un lexique se met en Grille ou en liste de définitions, une comparaison en Comparaison`
    const tableaux = diapositives.map((d) => [...d.querySelectorAll('table.k-tableau')])
    let precedente = -1
    tableaux.forEach((siens, j) => {
      if (siens.length === 0) return
      if (siens.length > 1)
        avertissements.push({
          regle: 'tableau-diapo',
          message: `la diapositive n° ${j + 1} porte ${siens.length} Tableaux, ${CONSEIL_DES_TABLEAUX}`,
          passage: { chemin: chemin(siens[1] ?? null) },
        })
      else if (precedente >= 0 && j - precedente < seuils.diapositivesParTableau) {
        const nombre = tableaux.slice(precedente, j + 1).reduce((n, t) => n + t.length, 0)
        avertissements.push({
          regle: 'tableau-diapo',
          message: `les diapositives n° ${precedente + 1} à ${j + 1} portent ${nombre} Tableaux, ${CONSEIL_DES_TABLEAUX}`,
          passage: { chemin: chemin(siens[0] ?? null) },
        })
      }
      precedente = j
    })

    // Un dessin du paquet au plus par diapositive, illustration ou Clavier (#125, #134) : pas de rangée
    // de pictogrammes.
    diapositives.forEach((diapositive, i) => {
      const dessins = diapositive.querySelectorAll('[data-k-illustration], [data-k-clavier]').length
      if (dessins > 1)
        avertissements.push({
          regle: 'rangee-de-pictogrammes',
          message: `la diapositive n° ${i + 1} porte ${dessins} dessins (illustrations et claviers), un au plus : trois idées se disent par une seule illustration et des Étapes numérotées`,
          passage: { chemin: chemin(diapositive) },
        })
    })
  }

  return { fautes, cheminsDesGlyphesAbsents: [...cheminsDesGlyphesAbsents], avertissements }
}
