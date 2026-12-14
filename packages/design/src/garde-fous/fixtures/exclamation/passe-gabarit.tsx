// `!==` dans le code d'un gabarit littéral n'est pas un point d'exclamation affiché.
export const Titre = ({ n }: { n: number }) => (
  <p title={`${n} lead${n !== 1 ? 's ont' : ' a'} une adresse e-mail.`}>{n}</p>
)
