// Le workflow `publier` déploie le site de documentation (récit 62 de #117, ADR 0018) : après la
// publication npm et la Release, à chaque tag de release, jamais pour une pré-version, sur
// l'environnement `github-pages`, avec ses Nouveautés exigées.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

interface Job {
  needs?: string | string[]
  if?: string
  environment?: { name: string }
  permissions?: Record<string, string>
  /** Aucune pour un job qui appelle un autre workflow (`verifier`). */
  steps?: {
    uses?: string
    run?: string
    env?: Record<string, string>
    with?: Record<string, string>
  }[]
}

const workflow = parse(
  readFileSync(join(import.meta.dirname, '../.github/workflows/publier.yml'), 'utf8'),
) as { on: { push: { tags: string[] } }; jobs: Record<string, Job> }

const jobs = Object.entries(workflow.jobs)
const deploiement = jobs.find(([, j]) =>
  (j.steps ?? []).some((s) => s.uses?.startsWith('actions/deploy-pages@')),
)
const construction = jobs.find(([, j]) =>
  (j.steps ?? []).some((s) => s.uses?.startsWith('actions/upload-pages-artifact@')),
)

/** Les jobs dont dépend `nom`, de proche en proche. */
function ancetres(nom: string): string[] {
  const needs = workflow.jobs[nom]?.needs ?? []
  return [needs].flat().flatMap((n) => [n, ...ancetres(n)])
}

/** La condition d'un job, évaluée pour un tag : seule la forme `!contains(github.ref_name, '…')` est lue. */
function seLancePour(job: Job, tag: string): boolean {
  if (!job.if) return true
  const m = /^\$\{\{\s*!contains\(github\.ref_name,\s*'([^']+)'\)\s*\}\}$/.exec(job.if.trim())
  if (!m) throw new Error(`condition non lue : ${job.if}`)
  return !tag.includes(m[1] ?? '')
}

describe('le déploiement du site dans `publier`', () => {
  it('construit le site et le déploie sur GitHub Pages, après la publication et la Release', () => {
    expect(construction).toBeDefined()
    expect(deploiement).toBeDefined()
    const [nom, job] = deploiement ?? ['', {}]
    expect(job.environment?.name).toBe('github-pages')
    expect(job.permissions).toMatchObject({ pages: 'write', 'id-token': 'write' })
    expect(ancetres(nom)).toContain(construction?.[0])
    expect(ancetres(nom)).toContain('publier')
    const etapes = construction?.[1].steps ?? []
    expect(etapes.some((s) => /gh release create/.test(s.run ?? ''))).toBe(false)
    expect(workflow.jobs.publier?.steps?.some((s) => /gh release create/.test(s.run ?? ''))).toBe(
      true,
    )
  })

  it('se lance à chaque tag de release, jamais pour une pré-version', () => {
    expect(workflow.on.push.tags).toEqual(['v*.*.*'])
    const chaine = [construction?.[0] ?? '', ...ancetres(construction?.[0] ?? '')]
    const lance = (tag: string) =>
      chaine.every((nom) => seLancePour(workflow.jobs[nom] as Job, tag))
    expect(lance('v1.7.0')).toBe(true)
    expect(lance('v2.0.0')).toBe(true)
    expect(lance('v1.7.0-rc.1')).toBe(false)
  })

  it('exige les Nouveautés au build, avec le jeton du workflow', () => {
    const build = construction?.[1].steps?.find((s) =>
      /katalyx-design-site build/.test(s.run ?? ''),
    )
    expect(build?.env).toMatchObject({
      KATALYX_NOUVEAUTES_EXIGEES: '1',
      GITHUB_TOKEN: '${{ github.token }}',
    })
    expect(
      construction?.[1].steps?.find((s) => s.uses?.startsWith('actions/upload-pages-artifact@'))
        ?.with?.path,
    ).toBe('site/out')
  })
})
