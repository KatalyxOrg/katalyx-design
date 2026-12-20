import { useState } from 'react'
import { Pagination } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Plateau, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

/** La page courante et ses voisines, la première et la dernière ; un clic change de page. */
export function Pages() {
  const [page, setPage] = useState(12)
  return <Pagination page={page} pageCount={26} onPageChange={setPage} />
}

const rien = () => {}

function Rendu() {
  return (
    <Rangees>
      <Rangee titre="Positions" note="la première, la dernière, la courante et ses voisines">
        <Exemples>
          <Exemple nom="première page">
            <Pagination
              page={1}
              pageCount={26}
              label="Pagination, première page"
              onPageChange={rien}
            />
          </Exemple>
          <Exemple nom="au milieu">
            <Pagination
              page={12}
              pageCount={26}
              label="Pagination, au milieu"
              onPageChange={rien}
            />
          </Exemple>
          <Exemple nom="dernière page">
            <Pagination
              page={26}
              pageCount={26}
              label="Pagination, dernière page"
              onPageChange={rien}
            />
          </Exemple>
          <Exemple nom="trois pages">
            <Pagination
              page={2}
              pageCount={3}
              label="Pagination, trois pages"
              onPageChange={rien}
            />
          </Exemple>
        </Exemples>
      </Rangee>
      <Rangee titre="Une pagination qui change de page">
        <Plateau>
          <Pages />
        </Plateau>
      </Rangee>
    </Rangees>
  )
}

export default {
  titre: 'Pagination',
  fiche: 'produit/composants/pagination.md',
  Rendu,
} satisfies Planche
