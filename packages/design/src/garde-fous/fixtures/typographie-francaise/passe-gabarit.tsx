// Seul le texte affiché compte : ni le code d'un gabarit littéral, ni une entité HTML.
interface Membre {
  name?: string
}
export const Retirer = ({ membre, n }: { membre?: Membre; n: number }) => (
  <>
    <p title={`Retirer ${membre?.name ?? 'ce membre'} de l’organisation ?`}>Retirer</p>
    <p aria-label={`${n} email${n > 1 ? "s" : ""}`}>{n}</p>
    <span> &lt;{membre?.name}&gt;</span>
  </>
)
export const annoncer = (toast: (m: string) => void, compte?: { count: number }) =>
  toast(`${compte?.count ?? 0} lead(s) archivé(s).`)
