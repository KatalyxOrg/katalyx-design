import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { descriptionDe, violationsAxe } from './essai.tsx'
import { CheckboxGroup } from './index.ts'

const OUTILS = [
  { value: 'excel', label: 'Excel', hint: 'Les tableaux croisés compris.' },
  { value: 'word', label: 'Word' },
  { value: 'access', label: 'Access', disabled: true },
  { value: 'powerbi', label: 'Power BI' },
]

const cochees = () =>
  (screen.getAllByRole('checkbox') as HTMLInputElement[])
    .filter((c) => c.checked)
    .map((c) => c.value)

describe('Choix multiple', () => {
  it('est un groupe nommé par sa légende, fait de cases à cocher natives', () => {
    render(<CheckboxGroup label="Les outils que vous employez" options={OUTILS} />)
    const groupe = screen.getByRole('group', { name: 'Les outils que vous employez' })
    expect(groupe.tagName).toBe('FIELDSET')
    expect(groupe.querySelector('legend')?.textContent).toBe('Les outils que vous employez')
    const cases = screen.getAllByRole('checkbox') as HTMLInputElement[]
    expect(cases).toHaveLength(4)
    expect(cases.every((c) => c.type === 'checkbox' && groupe.contains(c))).toBe(true)
    expect(new Set(cases.map((c) => c.name)).size).toBe(1)
    expect(cases[0]?.name).toBeTruthy()
  })

  it('relie l’aide et l’erreur au fieldset, l’aide d’une option à sa case, et marque chaque case invalide', () => {
    render(
      <CheckboxGroup
        label="Les outils que vous employez"
        hint="Plusieurs réponses possibles."
        error="Aucun outil choisi : cochez ceux que vous employez."
        options={OUTILS}
      />,
    )
    const groupe = screen.getByRole('group', { name: 'Les outils que vous employez' })
    expect(descriptionDe(groupe)).toBe(
      'Plusieurs réponses possibles. Aucun outil choisi : cochez ceux que vous employez.',
    )
    const excel = screen.getByRole('checkbox', { name: 'Excel' })
    expect(descriptionDe(excel)).toBe('Les tableaux croisés compris.')
    expect(screen.getByRole('checkbox', { name: 'Word' }).hasAttribute('aria-describedby')).toBe(
      false,
    )
    for (const c of screen.getAllByRole('checkbox'))
      expect(c.getAttribute('aria-invalid')).toBe('true')
    // Le message est dit une fois, sous la légende, jamais sous chaque case.
    expect(screen.getAllByText(/Aucun outil choisi/)).toHaveLength(1)
  })

  it('sans erreur, aucune case n’est invalide', () => {
    render(<CheckboxGroup label="Outils" options={OUTILS} />)
    for (const c of screen.getAllByRole('checkbox'))
      expect(c.hasAttribute('aria-invalid')).toBe(false)
    expect(screen.getByRole('group').hasAttribute('aria-describedby')).toBe(false)
  })

  it('tire ses ids et son nom de useId : deux groupes homonymes restent distincts', () => {
    render(
      <>
        <CheckboxGroup label="Outils" options={OUTILS} />
        <CheckboxGroup label="Outils" options={OUTILS} />
      </>,
    )
    const [a, b] = screen.getAllByRole('checkbox', { name: 'Excel' })
    expect(a?.id).not.toBe(b?.id)
    expect((a as HTMLInputElement).name).not.toBe((b as HTMLInputElement).name)
  })

  it('non contrôlé : part de defaultValue, et rend les valeurs dans l’ordre des options', async () => {
    const changer = vi.fn()
    render(
      <CheckboxGroup
        label="Outils"
        options={OUTILS}
        defaultValue={['powerbi']}
        onValueChange={changer}
      />,
    )
    expect(cochees()).toEqual(['powerbi'])
    await userEvent.click(screen.getByText('Excel'))
    expect(cochees()).toEqual(['excel', 'powerbi'])
    expect(changer).toHaveBeenLastCalledWith(['excel', 'powerbi'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Power BI' }))
    expect(changer).toHaveBeenLastCalledWith(['excel'])
  })

  it('non contrôlé : la réinitialisation du formulaire revient à defaultValue, sans état périmé', async () => {
    const changer = vi.fn()
    let envoye: string[] = []
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault()
          envoye = new FormData(e.currentTarget).getAll('outils') as string[]
        }}
      >
        <CheckboxGroup
          label="Outils"
          name="outils"
          options={OUTILS}
          defaultValue={['excel']}
          onValueChange={changer}
        />
        <button type="reset">Effacer</button>
        <button type="submit">Envoyer</button>
      </form>,
    )
    await userEvent.click(screen.getByRole('checkbox', { name: 'Word' }))
    expect(cochees()).toEqual(['excel', 'word'])
    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }))
    expect(cochees()).toEqual(['excel'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Excel' }))
    expect(cochees()).toEqual([])
    expect(changer).toHaveBeenLastCalledWith([])
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    expect(envoye).toEqual([])
  })

  it('contrôlé : suit value, et ne bouge pas sans mise à jour', async () => {
    const changer = vi.fn()
    function Controle() {
      const [outils, setOutils] = useState<string[]>(['word'])
      return (
        <CheckboxGroup
          label="Outils"
          options={OUTILS}
          value={outils}
          onValueChange={(v) => {
            setOutils(v)
            changer(v)
          }}
        />
      )
    }
    render(<Controle />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Excel' }))
    expect(changer).toHaveBeenLastCalledWith(['excel', 'word'])
    expect(cochees()).toEqual(['excel', 'word'])
    // Le navigateur garde l'état du DOM jusqu'au rendu suivant : sans mise à jour, React le rétablit.
    render(<CheckboxGroup label="Figé" options={OUTILS} value={[]} onValueChange={() => {}} />)
    const fige = screen.getByRole('group', { name: 'Figé' })
    const excel = fige.querySelector('input[value="excel"]') as HTMLInputElement
    await userEvent.click(excel)
    expect(excel.checked).toBe(false)
  })

  it('se coche à l’Espace, et Tab passe d’une case à l’autre en sautant la désactivée', async () => {
    render(<CheckboxGroup label="Outils" options={OUTILS} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('checkbox', { name: 'Excel' }))
    await userEvent.keyboard(' ')
    expect(cochees()).toEqual(['excel'])
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('checkbox', { name: 'Power BI' }))
  })

  it('envoie une valeur par case cochée, sous son name', async () => {
    let envoye: string[] = []
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault()
          envoye = new FormData(e.currentTarget).getAll('outils') as string[]
        }}
      >
        <CheckboxGroup label="Outils" name="outils" options={OUTILS} />
        <button type="submit">Envoyer</button>
      </form>,
    )
    await userEvent.click(screen.getByRole('checkbox', { name: 'Word' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Power BI' }))
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    expect(envoye).toEqual(['word', 'powerbi'])
  })

  it('désactivé : chaque case l’est, et son libellé s’estompe', () => {
    render(<CheckboxGroup label="Outils" options={OUTILS} disabled />)
    expect(screen.getByRole('group').hasAttribute('disabled')).toBe(true)
    for (const c of screen.getAllByRole('checkbox') as HTMLInputElement[])
      expect(c.matches(':disabled')).toBe(true)
    expect(screen.getByText('Word').className).toContain('opacity-50')
  })

  it('horizontal : passe à la ligne, et revient en colonne dans un conteneur étroit', () => {
    render(<CheckboxGroup label="Outils" options={OUTILS} orientation="horizontal" />)
    const liste = screen.getByRole('checkbox', { name: 'Word' }).closest('[data-orientation]')
    expect(liste?.getAttribute('data-orientation')).toBe('horizontal')
    expect(liste?.className).toContain('@sm:flex-row')
    expect(liste?.parentElement?.className).toContain('@container')
  })

  it('n’a aucune violation axe, avec aide, erreur et option désactivée', async () => {
    render(
      <>
        <CheckboxGroup label="Outils" options={OUTILS} defaultValue={['word']} hint="Plusieurs." />
        <CheckboxGroup
          label="Langues"
          orientation="horizontal"
          error="Aucune langue choisie : cochez-en au moins une."
          options={[
            { value: 'fr', label: 'Français' },
            { value: 'en', label: 'Anglais' },
          ]}
        />
        <CheckboxGroup label="Formats" disabled options={OUTILS} />
      </>,
    )
    expect(await violationsAxe()).toEqual([])
  })
})
