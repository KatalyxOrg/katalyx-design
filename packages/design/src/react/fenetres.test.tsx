import { act, render, screen, waitFor, within } from '@testing-library/react'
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

  it('xl : la taille des fiches larges, 960 px (#54)', () => {
    render(<Dialog open size="xl" onOpenChange={() => {}} title="Détail du rendez-vous" />)
    expect(screen.getByRole('dialog').className).toContain('max-w-[960px]')
  })

  it('dismissible={false} : sans Fermer, Échap et le voile sans effet, jusqu’à l’action (#55)', async () => {
    const changer = vi.fn()
    render(
      <Dialog
        open
        dismissible={false}
        onOpenChange={changer}
        title="Qualifier l’appel"
        footer={<Button onClick={() => changer(false)}>Rappeler plus tard</Button>}
      >
        <TextField label="Note" />
      </Dialog>,
    )
    const fenetre = screen.getByRole('dialog')
    expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull()
    await userEvent.keyboard('{Escape}')
    const annulation = new Event('cancel', { cancelable: true })
    act(() => {
      fenetre.dispatchEvent(annulation)
    })
    expect(annulation.defaultPrevented).toBe(true)
    await userEvent.click(fenetre)
    expect(changer).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Rappeler plus tard' }))
    expect(changer).toHaveBeenCalledWith(false)
  })

  it('son corps défilant est positionné : un libellé masqué y reste (#63)', () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Nouveau lead">
        <TextField label="Nom" />
      </Dialog>,
    )
    const corps = screen.getByLabelText('Nom').closest('.overflow-y-auto')
    expect(corps?.className).toContain('relative')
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

  it('modal : md par défaut (620 px), lg pour une fiche à deux colonnes (#54)', () => {
    const { rerender } = render(<Panel modal open onOpenChange={() => {}} title="Fiche du lead" />)
    expect(screen.getByRole('dialog').className).toContain('w-[min(620px,92vw)]')
    rerender(<Panel modal open size="lg" onOpenChange={() => {}} title="Fiche du lead" />)
    expect(screen.getByRole('dialog').className).toContain('w-[min(1024px,92vw)]')
  })

  it('non modal : la largeur vient de la grille, sauf si size la donne', () => {
    const { rerender } = render(<Panel open onOpenChange={() => {}} title="Fiche du lead" />)
    expect(screen.getByRole('complementary').className).not.toMatch(/\bw-\[/)
    rerender(<Panel open size="lg" onOpenChange={() => {}} title="Fiche du lead" />)
    expect(screen.getByRole('complementary').className).toContain('w-[min(1024px,100%)]')
  })

  it('non modal framed : le trait sur les quatre côtés et le rayon, pour une grille (#62)', () => {
    const { rerender } = render(<Panel open onOpenChange={() => {}} title="Fiche du lead" />)
    const seul = screen.getByRole('complementary').className
    expect(seul).toContain('border-l')
    expect(seul).not.toContain('rounded-k')
    rerender(<Panel open framed onOpenChange={() => {}} title="Fiche du lead" />)
    const cadre = screen.getByRole('complementary').className
    expect(cadre).toMatch(/(^| )border( |$)/)
    expect(cadre).toContain('rounded-k')
    expect(cadre).not.toContain('border-l')
  })

  it('son corps défilant est positionné, modal ou non (#63)', () => {
    render(
      <>
        <Panel open onOpenChange={() => {}} title="Fiche du lead">
          <p>Société</p>
        </Panel>
        <Panel modal open onOpenChange={() => {}} title="Prendre rendez-vous">
          <p>Date</p>
        </Panel>
      </>,
    )
    for (const texte of ['Société', 'Date'])
      expect(screen.getByText(texte).closest('.overflow-y-auto')?.className).toContain('relative')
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

  it('pendant l’action, ni Annuler ni Échap ne la ferment ; après un échec, si (#67)', async () => {
    let echouer = (_: Error) => {}
    const action = vi.fn(() => new Promise<void>((_, r) => (echouer = r)))
    const changer = vi.fn()
    render(confirmation({ onConfirm: action }, changer))
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    const annuler = screen.getByRole('button', { name: 'Annuler' })
    expect(annuler.hasAttribute('disabled')).toBe(true)
    await userEvent.keyboard('{Escape}')
    await userEvent.click(annuler)
    expect(changer).not.toHaveBeenCalled()
    await act(async () => echouer(new Error('réseau')))
    expect(annuler.hasAttribute('disabled')).toBe(false)
    await userEvent.click(annuler)
    expect(changer).toHaveBeenCalledWith(false)
    changer.mockClear()
    await userEvent.keyboard('{Escape}')
    expect(changer).toHaveBeenCalledWith(false)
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

describe('Panneau modal : une tâche en cours (#69)', () => {
  const barre = (
    <section aria-label="Appel en cours">
      <Button>Raccrocher</Button>
    </section>
  )

  it('garde la tâche utilisable dans le Panneau, sans lui donner le focus', async () => {
    const fermer = vi.fn()
    const { rerender } = render(
      <Panel modal open onOpenChange={fermer} title="Cabinet comptable" ongoingTask={barre}>
        <p>La fiche.</p>
      </Panel>,
    )
    const panneau = screen.getByRole('dialog')
    expect(within(panneau).getByRole('region', { name: 'Appel en cours' })).toBeTruthy()
    expect(document.activeElement).toBe(panneau)
    expect(await violationsAxe()).toEqual([])
    // L'appel se termine : la barre part, le Panneau reste ouvert.
    rerender(
      <Panel modal open onOpenChange={fermer} title="Cabinet comptable">
        <p>La fiche.</p>
      </Panel>,
    )
    expect(screen.queryByRole('region', { name: 'Appel en cours' })).toBeNull()
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(fermer).not.toHaveBeenCalled()
  })

  it('non modal, ne rend pas la tâche : la barre de l’écran reste utilisable', () => {
    render(
      <Panel open onOpenChange={() => {}} title="Cabinet comptable" ongoingTask={barre}>
        <p>La fiche.</p>
      </Panel>,
    )
    expect(screen.queryByRole('region', { name: 'Appel en cours' })).toBeNull()
  })
})

describe('Panneau modal : le focus quand la tâche en cours disparaît (#71)', () => {
  /** La fiche d'un lead pendant un appel ; raccrocher retire la barre, et peut ouvrir la suite. */
  function Appel({ suite = false }: { suite?: boolean }) {
    const [enCours, setEnCours] = useState(true)
    const [qualification, setQualification] = useState(false)
    return (
      <>
        <Panel
          modal
          open
          onOpenChange={() => {}}
          title="Cabinet comptable"
          ongoingTask={
            enCours ? (
              <section aria-label="Appel en cours">
                <Button
                  onClick={() => {
                    setEnCours(false)
                    if (suite) setQualification(true)
                  }}
                >
                  Raccrocher
                </Button>
              </section>
            ) : undefined
          }
        >
          <p>La fiche.</p>
        </Panel>
        <Dialog open={qualification} onOpenChange={setQualification} title="Qualifier l’appel" />
      </>
    )
  }
  const fiche = () => screen.getByRole('dialog', { name: 'Cabinet comptable' })

  it('le Panneau reprend le focus que la barre avait', async () => {
    render(<Appel />)
    await userEvent.click(screen.getByRole('button', { name: 'Raccrocher' }))
    await waitFor(() => expect(document.activeElement).toBe(fiche()))
  })

  it('la Fenêtre ouverte à la fin de l’appel rend le focus au Panneau resté dessous', async () => {
    render(<Appel suite />)
    await userEvent.click(screen.getByRole('button', { name: 'Raccrocher' }))
    const qualification = screen.getByRole('dialog', { name: 'Qualifier l’appel' })
    expect(qualification.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.activeElement).toBe(fiche()))
  })
})

describe('modales empilées fermées ensemble (#73)', () => {
  function Pile({
    ordre,
    modal,
    ensemble = true,
  }: {
    ordre: 'fiche-d-abord' | 'fenetre-d-abord'
    modal: boolean
    /** Sinon, la fiche se ferme d'abord, et la Fenêtre ensuite. */
    ensemble?: boolean
  }) {
    const [fiche, setFiche] = useState(false)
    const [suite, setSuite] = useState(false)
    const panneau = (
      <Panel modal={modal} key="fiche" open={fiche} onOpenChange={setFiche} title="La fiche">
        <Button onClick={() => setSuite(true)}>Déplacer</Button>
      </Panel>
    )
    const fenetre = (
      <Dialog key="suite" open={suite} onOpenChange={setSuite} title="Déplacer le lead">
        <Button
          onClick={() => {
            if (ensemble || !fiche) setSuite(false)
            setFiche(false)
          }}
        >
          Valider
        </Button>
      </Dialog>
    )
    return (
      <>
        <Button onClick={() => setFiche(true)}>Ouvrir la fiche</Button>
        {ordre === 'fiche-d-abord' ? [panneau, fenetre] : [fenetre, panneau]}
      </>
    )
  }

  it.each([
    { ordre: 'fiche-d-abord', modal: true },
    { ordre: 'fenetre-d-abord', modal: true },
    { ordre: 'fiche-d-abord', modal: false },
    { ordre: 'fenetre-d-abord', modal: false },
    { ordre: 'fiche-d-abord', modal: false, ensemble: false },
    { ordre: 'fenetre-d-abord', modal: false, ensemble: false },
  ] as const)(
    'le focus revient au déclencheur resté dans la page ($ordre, modal : $modal, $ensemble)',
    async (cas) => {
      render(<Pile {...cas} />)
      await userEvent.click(screen.getByRole('button', { name: 'Ouvrir la fiche' }))
      await userEvent.click(screen.getByRole('button', { name: 'Déplacer' }))
      await userEvent.click(screen.getByRole('button', { name: 'Valider' }))
      const reste = screen.queryByRole('button', { name: 'Valider' })
      if (reste) await userEvent.click(reste)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ouvrir la fiche' }))
    },
  )
})
