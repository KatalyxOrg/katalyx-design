import { Scene } from './scene'

export default async function Cadre({
  params,
  searchParams,
}: {
  params: Promise<{ composant: string }>
  searchParams: Promise<Record<string, string>>
}) {
  const { composant } = await params
  const q = await searchParams
  const theme = q.theme === 'sombre' ? 'sombre' : 'clair'
  return (
    <div data-theme={theme} className="bg-fond text-texte p-5 font-texte" style={{ minHeight: '100vh' }}>
      <Scene composant={composant} q={q} />
    </div>
  )
}
