import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Plus, Trash2 } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { Button } from './index.ts'

describe('Bouton', () => {
  it('est un <button type="button"> secondaire, nommé par son libellé', () => {
    render(<Button>Inviter</Button>)
    const bouton = screen.getByRole('button', { name: 'Inviter' })
    expect(bouton.getAttribute('type')).toBe('button')
    expect(bouton.className).toContain('border-trait-controle')
  })

  it('principal : l’orange porte un texte à l’encre, jamais blanc (ADR 0005)', () => {
    render(<Button variant="primary">Enregistrer</Button>)
    const bouton = screen.getByRole('button', { name: 'Enregistrer' })
    expect(bouton.className).toContain('bg-accent')
    expect(bouton.className).toContain('text-sur-accent')
    expect(bouton.className).not.toMatch(/text-white|text-sur-aplat/)
  })

  it('danger : aucun orange', () => {
    render(<Button variant="danger">Supprimer</Button>)
    expect(screen.getByRole('button').className).not.toMatch(/accent/)
  })

  it('s’active au clavier, par Entrée et par Espace', async () => {
    const clic = vi.fn()
    render(<Button onClick={clic}>Enregistrer</Button>)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('button'))
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(clic).toHaveBeenCalledTimes(2)
  })

  it('en chargement, reste atteignable, se dit occupé, ignore les clics et s’annonce', async () => {
    const clic = vi.fn()
    render(
      <Button variant="primary" loading onClick={clic}>
        Enregistrer
      </Button>,
    )
    const bouton = screen.getByRole('button', { name: 'Enregistrer' })
    expect(bouton.hasAttribute('disabled')).toBe(false)
    expect(bouton.getAttribute('aria-disabled')).toBe('true')
    expect(bouton.getAttribute('aria-busy')).toBe('true')
    await userEvent.click(bouton)
    expect(clic).not.toHaveBeenCalled()
    expect(screen.getByRole('status').textContent).toBe('Chargement en cours')
  })

  it('annonce le chargement par le libellé qu’on lui donne', () => {
    render(
      <Button loading loadingLabel="Enregistrement de la fiche">
        Enregistrer
      </Button>,
    )
    expect(screen.getByRole('status').textContent).toBe('Enregistrement de la fiche')
  })

  it('garde sa zone d’annonce vide au repos, pour qu’elle existe avant le chargement', () => {
    render(<Button>Enregistrer</Button>)
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('désactivé, sort de l’ordre de tabulation', () => {
    render(<Button disabled>Enregistrer</Button>)
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true)
  })

  it('envoie un formulaire seulement quand on le demande', () => {
    render(<Button type="submit">Envoyer</Button>)
    expect(screen.getByRole('button').getAttribute('type')).toBe('submit')
  })

  it('reçoit le lien du framework par render, sans dépendre de Next', () => {
    render(
      <Button variant="primary" render={<a href="/clients" />}>
        Voir les clients
      </Button>,
    )
    const lien = screen.getByRole('link', { name: 'Voir les clients' })
    expect(lien.getAttribute('href')).toBe('/clients')
    expect(lien.hasAttribute('type')).toBe(false)
    expect(lien.className).toContain('bg-accent')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('en icône seule, porte le nom donné par aria-label et une icône décorative', async () => {
    render(<Button icon={<Trash2 />} aria-label="Supprimer le rendez-vous" variant="ghost" />)
    const bouton = screen.getByRole('button', { name: 'Supprimer le rendez-vous' })
    expect(bouton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(await violationsAxe()).toEqual([])
  })

  it('exige un nom pour une icône seule, dès le typage', () => {
    // @ts-expect-error : un Bouton sans libellé exige aria-label.
    const sansNom = <Button icon={<Trash2 />} />
    expect(sansNom).toBeDefined()
  })

  it('ajoute le className de mise en page sans retirer son propre style', () => {
    render(
      <Button variant="primary" size="sm" className="mt-4 w-full">
        Ajouter
      </Button>,
    )
    const classes = screen.getByRole('button').className.split(' ')
    expect(classes).toEqual(expect.arrayContaining(['mt-4', 'w-full', 'bg-accent', 'text-corps']))
  })

  it('n’a aucune violation axe, dans chaque variante, taille et état', async () => {
    render(
      <>
        {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
          <div key={v}>
            <Button variant={v}>Enregistrer</Button>
            <Button variant={v} size="sm" icon={<Plus />}>
              Ajouter
            </Button>
            <Button variant={v} loading>
              Enregistrer
            </Button>
            <Button variant={v} disabled>
              Enregistrer
            </Button>
          </div>
        ))}
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
