'use client'
// La Confirmation (Fiche `produit/composants/confirmation.md`) : une question avant une action
// qu'on ne défait pas, qui remplace `window.confirm`. Un `alertdialog` nommé par sa question,
// décrit par sa conséquence, sans Fermer : Annuler (le focus y va), puis le verbe du titre. Une
// action asynchrone garde la Confirmation ouverte et le Bouton occupé jusqu'à sa fin : Annuler est
// désactivé et Échap ne ferme pas, pour qu'on ne la rouvre pas sur une action qui court encore
// (#67). Si elle échoue, la Confirmation reste ouverte, se ferme de nouveau, et l'appelant dit
// pourquoi.
import { useRef, useState } from 'react'
import { Button } from './Button.tsx'
import { Fenetre } from './Fenetre.tsx'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** La question, qui porte le verbe : « Supprimer ce lead ? ». */
  title: string
  /** La conséquence : ce qui sera perdu, et si c'est irréversible. */
  description: string
  /** Le verbe du titre, à l'infinitif : « Supprimer ». */
  confirmLabel: string
  cancelLabel?: string
  /** L'action ; une promesse garde la Confirmation ouverte jusqu'à sa fin. */
  onConfirm: () => void | Promise<void>
  /** `danger` pour une action destructrice ; `primary` (l'orange de l'action) sinon. */
  variant?: 'primary' | 'danger'
}

export function ConfirmDialog({ open, ...props }: ConfirmDialogProps) {
  if (!open) return null
  return <ConfirmationOuverte {...props} />
}

function ConfirmationOuverte({
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Annuler',
  onConfirm,
  variant = 'primary',
}: Omit<ConfirmDialogProps, 'open'>) {
  const annuler = useRef<HTMLButtonElement>(null)
  const [enCours, setEnCours] = useState(false)
  const confirmer = async () => {
    const resultat = onConfirm()
    if (!(resultat instanceof Promise)) {
      onOpenChange(false)
      return
    }
    setEnCours(true)
    try {
      await resultat
      onOpenChange(false)
    } catch {
      setEnCours(false)
    }
  }
  return (
    <Fenetre
      onOpenChange={onOpenChange}
      dismissible={!enCours}
      role="alertdialog"
      title={title}
      description={description}
      closeLabel={null}
      initialFocus={annuler}
      titre="text-titre-3 leading-sous-titre font-demi-grasse"
      forme="m-auto w-[calc(100%-2*var(--k-espace-4))] max-w-[400px] rounded-k border"
      footer={
        <>
          <Button ref={annuler} disabled={enCours} onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button variant={variant} loading={enCours} onClick={confirmer}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
