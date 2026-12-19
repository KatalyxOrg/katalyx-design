'use client'
// PROTOTYPE, variante C : les outils de l'établi (bac à sable, vérificateur de contraste, filtre).
import { type ReactNode, useState } from 'react'
import { CadreProduit, CodeCopiable } from '@/components/client'

const Choix = ({
  legende,
  valeurs,
  valeur,
  changer,
}: {
  legende: string
  valeurs: string[]
  valeur: string
  changer: (v: string) => void
}) => (
  <fieldset className="m-0 p-0 border-0">
    <legend className="text-legende font-grasse mb-1">{legende}</legend>
    <div className="flex flex-wrap">
      {valeurs.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={valeur === v}
          onClick={() => changer(v)}
          className={`px-3 min-h-cible text-legende border border-trait -ml-px focus-visible:outline-focus ${valeur === v ? 'bg-aplat text-sur-aplat' : 'bg-fond text-texte'}`}
        >
          {v}
        </button>
      ))}
    </div>
  </fieldset>
)

export function BacBouton() {
  const [variant, setVariant] = useState('primary')
  const [size, setSize] = useState('md')
  const [icone, setIcone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [libelle, setLibelle] = useState('Enregistrer')
  const props = [
    variant !== 'secondary' && `variant="${variant}"`,
    size !== 'md' && `size="${size}"`,
    icone && 'icon={<Plus />}',
    loading && 'loading',
    disabled && 'disabled',
  ].filter(Boolean)
  const code = `import { Button } from '@katalyx/design/react'\n\n<Button${props.length ? ` ${props.join(' ')}` : ''}>${libelle}</Button>`
  return (
    <div className="flex flex-col gap-4">
      <CadreProduit
        composant="bouton"
        scene="bac"
        titre="Bac à sable"
        params={{
          variant,
          size,
          icon: icone ? '1' : '0',
          loading: loading ? '1' : '0',
          disabled: disabled ? '1' : '0',
          libelle,
        }}
      />
      <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Choix legende="variant" valeurs={['primary', 'secondary', 'ghost', 'danger']} valeur={variant} changer={setVariant} />
        <Choix legende="size" valeurs={['sm', 'md']} valeur={size} changer={setSize} />
        <label className="flex flex-col gap-1 text-legende font-grasse">
          Libellé
          <input
            value={libelle}
            onChange={(e) => setLibelle(e.target.value)}
            className="border border-texte bg-fond text-texte px-2 font-normale text-corps focus-visible:outline-focus"
            style={{ minHeight: 32 }}
          />
        </label>
        <div className="flex flex-col gap-1 text-legende">
          {(
            [
              ['icône', icone, setIcone],
              ['chargement', loading, setLoading],
              ['désactivé', disabled, setDisabled],
            ] as const
          ).map(([nom, v, set]) => (
            <label key={nom} className="flex items-center gap-2 min-h-cible">
              <input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />
              {nom}
            </label>
          ))}
        </div>
      </div>
      <CodeCopiable code={code} sombre />
    </div>
  )
}

function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export function VerifContraste({
  valeurs,
  declarees,
}: {
  valeurs: Record<string, string>
  declarees: { texte: string; fond: string; emploi: string }[]
}) {
  const noms = Object.keys(valeurs)
  const [texte, setTexte] = useState('couleur.neutre.950')
  const [fond, setFond] = useState('couleur.neutre.0')
  const r = ratio(valeurs[texte], valeurs[fond])
  const decl = declarees.find((d) => d.texte === texte && d.fond === fond)
  const Sel = ({ id, v, set, nom }: { id: string; v: string; set: (s: string) => void; nom: ReactNode }) => (
    <label htmlFor={id} className="flex flex-col gap-1 text-legende font-grasse">
      {nom}
      <select
        id={id}
        value={v}
        onChange={(e) => set(e.target.value)}
        className="border border-texte bg-fond text-texte px-2 font-code font-normale focus-visible:outline-focus"
        style={{ minHeight: 32 }}
      >
        {noms.map((n) => (
          <option key={n} value={n}>
            {n.replace('couleur.', '')}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <div className="flex flex-col gap-4">
      <div className="p-6 border border-trait" style={{ background: valeurs[fond], color: valeurs[texte] }}>
        <p className="m-0 font-titre font-grasse text-titre-2">Un titre de mémo</p>
        <p className="m-0 mt-2">Le texte courant d’une page, posé sur ce fond.</p>
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Sel id="texte" v={texte} set={setTexte} nom="Texte" />
        <Sel id="fond" v={fond} set={setFond} nom="Fond" />
      </div>
      <div className="border-t-2 border-texte pt-3 flex items-baseline gap-4">
        <span className="font-titre font-extra-grasse text-chiffre leading-serre">{r.toFixed(2).replace('.', ',')}:1</span>
        <span className="font-grasse">{r >= 4.5 ? 'Texte permis (4,5:1)' : r >= 3 ? 'Non textuel seulement (3:1)' : 'Sous tous les seuils'}</span>
      </div>
      <p className="m-0 text-legende text-texte-secondaire">
        {decl
          ? `Paire déclarée par la Fiche : ${decl.emploi}.`
          : 'Paire non déclarée : même au-dessus du seuil, elle ne se pose pas sans rôle qui la déclare.'}
      </p>
    </div>
  )
}

export function FiltreNiveaux({ enfants }: { enfants: Record<'Floor' | 'Reflex' | 'Finish' | 'tous', ReactNode> }) {
  const [n, setN] = useState<'tous' | 'Floor' | 'Reflex' | 'Finish'>('tous')
  return (
    <div>
      <Choix
        legende="Afficher"
        valeurs={['tous', 'Floor', 'Reflex', 'Finish']}
        valeur={n}
        changer={(v) => setN(v as typeof n)}
      />
      <div className="mt-3">{enfants[n]}</div>
    </div>
  )
}
