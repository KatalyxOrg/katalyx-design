import { RadioGroup } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** Une question à une seule réponse, chaque option avec son aide. */
export function Question() {
  return (
    <div className="w-[320px]">
      <RadioGroup
        label="Votre niveau en Python"
        hint="Une seule réponse."
        defaultValue="pratique"
        options={[
          { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
          { value: 'pratique', label: 'Pratique', hint: 'Je m’en sers de temps en temps.' },
          { value: 'maitrise', label: 'Maîtrise', hint: 'Je m’en sers chaque semaine.' },
        ]}
      />
    </div>
  )
}

/** L’erreur du groupe, et une option désactivée. */
export function Erreur() {
  return (
    <div className="w-[320px]">
      <RadioGroup
        label="Format de la session"
        error="Aucun format choisi : choisissez celui qui vous convient."
        options={[
          { value: 'presentiel', label: 'Présentiel' },
          { value: 'distanciel', label: 'Distanciel' },
          { value: 'mixte', label: 'Mixte', disabled: true },
        ]}
      />
    </div>
  )
}

/** Horizontal : les options passent à la ligne, et reviennent en colonne dans un conteneur étroit. */
export function Horizontal() {
  return (
    <RadioGroup
      label="Format de la session"
      orientation="horizontal"
      defaultValue="distanciel"
      options={[
        { value: 'presentiel', label: 'Présentiel' },
        { value: 'distanciel', label: 'Distanciel' },
        { value: 'mixte', label: 'Mixte' },
        { value: 'sans-preference', label: 'Sans préférence' },
      ]}
    />
  )
}

const NIVEAUX = [
  { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
  { value: 'pratique', label: 'Pratique', hint: 'Je m’en sers de temps en temps.' },
  { value: 'maitrise', label: 'Maîtrise', hint: 'Je m’en sers chaque semaine.' },
]

const FORMATS = [
  { value: 'presentiel', label: 'Présentiel' },
  { value: 'distanciel', label: 'Distanciel' },
  { value: 'mixte', label: 'Mixte' },
  { value: 'sans-preference', label: 'Sans préférence' },
]

/** Le focus forcé sur le radio coché : le Composant ne passe aucun attribut à ses radios. */
const focusSurLeCoche = (groupe: HTMLFieldSetElement | null) => {
  groupe?.querySelector('input:checked')?.setAttribute('data-forcer', 'focus-visible')
}

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="États"
        note="toute la ligne de l’option est la cible, d’au moins 24 px ; le rond visible fait 16 px"
      >
        <Exemples>
          <Exemple nom="rien de coché" large>
            <RadioGroup label="Votre niveau en Python" options={NIVEAUX} />
          </Exemple>
          <Exemple nom="coché, focus" large>
            <RadioGroup
              label="Votre niveau en Python"
              options={NIVEAUX}
              defaultValue="pratique"
              ref={focusSurLeCoche}
            />
          </Exemple>
          <Exemple nom="aide et erreur du groupe" large>
            <RadioGroup
              label="Votre niveau en Python"
              hint="Une seule réponse."
              error="Aucun niveau choisi : choisissez celui qui vous décrit le mieux."
              options={NIVEAUX}
            />
          </Exemple>
          <Exemple nom="désactivé, coché" large>
            <RadioGroup
              label="Votre niveau en Python"
              options={NIVEAUX}
              defaultValue="maitrise"
              disabled
            />
          </Exemple>
          <Exemple nom="une option désactivée" large>
            <RadioGroup
              label="Format de la session"
              defaultValue="presentiel"
              options={FORMATS.map((f) => ({ ...f, disabled: f.value === 'mixte' }))}
            />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Les scènes du site">
        <Plateau>
          <Question />
          <Erreur />
          <Horizontal />
        </Plateau>
      </Rangee>
      <Rangee
        titre="Horizontal"
        note="les options passent à la ligne, et reviennent en colonne sous 24 rem de conteneur"
      >
        <div className="flex max-w-[640px] flex-col gap-5">
          <RadioGroup
            label="Format de la session"
            orientation="horizontal"
            defaultValue="distanciel"
            options={FORMATS}
          />
          <div className="w-[280px]">
            <RadioGroup
              label="Format de la session, dans une colonne étroite"
              orientation="horizontal"
              defaultValue="distanciel"
              options={FORMATS}
            />
          </div>
        </div>
      </Rangee>
    </Rangees>
  )
}

/** À 320 px, sur téléphone : un formulaire public, les options horizontales revenues en colonne. */
function Telephone() {
  return (
    <div className="flex flex-col gap-5 p-4">
      <RadioGroup
        label="Votre niveau en Python"
        hint="Une seule réponse."
        defaultValue="decouverte"
        options={NIVEAUX}
      />
      <RadioGroup
        label="Format de la session"
        orientation="horizontal"
        defaultValue="mixte"
        options={FORMATS}
      />
    </div>
  )
}

export default {
  titre: 'Choix unique',
  fiche: 'produit/composants/choix-unique.md',
  Rendu,
  flottants: [{ nom: 'etroit', largeur: 320, Rendu: Telephone }],
} satisfies Planche
