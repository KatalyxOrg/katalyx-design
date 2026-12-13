// La mécanique du Choix du thème (ADR 0011, Fiche `produit/composants/choix-du-theme.md`), sans
// Next : le choix est mémorisé sur l'appareil dans un cookie, que le serveur lit pour poser
// `data-theme` sur `<html>` dès le premier rendu (aucun flash). Système n'a pas d'attribut : la
// feuille `produit.css` suit alors `prefers-color-scheme`, et l'impression repasse en clair. Ce
// module n'a pas de directive `"use client"` : le serveur l'appelle.

export type Theme = 'systeme' | 'clair' | 'sombre'

export const THEMES: readonly Theme[] = ['systeme', 'clair', 'sombre']

/** Le nom du cookie qui mémorise le choix sur l'appareil. */
export const THEME_COOKIE = 'k-theme'

/** Un an : le choix vaut pour l'appareil, pas pour la session. */
const DUREE = 60 * 60 * 24 * 365

const estTheme = (valeur: string | undefined): valeur is Theme =>
  THEMES.includes(valeur as Theme)

/**
 * Le choix lu dans un en-tête `Cookie` (ou `document.cookie`) ; Système sans cookie ou si la valeur
 * est inconnue.
 */
export function themeFromCookies(cookies: string | null | undefined): Theme {
  for (const paire of (cookies ?? '').split(';')) {
    const [nom, ...reste] = paire.trim().split('=')
    if (nom !== THEME_COOKIE) continue
    const valeur = decodeURIComponent(reste.join('='))
    return estTheme(valeur) ? valeur : 'systeme'
  }
  return 'systeme'
}

/** Les attributs à poser sur `<html>` : `data-theme` pour Clair et Sombre, aucun pour Système. */
export function themeAttributes(theme: Theme): { 'data-theme'?: 'clair' | 'sombre' } {
  return theme === 'systeme' ? {} : { 'data-theme': theme }
}

/**
 * Le script à poser en tête de `<head>` quand aucun serveur ne lit le cookie (une page statique, un
 * SPA) : il pose l'attribut avant le premier rendu. Avec un serveur, `themeAttributes` suffit.
 */
export const THEME_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(clair|sombre)(?:;|$)/);var h=document.documentElement;if(m)h.setAttribute('data-theme',m[1]);else h.removeAttribute('data-theme')}catch(e){}})()`

/** Applique un choix sur l'appareil : le cookie, puis l'attribut de `<html>`. */
export function applyTheme(theme: Theme): void {
  // biome-ignore lint/suspicious/noDocumentCookie: le cookie est lu par le serveur, au premier rendu.
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${DUREE}; samesite=lax`
  const html = document.documentElement
  if (theme === 'systeme') html.removeAttribute('data-theme')
  else html.setAttribute('data-theme', theme)
}
