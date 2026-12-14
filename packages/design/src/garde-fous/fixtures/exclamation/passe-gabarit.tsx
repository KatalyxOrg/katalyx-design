// `!==` dans le code d'un gabarit littéral, ou une clé d'un gabarit imbriqué, n'est pas un point
// d'exclamation affiché.
const CLES = new Map<string, string>()
export const Titre = ({ n }: { n: number }) => (
  <>
    <p title={`${n} lead${n !== 1 ? 's ont' : ' a'} une adresse e-mail.`}>{n}</p>
    <p title={`Source : ${CLES.get(`import!`)}`}>{n}</p>
  </>
)
