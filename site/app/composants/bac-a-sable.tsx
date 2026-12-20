'use client'
// Le bac à sable d'un Composant Produit (spec #117, récits 35 et 36), en tête de sa page : le vrai
// Composant dans le cadre Produit, des contrôles tirés du Contrat d'API de la Fiche, et le code qui
// correspond. Le code n'écrit que les props qui s'écartent de leur défaut.
import { useId, useRef, useState } from 'react'
import { ENFANTS, type Valeurs } from '../../bacs/bac.ts'
import type { Controle } from '../../lib/fiche.ts'
import { Bascule, Cadre, CodeCopiable, requeteDu, THEMES, type Theme } from './exemple.tsx'

/** Une prop d'élément, telle que la page la connaît : sans l'élément, rendu dans le cadre seul. */
export interface ElementDuBac {
  prop: string
  libelle: string
  code: string
  module: string
  noms: string[]
}

export interface ProprietesDuBac {
  adresse: string
  /** Le nom de la Fiche, qui nomme le bac dans le cadre. */
  composant: string
  /** Le Composant exporté par le paquet. */
  nom: string
  controles: Controle[]
  elements: ElementDuBac[]
  enfants?: string
  fixes: Valeurs
  depart: Valeurs
}

const defautDe = (c: Controle) => (c.sorte === 'case' ? c.defaut : (c.defaut ?? ''))

/** Une valeur dans le code : `"texte"`, `{42}`, ou rien pour un booléen vrai. */
const enCode = (prop: string, v: string | number | boolean) =>
  v === true
    ? prop
    : typeof v === 'string'
      ? `${prop}="${v.replace(/"/g, '&quot;')}"`
      : `${prop}={${String(v)}}`

function valeursDeDepart({ controles, elements, enfants, depart }: ProprietesDuBac): Valeurs {
  return {
    ...Object.fromEntries(
      controles.map((c) => [
        c.prop,
        c.sorte === 'choix' ? (c.defaut ?? c.valeurs[0] ?? '') : defautDe(c),
      ]),
    ),
    ...Object.fromEntries(elements.map((e) => [e.prop, false])),
    ...(enfants !== undefined ? { [ENFANTS]: enfants } : {}),
    ...depart,
  }
}

/** Le code du Composant réglé : les props qui s'écartent de leur défaut, dans l'ordre du Contrat. */
export function codeDuBac(bac: ProprietesDuBac, valeurs: Valeurs): string {
  const props: string[] = []
  for (const c of bac.controles) {
    const v = valeurs[c.prop]
    if (c.prop === ENFANTS) continue
    if (c.sorte === 'case') {
      if (v !== c.defaut) props.push(v ? c.prop : `${c.prop}={false}`)
    } else if (typeof v === 'string' && v !== '' && v !== c.defaut) props.push(enCode(c.prop, v))
  }
  for (const [prop, v] of Object.entries(bac.fixes)) props.push(enCode(prop, v))
  const elements = bac.elements.filter((e) => valeurs[e.prop] === true)
  for (const e of elements) props.push(`${e.prop}={${e.code}}`)
  const modules = new Map<string, string[]>([['@katalyx/design/react', [bac.nom]]])
  for (const e of elements) modules.set(e.module, [...(modules.get(e.module) ?? []), ...e.noms])
  const imports = [...modules]
    .map(([module, noms]) => `import { ${[...new Set(noms)].sort().join(', ')} } from '${module}'`)
    .join('\n')
  const enfants = valeurs[ENFANTS]
  const ouverture = `<${bac.nom}${props.map((p) => ` ${p}`).join('')}`
  const jsx =
    typeof enfants === 'string' && enfants !== ''
      ? `${ouverture}>${enfants}</${bac.nom}>`
      : `${ouverture} />`
  return `${imports}\n\n${jsx}`
}

export function BacASable(bac: ProprietesDuBac) {
  const [theme, setTheme] = useState<Theme>('clair')
  const [valeurs, setValeurs] = useState(() => valeursDeDepart(bac))
  const envoyer = useRef<((message: unknown) => void) | undefined>(undefined)
  const id = useId()
  const changer = (prop: string, valeur: string | boolean) => {
    const suivantes = { ...valeurs, [prop]: valeur }
    setValeurs(suivantes)
    envoyer.current?.({ bac: suivantes })
  }
  return (
    <section aria-labelledby={`${id}-titre`} className="mt-7 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-texte pt-3">
        <h2 id={`${id}-titre`} className="m-0 text-corps font-grasse">
          Bac à sable
        </h2>
        <Bascule reglage={THEMES} valeur={theme} changer={(t) => setTheme(t as Theme)} />
      </div>
      <Cadre
        adresse={bac.adresse}
        requete={requeteDu(bac.composant, 'bac-a-sable', { theme })}
        titre={`Bac à sable : ${bac.nom}`}
        surPret={(envoi) => {
          envoyer.current = envoi
          envoi({ bac: valeurs })
        }}
      />
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        {bac.controles.map((c) =>
          c.prop === ENFANTS ? null : c.sorte === 'choix' ? (
            <fieldset key={c.prop} className="m-0 border-0 p-0">
              <legend className="mb-2 p-0 font-code text-legende">{c.prop}</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {c.valeurs.map((v) => (
                  <label key={v} className="flex min-h-cible items-center gap-2 text-legende">
                    <input
                      type="radio"
                      name={`${id}-${c.prop}`}
                      value={v}
                      checked={valeurs[c.prop] === v}
                      onChange={() => changer(c.prop, v)}
                      className="accent-aplat"
                    />
                    <span className="font-code">{v}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : c.sorte === 'case' ? (
            <label key={c.prop} className="flex min-h-cible items-center gap-2 text-legende">
              <input
                type="checkbox"
                checked={valeurs[c.prop] === true}
                onChange={(e) => changer(c.prop, e.target.checked)}
                className="accent-aplat"
              />
              <span className="font-code">{c.prop}</span>
            </label>
          ) : (
            <label key={c.prop} className="flex flex-col gap-1 text-legende">
              <span className="font-code">{c.prop}</span>
              <input
                type="text"
                value={String(valeurs[c.prop] ?? '')}
                onChange={(e) => changer(c.prop, e.target.value)}
                className="min-h-cible border border-texte bg-fond px-2 text-corps"
              />
            </label>
          ),
        )}
        {bac.elements.map((e) => (
          <label key={e.prop} className="flex min-h-cible items-center gap-2 text-legende">
            <input
              type="checkbox"
              checked={valeurs[e.prop] === true}
              onChange={(ev) => changer(e.prop, ev.target.checked)}
              className="accent-aplat"
            />
            <span>
              {e.libelle} (<span className="font-code">{e.prop}</span>)
            </span>
          </label>
        ))}
        {ENFANTS in valeurs && (
          <label className="flex flex-col gap-1 text-legende">
            <span>Libellé</span>
            <input
              type="text"
              value={String(valeurs[ENFANTS] ?? '')}
              onChange={(e) => changer(ENFANTS, e.target.value)}
              className="min-h-cible border border-texte bg-fond px-2 text-corps"
            />
          </label>
        )}
      </div>
      <CodeCopiable code={codeDuBac(bac, valeurs)} libelle={`Code : bac à sable de ${bac.nom}`} />
    </section>
  )
}
