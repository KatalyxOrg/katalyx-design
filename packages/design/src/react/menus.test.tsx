import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { Archive, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { descriptionDe, violationsAxe } from './essai.tsx'
import { Button, Menu, type MenuItem, Tooltip } from './index.ts'

const declencheur = () => screen.getByRole('button', { name: 'Actions' })
const lignes = () => [...document.querySelectorAll('[role^="menuitem"]')].map((l) => l.textContent)

function MenuDActions({ choisir = () => {} }: { choisir?: (id: string) => void }) {
  const [archives, setArchives] = useState(false)
  const items: MenuItem[] = [
    { label: 'Renommer', icon: <Pencil />, onSelect: () => choisir('renommer') },
    { label: 'Archiver', icon: <Archive />, onSelect: () => choisir('archiver'), disabled: true },
    {
      type: 'checkbox',
      label: 'Montrer les archivés',
      checked: archives,
      onCheckedChange: setArchives,
    },
    { type: 'separator' },
    { label: 'Supprimer', icon: <Trash2 />, danger: true, onSelect: () => choisir('supprimer') },
  ]
  return <Menu trigger={<Button>Actions</Button>} items={items} />
}

describe('Menu', () => {
  it('fermé, son déclencheur annonce un menu replié', () => {
    render(<MenuDActions />)
    expect(declencheur().getAttribute('aria-haspopup')).toBe('menu')
    expect(declencheur().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('s’ouvre au clavier sur sa première ligne, et se parcourt aux flèches, Début et Fin', async () => {
    render(<MenuDActions />)
    declencheur().focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
    expect(declencheur().getAttribute('aria-expanded')).toBe('true')
    expect(lignes()).toEqual(['Renommer', 'Archiver', 'Montrer les archivés', 'Supprimer'])
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Renommer'))
    await userEvent.keyboard('{ArrowDown}')
    // La ligne désactivée reste atteignable, pour être lue.
    expect(document.activeElement?.textContent).toBe('Archiver')
    await userEvent.keyboard('{End}')
    expect(document.activeElement?.textContent).toBe('Supprimer')
    await userEvent.keyboard('{Home}')
    expect(document.activeElement?.textContent).toBe('Renommer')
  })

  it('Entrée choisit la ligne, ferme le Menu et rend le focus au déclencheur', async () => {
    const choisir = vi.fn()
    render(<MenuDActions choisir={choisir} />)
    declencheur().focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Renommer'))
    await userEvent.keyboard('{Enter}')
    expect(choisir).toHaveBeenCalledWith('renommer')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(document.activeElement).toBe(declencheur())
  })

  it('Échap ferme sans rien choisir et rend le focus', async () => {
    const choisir = vi.fn()
    render(<MenuDActions choisir={choisir} />)
    declencheur().focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(choisir).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(declencheur())
  })

  it('une ligne à cocher dit son état et laisse le Menu ouvert', async () => {
    render(<MenuDActions />)
    await userEvent.click(declencheur())
    const ligne = await screen.findByRole('menuitemcheckbox', { name: 'Montrer les archivés' })
    expect(ligne.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(ligne)
    expect(screen.getByRole('menuitemcheckbox').getAttribute('aria-checked')).toBe('true')
    expect(screen.getByRole('menu')).toBeTruthy()
  })

  it('une ligne désactivée ne se choisit pas', async () => {
    const choisir = vi.fn()
    render(<MenuDActions choisir={choisir} />)
    await userEvent.click(declencheur())
    const ligne = await screen.findByRole('menuitem', { name: 'Archiver' })
    expect(ligne.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(ligne)
    expect(choisir).not.toHaveBeenCalled()
  })

  it('une ligne destructrice marque son icône de l’erreur, jamais de l’orange', async () => {
    render(<MenuDActions />)
    await userEvent.click(declencheur())
    const ligne = await screen.findByRole('menuitem', { name: 'Supprimer' })
    expect(ligne.querySelector('svg')?.getAttribute('class')).toContain('text-erreur')
    expect(screen.getByRole('menu').innerHTML).not.toMatch(/accent/)
  })

  it('porte un filtre à choix unique, groupé sous son libellé', async () => {
    function Filtre() {
      const [source, setSource] = useState('toutes')
      return (
        <Menu
          trigger={<Button>Source</Button>}
          items={[
            {
              type: 'radio-group',
              label: 'Source',
              value: source,
              onValueChange: setSource,
              options: [
                { value: 'toutes', label: 'Toutes' },
                { value: 'salon', label: 'Salon' },
              ],
            },
          ]}
        />
      )
    }
    render(<Filtre />)
    await userEvent.click(screen.getByRole('button', { name: 'Source' }))
    const salon = await screen.findByRole('menuitemradio', { name: 'Salon' })
    expect(screen.getByRole('menuitemradio', { name: 'Toutes' }).getAttribute('aria-checked')).toBe(
      'true',
    )
    await userEvent.click(salon)
    await userEvent.click(screen.getByRole('button', { name: 'Source' }))
    expect(
      (await screen.findByRole('menuitemradio', { name: 'Salon' })).getAttribute('aria-checked'),
    ).toBe('true')
  })

  it('n’a aucune violation axe, ouvert', async () => {
    render(<MenuDActions />)
    await userEvent.click(declencheur())
    await screen.findByRole('menu')
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Menu : le détail d’une ligne (#56)', () => {
  it('montre un texte secondaire à droite du libellé, lu avec lui', async () => {
    const enrichir = vi.fn()
    render(
      <Menu
        trigger={<Button>Actions</Button>}
        items={[
          { label: 'Enrichir les téléphones', detail: '12', onSelect: enrichir },
          { label: 'Qualifier', detail: 'après enrichissement IA', onSelect: () => {} },
        ]}
      />,
    )
    await userEvent.click(declencheur())
    const ligne = await screen.findByRole('menuitem', { name: 'Enrichir les téléphones 12' })
    const detail = screen.getByText('12')
    expect(detail.className).toContain('text-texte-secondaire')
    expect(detail.className).toContain('ml-auto')
    expect(detail.className).toContain('tabular-nums')
    expect(screen.getByText('après enrichissement IA').className).not.toContain('tabular-nums')
    await userEvent.click(ligne)
    expect(enrichir).toHaveBeenCalled()
  })
})

describe('Infobulle', () => {
  it('sur ce qui n’est pas un contrôle : le rend focalisable et s’y relie en description (#56)', async () => {
    render(
      <Tooltip content="Leads appelés au moins une fois cette semaine">
        <span>1 284</span>
      </Tooltip>,
    )
    const chiffre = screen.getByText('1 284')
    expect(chiffre.getAttribute('tabindex')).toBe('0')
    expect(chiffre.className).toContain('focus-visible:outline-focus')
    expect(descriptionDe(chiffre)).toBe('Leads appelés au moins une fois cette semaine')
    await userEvent.tab()
    expect(document.activeElement).toBe(chiffre)
    // La description cachée, puis l'Infobulle ouverte.
    await waitFor(() =>
      expect(screen.getAllByText('Leads appelés au moins une fois cette semaine')).toHaveLength(2),
    )
  })

  it('sur un contrôle : ne touche ni à son ordre de Tab ni à sa description', () => {
    render(
      <Tooltip content="Appeler le lead">
        <Button aria-label="Appeler" icon={<Pencil />} />
      </Tooltip>,
    )
    const bouton = screen.getByRole('button', { name: 'Appeler' })
    expect(bouton.hasAttribute('tabindex')).toBe(false)
    expect(bouton.hasAttribute('aria-describedby')).toBe(false)
  })

  it('s’ouvre au focus du clavier comme au survol, et Échap la ferme', async () => {
    render(
      <Tooltip content="Appeler le lead">
        <Button aria-label="Appeler" icon={<Pencil />} />
      </Tooltip>,
    )
    await userEvent.tab()
    expect(await screen.findByText('Appeler le lead')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByText('Appeler le lead')).toBeNull())
    await userEvent.hover(screen.getByRole('button', { name: 'Appeler' }))
    expect(await screen.findByText('Appeler le lead')).toBeTruthy()
  })

  it('ne remplace pas le nom accessible de son déclencheur', async () => {
    render(
      <Tooltip content="Appeler le lead">
        <Button aria-label="Appeler" icon={<Pencil />} />
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'Appeler' })).toBeTruthy()
    expect(await violationsAxe()).toEqual([])
  })
})
