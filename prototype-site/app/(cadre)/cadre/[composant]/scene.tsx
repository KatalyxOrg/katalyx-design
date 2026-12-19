'use client'
import { Button, type ButtonSize, type ButtonVariant } from '@katalyx/design/react'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'

function Hauteur() {
  useEffect(() => {
    const envoyer = () =>
      window.parent.postMessage({ cadre: location.search, hauteur: document.body.scrollHeight }, '*')
    envoyer()
    const o = new ResizeObserver(envoyer)
    o.observe(document.body)
    return () => o.disconnect()
  }, [])
  return null
}

const Rangee = ({ children, nom }: { children: React.ReactNode; nom?: string }) => (
  <div className="flex flex-wrap items-center gap-3">
    {nom && <span className="text-texte-secondaire" style={{ minWidth: "6rem" }}>{nom}</span>}
    {children}
  </div>
)

export function Scene({ composant, q }: { composant: string; q: Record<string, string> }) {
  if (composant !== 'bouton') return <p>Aucun exemple pour {composant}.</p>
  const scene = q.scene ?? 'apercu'
  return (
    <>
      <Hauteur />
      {scene === 'apercu' && (
        <Rangee>
          <Button variant="primary">Enregistrer</Button>
          <Button>Annuler</Button>
          <Button variant="ghost">Répondre</Button>
          <Button variant="danger">Supprimer</Button>
        </Rangee>
      )}
      {scene === 'tailles' && (
        <div className="flex flex-col gap-4">
          <Rangee nom="sm">
            <Button size="sm">Filtrer</Button>
            <Button size="sm" variant="primary" icon={<Plus />}>
              Ajouter
            </Button>
            <Button size="sm" variant="ghost" icon={<Trash2 />} aria-label="Supprimer le lead" />
          </Rangee>
          <Rangee nom="md">
            <Button>Filtrer</Button>
            <Button variant="primary" icon={<Plus />}>
              Ajouter
            </Button>
            <Button icon={<Trash2 />} aria-label="Supprimer le lead" />
          </Rangee>
        </div>
      )}
      {scene === 'etats' && (
        <div className="flex flex-col gap-4">
          {(['primary', 'secondary', 'danger'] as ButtonVariant[]).map((v) => (
            <Rangee key={v} nom={v}>
              <Button variant={v}>Enregistrer</Button>
              <Button variant={v} disabled>
                Enregistrer
              </Button>
              <Button variant={v} loading loadingLabel="Enregistrement de la fiche">
                Enregistrer
              </Button>
            </Rangee>
          ))}
        </div>
      )}
      {scene === 'bac' && (
        <Rangee>
          <Button
            variant={(q.variant as ButtonVariant) || 'secondary'}
            size={(q.size as ButtonSize) || 'md'}
            loading={q.loading === '1'}
            disabled={q.disabled === '1'}
            icon={q.icon === '1' ? <Plus /> : undefined}
          >
            {q.libelle || 'Enregistrer'}
          </Button>
        </Rangee>
      )}
    </>
  )
}
