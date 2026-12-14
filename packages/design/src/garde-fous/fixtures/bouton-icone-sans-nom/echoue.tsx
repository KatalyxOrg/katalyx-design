import { X } from 'lucide-react'

export const Fermer = ({ fermer }: { fermer: () => void }) => (
  <button type="button" onClick={() => fermer()}>
    <X aria-hidden="true" />
  </button>
)
