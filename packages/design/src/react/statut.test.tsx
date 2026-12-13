import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { Status, type StatusTone, Tag } from './index.ts'

const TONS: StatusTone[] = ['neutral', 'strong', 'info', 'success', 'warning', 'error']

describe('Statut', () => {
  it('est un carré décoratif suivi d’un libellé coloré, sans fond', () => {
    const { container } = render(<Status tone="success">Signé</Status>)
    const statut = container.firstElementChild as HTMLElement
    expect(statut.textContent).toBe('Signé')
    const carre = statut.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(carre.className).toContain('bg-succes')
    expect(carre.className).not.toMatch(/rounded/)
    expect(statut.className).toContain('text-succes')
    expect(statut.className).not.toMatch(/\bbg-/)
  })

  it('n’est jamais orange, dans aucun ton (Floor, ADR 0005 et 0013)', () => {
    const { container } = render(
      <>
        {TONS.map((t) => (
          <Status key={t} tone={t}>
            {t}
          </Status>
        ))}
      </>,
    )
    expect(container.innerHTML).not.toMatch(/accent|orange|selection|focus/)
  })

  it('refuse l’orange dès le typage', () => {
    // @ts-expect-error : l’orange n’est pas un ton de Statut.
    const orange = <Status tone="accent">Nouveau</Status>
    expect(orange).toBeDefined()
  })

  it('un statut « à faire » prend le neutre fort, à l’encre', () => {
    const { container } = render(<Status tone="strong">À rappeler</Status>)
    expect((container.firstElementChild as HTMLElement).className).toContain('text-texte')
  })

  it('n’a aucune violation axe', async () => {
    render(
      <p>
        {TONS.map((t) => (
          <Status key={t} tone={t}>
            {t}
          </Status>
        ))}
      </p>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Étiquette', () => {
  it('est une marque neutre, sans couleur d’état ni orange', () => {
    render(<Tag>Formation</Tag>)
    const etiquette = screen.getByText('Formation')
    expect(etiquette.className).toContain('bg-surface-relevee')
    expect(etiquette.className).not.toMatch(/accent|erreur|succes|attention|info/)
    expect(etiquette.className).toContain('rounded-k')
  })

  it('n’a aucune violation axe', async () => {
    render(
      <p>
        <Tag>Formation</Tag> <Tag>Conseil</Tag>
      </p>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
