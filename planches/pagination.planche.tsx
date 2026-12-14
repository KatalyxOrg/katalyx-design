import { Pagination } from '../packages/design/src/react/index.ts'
import { Exemple, Exemples, Rangee, Rangees } from './commun.tsx'
import type { Planche } from './planche.ts'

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
    </Rangees>
  )
}

export default {
  titre: 'Pagination',
  fiche: 'produit/composants/pagination.md',
  Rendu,
} satisfies Planche
