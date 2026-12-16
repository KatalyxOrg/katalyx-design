// Le parcours au lecteur d'écran (`pnpm parcours`) : chaque Composant interactif en état de marche,
// ses gestes, l'annonce attendue et un verdict. Les verdicts restent dans ce navigateur ; « Copier
// le bilan » en fait un texte à coller dans l'issue #33.
import { Button, Notice, SegmentedControl, TextArea, Toaster, toast } from '@katalyx/design/react'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { COMPOSANTS, type Composant } from './etapes.tsx'

type Verdict = 'ok' | 'maladroit' | 'bloquant'
interface Note {
  verdict?: Verdict
  note?: string
}
const VERDICTS: { value: Verdict; label: string }[] = [
  { value: 'ok', label: 'Conforme' },
  { value: 'maladroit', label: 'Maladroit' },
  { value: 'bloquant', label: 'Bloquant' },
]
const CLE = 'katalyx-parcours'

function lireLesNotes(): Record<string, Note> {
  try {
    return JSON.parse(localStorage.getItem(CLE) ?? '{}') as Record<string, Note>
  } catch {
    return {}
  }
}

function bilan(notes: Record<string, Note>): string {
  const lignes = COMPOSANTS.map((c) => {
    const { verdict, note } = notes[c.id] ?? {}
    const libelle = VERDICTS.find((v) => v.value === verdict)?.label ?? 'Pas encore passé'
    return `| ${c.nom} | ${libelle} | ${(note ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/')} |`
  })
  return ['| Composant | Verdict | Note |', '|---|---|---|', ...lignes].join('\n')
}

function Fiche({
  composant: { id, nom, Exemple, etapes },
  note,
  noter,
}: {
  composant: Composant
  note: Note
  noter: (note: Note) => void
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-nom`}
      className="flex flex-col gap-4 border-0 border-t border-solid border-trait py-6"
    >
      <h2
        id={`${id}-nom`}
        className="m-0 font-titre text-titre-2 leading-titre font-grasse tracking-titre"
      >
        {nom}
      </h2>
      <div className="rounded-k border border-solid border-trait bg-surface p-5">
        <Exemple />
      </div>
      <ol className="m-0 flex list-decimal flex-col gap-2 pl-5">
        {etapes.map((e) => (
          <li key={e.geste}>
            <strong className="font-demi-grasse">{e.geste}</strong>{' '}
            <span className="text-texte-secondaire">{e.attendu}</span>
          </li>
        ))}
      </ol>
      <SegmentedControl
        label={`Verdict : ${nom}`}
        options={VERDICTS}
        value={note.verdict ?? ''}
        onValueChange={(v) => noter({ ...note, verdict: v as Verdict })}
      />
      <TextArea
        label={`Ce que vous avez entendu : ${nom}`}
        rows={2}
        value={note.note ?? ''}
        onChange={(e) => noter({ ...note, note: e.target.value })}
      />
    </section>
  )
}

function Parcours() {
  const [notes, setNotes] = useState(lireLesNotes)
  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify(notes))
    } catch {
      // Sans stockage, les verdicts tiennent jusqu'au rechargement.
    }
  }, [notes])
  const passes = COMPOSANTS.filter((c) => notes[c.id]?.verdict).length
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(bilan(notes))
      toast.success('Bilan copié')
    } catch {
      toast.error('Le bilan n’a pas pu être copié')
    }
  }
  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-4 px-5 py-6">
      <h1 className="m-0 font-titre text-titre-1 leading-titre font-grasse tracking-titre">
        Parcours au lecteur d’écran
      </h1>
      <Notice tone="info" title="Orca : Super+Alt+S l’allume et l’éteint.">
        Les mots exacts varient d’un lecteur à l’autre : le nom, le rôle, l’état et l’ordre
        comptent. Est bloquant ce qui empêche de s’en servir : un contrôle inutilisable au clavier,
        un nom, un état ou une erreur non annoncés, un focus perdu.
      </Notice>
      <div className="flex items-center gap-4">
        <p className="m-0">
          {passes} sur {COMPOSANTS.length} passés
        </p>
        <Button onClick={copier}>Copier le bilan</Button>
      </div>
      {COMPOSANTS.map((c) => (
        <Fiche
          key={c.id}
          composant={c}
          note={notes[c.id] ?? {}}
          noter={(note) => setNotes((n) => ({ ...n, [c.id]: note }))}
        />
      ))}
      <Toaster />
    </main>
  )
}

const racine = document.getElementById('parcours')
if (racine) createRoot(racine).render(<Parcours />)
