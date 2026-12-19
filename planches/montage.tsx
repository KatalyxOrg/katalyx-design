// Le montage de la Planche que l'URL demande (`/?planche=bouton&theme=sombre[&scene=ouverte]`),
// appelé par l'entrée que `construire.ts` écrit avec la liste des Planches du dépôt.
import { createRoot } from 'react-dom/client'
import type { Planche } from './planche.ts'

export function monter(planches: Record<string, Planche>) {
  const parametres = new URLSearchParams(location.search)
  const id = parametres.get('planche') ?? ''
  const scene = parametres.get('scene')
  document.documentElement.dataset.theme = parametres.get('theme') === 'sombre' ? 'sombre' : 'clair'
  const planche = planches[id]
  const Rendu = scene ? planche?.flottants?.find((s) => s.nom === scene)?.Rendu : planche?.Rendu
  const racine = document.getElementById('planche')
  if (!racine) return
  racine.dataset.planches = Object.keys(planches).join(' ')
  if (!Rendu) return
  racine.dataset.planche = id
  createRoot(racine).render(<Rendu />)
}
