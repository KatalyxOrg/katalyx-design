import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { THEME_COOKIE, THEME_SCRIPT, ThemeChoice, themeAttributes, themeFromCookies } from './index.ts'

const html = document.documentElement
const effacer = () => {
  html.removeAttribute('data-theme')
  // biome-ignore lint/suspicious/noDocumentCookie: le test lit et écrit le cookie comme le navigateur.
  document.cookie = `${THEME_COOKIE}=; path=/; max-age=0`
}
afterEach(effacer)

describe('la mécanique du thème, côté serveur', () => {
  it('lit le choix dans l’en-tête Cookie, Système par défaut', () => {
    expect(themeFromCookies(`session=abc; ${THEME_COOKIE}=sombre; autre=1`)).toBe('sombre')
    expect(themeFromCookies(`${THEME_COOKIE}=clair`)).toBe('clair')
    expect(themeFromCookies('session=abc')).toBe('systeme')
    expect(themeFromCookies(undefined)).toBe('systeme')
    expect(themeFromCookies(`${THEME_COOKIE}=violet`)).toBe('systeme')
  })

  it('donne l’attribut à poser sur <html>, aucun pour Système', () => {
    expect(themeAttributes('sombre')).toEqual({ 'data-theme': 'sombre' })
    expect(themeAttributes('clair')).toEqual({ 'data-theme': 'clair' })
    expect(themeAttributes('systeme')).toEqual({})
  })
})

describe('la mécanique du thème, sans serveur', () => {
  it('le script de tête pose l’attribut lu dans le cookie, avant le premier rendu', () => {
    // biome-ignore lint/suspicious/noDocumentCookie: le test écrit le cookie comme le navigateur.
    document.cookie = `${THEME_COOKIE}=sombre; path=/`
    new Function(THEME_SCRIPT)()
    expect(html.getAttribute('data-theme')).toBe('sombre')
    effacer()
    new Function(THEME_SCRIPT)()
    expect(html.hasAttribute('data-theme')).toBe(false)
  })
})

describe('la feuille de Produit', () => {
  const css = readFileSync(join(import.meta.dirname, '../../produit.css'), 'utf8')

  it('replie sur prefers-color-scheme quand le choix est Système', () => {
    expect(css).toMatch(
      /@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme="clair"\]\)/,
    )
    expect(css).toContain(':root[data-theme="sombre"]')
  })

  it('imprime en clair, quel que soit le choix', () => {
    expect(css).toMatch(/@media print\s*\{/)
  })
})

describe('Choix du thème', () => {
  it('offre Système, Clair et Sombre, en segments à libellés texte', () => {
    render(<ThemeChoice />)
    expect(screen.getByRole('radiogroup', { name: 'Thème' })).toBeTruthy()
    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual([
      'Système',
      'Clair',
      'Sombre',
    ])
    expect(screen.getByRole('radio', { name: 'Système' }).getAttribute('aria-checked')).toBe('true')
  })

  it('part du choix lu par le serveur', () => {
    render(<ThemeChoice defaultValue="sombre" />)
    expect(screen.getByRole('radio', { name: 'Sombre' }).getAttribute('aria-checked')).toBe('true')
  })

  it('choisir Sombre pose l’attribut et le cookie ; revenir à Système les retire', async () => {
    render(<ThemeChoice />)
    await userEvent.click(screen.getByRole('radio', { name: 'Sombre' }))
    expect(html.getAttribute('data-theme')).toBe('sombre')
    expect(themeFromCookies(document.cookie)).toBe('sombre')
    await userEvent.keyboard('{ArrowLeft}')
    expect(html.getAttribute('data-theme')).toBe('clair')
    await userEvent.keyboard('{ArrowLeft}')
    expect(html.hasAttribute('data-theme')).toBe(false)
    expect(themeFromCookies(document.cookie)).toBe('systeme')
  })

  it('n’a aucune violation axe', async () => {
    render(<ThemeChoice />)
    expect(await violationsAxe()).toEqual([])
  })
})
