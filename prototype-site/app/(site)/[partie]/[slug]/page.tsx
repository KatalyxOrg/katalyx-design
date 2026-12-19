import { notFound } from 'next/navigation'
import { Switcher } from '@/components/client'
import { FicheA } from '@/components/variantes/a'
import { FicheB } from '@/components/variantes/b'
import { FicheC } from '@/components/variantes/c'
import { inventaire, lireFiche, type Partie } from '@/lib/fiche'

export default async function PageFiche({
  params,
  searchParams,
}: {
  params: Promise<{ partie: string; slug: string }>
  searchParams: Promise<{ variant?: string }>
}) {
  const { partie, slug } = await params
  const v = (await searchParams).variant ?? 'A'
  if (!['socle', 'editorial', 'produit'].includes(partie)) notFound()
  const fiche = lireFiche(partie as Partie, slug)
  if (!fiche) notFound()
  const entrees = inventaire()
  return (
    <>
      {v === 'A' && <FicheA fiche={fiche} entrees={entrees} />}
      {v === 'B' && <FicheB fiche={fiche} entrees={entrees} />}
      {v === 'C' && <FicheC fiche={fiche} entrees={entrees} />}
      <Switcher courante={v} />
    </>
  )
}
