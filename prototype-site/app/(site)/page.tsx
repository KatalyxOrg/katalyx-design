import { Switcher } from '@/components/client'
import { AccueilA } from '@/components/variantes/a'
import { AccueilB } from '@/components/variantes/b'
import { AccueilC } from '@/components/variantes/c'
import { inventaire } from '@/lib/fiche'

export default async function Accueil({ searchParams }: { searchParams: Promise<{ variant?: string }> }) {
  const v = (await searchParams).variant ?? 'A'
  const entrees = inventaire()
  return (
    <>
      {v === 'A' && <AccueilA entrees={entrees} />}
      {v === 'B' && <AccueilB entrees={entrees} />}
      {v === 'C' && <AccueilC entrees={entrees} />}
      <Switcher courante={v} />
    </>
  )
}
