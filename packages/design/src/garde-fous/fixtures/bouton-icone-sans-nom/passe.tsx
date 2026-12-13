import { X } from 'lucide-react'

export const Fermer = ({ fermer }: { fermer: () => void }) => (
  <>
    <button type="button" aria-label="Fermer la fiche" onClick={() => fermer()}>
      <X aria-hidden="true" />
    </button>
    <button type="button" onClick={() => fermer()}>
      <X aria-hidden="true" /> Fermer
    </button>
  </>
)
