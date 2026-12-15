import { DefinitionList, Tabs } from '@katalyx/design/react'

export const Profil = ({ url }: { url: string }) => (
  <>
    <DefinitionList
      items={[
        {
          term: 'Profil',
          description: (
            <a href={url} className="text-accent-texte underline">
              Ouvrir le profil LinkedIn
            </a>
          ),
        },
      ]}
    />
    <Tabs
      label="Fiche"
      items={[
        {
          value: 'infos',
          label: 'Infos',
          content: (
            <a href={url} className="text-accent-texte">
              Profil
            </a>
          ),
        },
      ]}
    />
  </>
)
