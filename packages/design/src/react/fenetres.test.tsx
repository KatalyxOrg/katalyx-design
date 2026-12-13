import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { type ReactNode, useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { violationsAxe } from './essai.tsx'
import { Button, ConfirmDialog, Dialog, Panel, TextField } from './index.ts'

/** Un déclencheur et ce qu'il ouvre, dont l'état vit dans l'appelant, comme dans un Support. */
function Ouvrable({
  children,
}: {
  children: (ouvert: boolean, changer: (o: boolean) => void) => ReactNode
}) {
  const [ouvert, changer] = useState(false)
  return (
    <>
      <Button onClick={() => changer(true)}>Ouvrir</Button>
      {children(ouvert, changer)}
    </>
  )
}

const declencheur = () => screen.getByRole('button', { name: 'Ouvrir' })

describe('Fenêtre', () => {
  it('fermée, ne rend rien ; ouverte, est un dialog nommé par son titre, décrit par sa description', () => {
    const { rerender } = render(
      <Dialog open={false} onOpenChange={() => {}} title="Nouveau lead" />,
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    rerender(
      <Dialog
        open
        onOpenChange={() => {}}
        title="Nouveau lead"
        description="Il rejoint la liste de la campagne en cours."
      >
        <TextField label="Nom" />
      </Dialog>,
    )
    const fenetre = screen.getByRole('dialog', { name: 'Nouveau lead' }) as HTMLDialogElement
    expect(fenetre.open).toBe(true)
    const decrit = fenetre.getAttribute('aria-describedby') ?? ''
    expect(document.getElementById(decrit)?.textContent).toBe(
      'Il rejoint la liste de la campagne en cours.',
    )
  })

  it('sans description, ne porte pas aria-describedby', () => {
    render(<Dialog open onOpenChange={() => {}} title="Nouveau lead" />)
    expect(screen.getByRole('dialog').hasAttribute('aria-describedby')).toBe(false)
  })

  it('au clavier : le focus entre dans la Fenêtre, Échap la ferme et rend le focus au déclencheur', async () => {
    render(
      <Ouvrable>
        {(ouvert, changer) => (
          <Dialog open={ouvert} onOpenChange={changer} title="Nouveau lead">
            <TextField label="Nom" />
          </Dialog>
        )}
      </Ouvrable>,
    )
    declencheur().focus()
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByLabelText('Nom'))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(declencheur())
  })

  it('porte un bouton Fermer, qui rend aussi le focus', async () => {
    render(
      <Ouvrable>
        {(ouvert, changer) => <Dialog open={ouvert} onOpenChange={changer} title="Nouveau lead" />}
      </Ouvrable>,
    )
    await userEvent.click(declencheur())
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(declencheur())
  })

  it('l’Échap natif (cancel) passe par l’appelant : React sait que la Fenêtre se ferme', () => {
    const changer = vi.fn()
    render(<Dialog open onOpenChange={changer} title="Nouveau lead" />)
    const annulation = new Event('cancel', { cancelable: true })
    act(() => {
      screen.getByRole('dialog').dispatchEvent(annulation)
    })
    expect(annulation.defaultPrevented).toBe(true)
    expect(changer).toHaveBeenCalledWith(false)
  })

  it('va au champ qu’on lui désigne à l’ouverture', () => {
    function Essai() {
      const champ = useRef<HTMLInputElement>(null)
      return (
        <Dialog open onOpenChange={() => {}} title="Renommer" initialFocus={champ}>
          <TextField label="Ancien nom" />
          <TextField label="Nouveau nom" ref={champ} />
        </Dialog>
      )
    }
    render(<Essai />)
    expect(document.activeElement).toBe(screen.getByLabelText('Nouveau nom'))
  })

  it('rend son pied', () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Nouveau lead" footer={<Button>Créer</Button>} />,
    )
    expect(screen.getByRole('button', { name: 'Créer' })).toBeTruthy()
  })

  it('n’a aucune violation axe', async () => {
    render(
      <Dialog
        open
        onOpenChange={() => {}}
        title="Nouveau lead"
        description="Il rejoint la liste."
        footer={<Button variant="primary">Créer</Button>}
      >
        <TextField label="Nom" />
      </Dialog>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Panneau', () => {
  it('modal : un dialog nommé par son titre ; Échap le ferme et rend le focus', async () => {
    render(
      <Ouvrable>
        {(ouvert, changer) => (
          <Panel modal open={ouvert} onOpenChange={changer} title="Prendre rendez-vous">
            <TextField label="Date" type="date" />
          </Panel>
        )}
      </Ouvrable>,
    )
    await userEvent.click(declencheur())
    expect(screen.getByRole('dialog', { name: 'Prendre rendez-vous' })).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText('Date'))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(declencheur())
  })

  it('non modal : un <aside> étiqueté, sans voile ; le focus y entre, Échap le ferme et le rend', async () => {
    render(
      <Ouvrable>
        {(ouvert, changer) => (
          <Panel open={ouvert} onOpenChange={changer} title="Fiche du lead">
            <p>Société : Cabinet comptable</p>
          </Panel>
        )}
      </Ouvrable>,
    )
    await userEvent.click(declencheur())
    const panneau = screen.getByRole('complementary', { name: 'Fiche du lead' })
    expect(panneau.tagName).toBe('ASIDE')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(panneau.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(document.activeElement).toBe(declencheur())
  })

  it('non modal : laisse le reste de l’écran au clavier', async () => {
    render(
      <>
        <Panel open onOpenChange={() => {}} title="Fiche du lead">
          <p>Société : Cabinet comptable</p>
        </Panel>
        <Button>Lead suivant</Button>
      </>,
    )
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Lead suivant' }))
  })

  it('n’a aucune violation axe, modal ou non', async () => {
    render(
      <>
        <Panel open onOpenChange={() => {}} title="Fiche du lead">
          <p>Société : Cabinet comptable</p>
        </Panel>
        <Panel modal open onOpenChange={() => {}} title="Prendre rendez-vous">
          <TextField label="Date" type="date" />
        </Panel>
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})

describe('Confirmation', () => {
  const confirmation = (
    plus: Partial<Parameters<typeof ConfirmDialog>[0]> = {},
    changer: (o: boolean) => void = () => {},
  ) => (
    <ConfirmDialog
      open
      onOpenChange={changer}
      title="Supprimer ce lead ?"
      description="Ses appels et ses notes seront supprimés. C’est irréversible."
      confirmLabel="Supprimer"
      onConfirm={() => {}}
      variant="danger"
      {...plus}
    />
  )

  it('est un alertdialog nommé par sa question, décrit par sa conséquence, sans Fermer', () => {
    render(confirmation())
    const fenetre = screen.getByRole('alertdialog', { name: 'Supprimer ce lead ?' })
    expect(
      document.getElementById(fenetre.getAttribute('aria-describedby') ?? '')?.textContent,
    ).toBe('Ses appels et ses notes seront supprimés. C’est irréversible.')
    expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull()
  })

  it('met le focus sur Annuler, puis offre le verbe du titre', () => {
    render(confirmation())
    const boutons = screen.getAllByRole('button').map((b) => b.textContent)
    expect(boutons).toEqual(['Annuler', 'Supprimer'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Annuler' }))
  })

  it('confirme, attend l’action, puis se ferme', async () => {
    let finir = () => {}
    const action = vi.fn(() => new Promise<void>((r) => (finir = r)))
    const changer = vi.fn()
    render(confirmation({ onConfirm: action }, changer))
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(action).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Supprimer' }).getAttribute('aria-busy')).toBe('true')
    expect(changer).not.toHaveBeenCalled()
    await act(async () => finir())
    expect(changer).toHaveBeenCalledWith(false)
  })

  it('reste ouverte si l’action échoue, pour que l’appelant dise pourquoi', async () => {
    const changer = vi.fn()
    render(confirmation({ onConfirm: () => Promise.reject(new Error('réseau')) }, changer))
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(changer).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Supprimer' }).hasAttribute('aria-busy')).toBe(false)
  })

  it('Échap annule et rend le focus au déclencheur', async () => {
    render(
      <Ouvrable>
        {(ouvert, changer) => (
          <ConfirmDialog
            open={ouvert}
            onOpenChange={changer}
            title="Archiver la campagne ?"
            description="Elle quitte la liste des campagnes en cours."
            confirmLabel="Archiver"
            onConfirm={() => {}}
          />
        )}
      </Ouvrable>,
    )
    await userEvent.click(declencheur())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(document.activeElement).toBe(declencheur())
  })

  it('n’a aucune violation axe', async () => {
    render(confirmation())
    expect(await violationsAxe()).toEqual([])
  })
})
