// La parité entre les règles vérifiées par le lint et leurs plugins GritQL (ADR 0015, récit 24) :
// chaque règle `lint` des trois `regles.md` a son plugin `<PLUGINS>/{css,js}/<id>.grit`, chaque
// plugin a sa règle, et chaque message d'un plugin commence par « <id> : », que `katalyx-design
// verifier` lit pour compter par règle. Prêt avant les plugins : une règle `lint` sans plugin est
// tolérée tant qu'elle figure dans REGLES_LINT_A_VENIR, que #30 vide en livrant le premier lot.
// Adapté de Kather (`garde-fous/lint/correspondance.ts`), sans ses lots de migration.
import type { Doc } from './doc.ts'
import { reglesDe } from './regles.ts'

/** Le dossier des plugins GritQL, dans le paquet (un sous-dossier par langage). */
export const PLUGINS = 'packages/design/src/garde-fous/plugins'
const LANGAGES = ['css', 'js']

export function verifierParite(doc: Doc, aVenir: readonly string[]): string[] {
  const regles = new Map(reglesDe(doc).map((r) => [r.identifiant, r]))
  const plugins = LANGAGES.flatMap((langage) =>
    doc
      .lister(`${PLUGINS}/${langage}`)
      .filter((f) => f.endsWith('.grit'))
      .map((f) => ({
        identifiant: f.slice(0, -'.grit'.length),
        langage,
        source: doc.lire(`${PLUGINS}/${langage}/${f}`) ?? '',
      })),
  )
  const avecPlugin = new Set(plugins.map((p) => p.identifiant))
  const fautes: string[] = []

  for (const [id, regle] of regles)
    if (regle.verificateurs.includes('lint') && !avecPlugin.has(id) && !aVenir.includes(id))
      fautes.push(
        `${id} : règle lint sans plugin (${PLUGINS}/{css,js}/${id}.grit) ni place dans REGLES_LINT_A_VENIR`,
      )

  const vus = new Set<string>()
  for (const p of plugins) {
    const regle = regles.get(p.identifiant)
    if (!vus.has(p.identifiant)) {
      vus.add(p.identifiant)
      if (!regle) fautes.push(`${p.identifiant} : plugin sans règle dans les regles.md`)
      else if (!regle.verificateurs.includes('lint'))
        fautes.push(
          `${p.identifiant} : plugin d’une règle vérifiée par ${regle.verificateurs.join(', ')}, pas par lint`,
        )
    }
    const messages = [...p.source.matchAll(/message\s*=\s*"([^"]*)"/g)].map((m) => m[1] ?? '')
    if (messages.length === 0 || messages.some((m) => !m.startsWith(`${p.identifiant} : `)))
      fautes.push(
        `${p.identifiant} : un message de ${p.langage}/${p.identifiant}.grit ne commence pas par « ${p.identifiant} : »`,
      )
  }

  for (const id of aVenir) {
    if (avecPlugin.has(id))
      fautes.push(
        `${id} : le plugin existe, retirer la règle de REGLES_LINT_A_VENIR (coherence/a-venir.ts)`,
      )
    else if (!regles.get(id)?.verificateurs.includes('lint'))
      fautes.push(`${id} : dans REGLES_LINT_A_VENIR, mais pas vérifiée par lint`)
  }
  return fautes
}
