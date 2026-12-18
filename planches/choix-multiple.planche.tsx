import { CheckboxGroup } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

const OUTILS = [
  { value: 'excel', label: 'Excel', hint: 'Les tableaux croisés compris.' },
  { value: 'word', label: 'Word' },
  { value: 'powerbi', label: 'Power BI', hint: 'Les rapports publiés.' },
]

const MODULES = [
  { value: 'bases', label: 'Les bases' },
  { value: 'formules', label: 'Formules' },
  { value: 'graphiques', label: 'Graphiques' },
  { value: 'automatiser', label: 'Automatiser' },
]

/** Le focus forcé sur la première case cochée : le Composant ne passe aucun attribut à ses cases. */
const focusSurLaCochee = (groupe: HTMLFieldSetElement | null) => {
  groupe?.querySelector('input:checked')?.setAttribute('data-forcer', 'focus-visible')
}

function Rendu() {
  return (
    <Rangees>
      <Rangee
        titre="États"
        note="chaque case a sa cible de 24 px ; l’erreur de la question est dite une fois, sous la légende"
      >
        <Exemples>
          <Exemple nom="rien de coché" large>
            <CheckboxGroup label="Les outils que vous employez" options={OUTILS} />
          </Exemple>
          <Exemple nom="cochées, focus" large>
            <CheckboxGroup
              label="Les outils que vous employez"
              options={OUTILS}
              defaultValue={['excel', 'powerbi']}
              ref={focusSurLaCochee}
            />
          </Exemple>
          <Exemple nom="aide et erreur de la question" large>
            <CheckboxGroup
              label="Les outils que vous employez"
              hint="Plusieurs réponses possibles."
              error="Aucun outil choisi : cochez ceux que vous employez."
              options={OUTILS}
            />
          </Exemple>
          <Exemple nom="désactivé, une cochée" large>
            <CheckboxGroup
              label="Les outils que vous employez"
              options={OUTILS}
              defaultValue={['word']}
              disabled
            />
          </Exemple>
          <Exemple nom="une option désactivée" large>
            <CheckboxGroup
              label="Les modules qui vous intéressent"
              defaultValue={['bases']}
              options={MODULES.map((m) => ({ ...m, disabled: m.value === 'automatiser' }))}
            />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee
        titre="Horizontal"
        note="les options passent à la ligne, et reviennent en colonne sous 24 rem de conteneur"
      >
        <div className="flex max-w-[640px] flex-col gap-5">
          <CheckboxGroup
            label="Les modules qui vous intéressent"
            orientation="horizontal"
            defaultValue={['formules']}
            options={MODULES}
          />
          <div className="w-[280px]">
            <CheckboxGroup
              label="Les modules, dans une colonne étroite"
              orientation="horizontal"
              defaultValue={['formules']}
              options={MODULES}
            />
          </div>
        </div>
      </Rangee>
    </Rangees>
  )
}

/** À 320 px, sur téléphone : un questionnaire public, les options horizontales revenues en colonne. */
function Telephone() {
  return (
    <div className="flex flex-col gap-5 p-4">
      <CheckboxGroup
        label="Les outils que vous employez"
        hint="Plusieurs réponses possibles."
        defaultValue={['excel']}
        options={OUTILS}
      />
      <CheckboxGroup
        label="Les modules qui vous intéressent"
        orientation="horizontal"
        defaultValue={['graphiques']}
        options={MODULES}
      />
    </div>
  )
}

export default {
  titre: 'Choix multiple',
  fiche: 'produit/composants/choix-multiple.md',
  Rendu,
  scenes: [{ nom: 'etroit', largeur: 320, Rendu: Telephone }],
} satisfies Planche
