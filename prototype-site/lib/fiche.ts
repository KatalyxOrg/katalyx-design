// PROTOTYPE : lit une vraie Fiche de docs/design-system et la découpe en blocs que chaque variante
// met en page à sa façon. C'est la question Q3 (une seule source) mise à l'épreuve.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'
import { Marked, type Token, type Tokens } from 'marked'

export const DOC = join(process.cwd(), '..', 'docs/design-system')
export const GITHUB = 'https://github.com/KatalyxOrg/katalyx-design/blob/main/'

export type Partie = 'socle' | 'editorial' | 'produit'
export type Sorte = 'fondation' | 'composant' | 'modele'
export type Niveau = 'Floor' | 'Reflex' | 'Finish'

export interface Regle {
  sorte: 'Règle' | 'À faire' | 'À éviter'
  niveau: Niveau
  verificateurs: string
  identifiant?: string
  html: string
}

export interface Tableau {
  entetes: string[]
  lignes: string[][]
  brut: string[][]
}

export type Bloc =
  | { type: 'html'; html: string }
  | { type: 'sous-titre'; titre: string }
  | { type: 'regles'; regles: Regle[] }
  | { type: 'jetons'; famille: string; tableau: Tableau }
  | { type: 'tableau'; tableau: Tableau }
  | { type: 'code'; langue: string; code: string }

export interface Section {
  titre: string
  ancre: string
  blocs: Bloc[]
}

export interface Fiche {
  partie: Partie
  sorte: Sorte
  slug: string
  chemin: string
  nom: string
  statut: string
  resume: string
  meta: Record<string, unknown>
  sections: Section[]
}

export interface Entree {
  partie: Partie
  sorte: Sorte
  slug: string
  nom: string
  statut: string
  resume: string
}

const DOSSIERS: Record<Sorte, string> = {
  fondation: 'fondations',
  composant: 'composants',
  modele: 'modeles',
}

export const ancre = (texte: string) =>
  texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function lireEnTete(source: string) {
  const m = source.match(/^---\n([\s\S]*?)\n---\n/)
  if (!m) return { meta: {}, corps: source }
  // L'en-tête des Fiches n'est pas du YAML strict : une ligne `clé: valeur`, une liste `[a, b]`.
  const meta: Record<string, unknown> = {}
  for (const ligne of m[1].split('\n')) {
    const i = ligne.indexOf(': ')
    if (i < 0) continue
    const v = ligne.slice(i + 2).trim()
    meta[ligne.slice(0, i)] = v.startsWith('[') ? v.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean) : v
  }
  return { meta, corps: source.slice(m[0].length) }
}

export function inventaire(): Entree[] {
  const entrees: Entree[] = []
  for (const partie of ['socle', 'editorial', 'produit'] as Partie[]) {
    for (const sorte of ['fondation', 'composant', 'modele'] as Sorte[]) {
      const dossier = join(DOC, partie, DOSSIERS[sorte])
      if (!existsSync(dossier)) continue
      for (const fichier of readdirSync(dossier).sort()) {
        if (!fichier.endsWith('.md')) continue
        const { meta } = lireEnTete(readFileSync(join(dossier, fichier), 'utf8'))
        entrees.push({
          partie,
          sorte,
          slug: fichier.replace(/\.md$/, ''),
          nom: String(meta.nom ?? fichier),
          statut: String(meta.statut ?? ''),
          resume: String(meta.resume ?? ''),
        })
      }
    }
  }
  return entrees
}

/** Un lien de Fiche vers une autre Fiche devient une page du site ; le reste part sur GitHub. */
function reecrire(href: string, cheminFiche: string): string {
  if (/^(https?:|mailto:|#)/.test(href)) return href
  const [chemin, diese] = href.split('#')
  const cible = normalize(join(dirname(cheminFiche), chemin))
  const m = cible.match(/^(socle|editorial|produit)\/(fondations|composants|modeles)\/([^/]+)\.md$/)
  if (m) return `/${m[1]}/${m[3]}${diese ? `#${diese}` : ''}`
  const depot = relative(join(DOC, '..', '..'), join(DOC, cible))
  return `${GITHUB}${depot}${diese ? `#${diese}` : ''}`
}

const REGLE =
  /^\*\*(Règle|À faire|À éviter)\*\* · (Floor|Reflex|Finish) · ([^:`]+?)(?: `([^`]+)`)? : ([\s\S]*)$/

export function lireFiche(partie: Partie, slug: string): Fiche | null {
  for (const sorte of ['fondation', 'composant', 'modele'] as Sorte[]) {
    const chemin = join(partie, DOSSIERS[sorte], `${slug}.md`)
    const absolu = join(DOC, chemin)
    if (!existsSync(absolu)) continue
    const { meta, corps } = lireEnTete(readFileSync(absolu, 'utf8'))
    const md = new Marked({
      walkTokens(t) {
        if (t.type === 'link') t.href = reecrire(t.href, chemin)
      },
    })
    const inline = (texte: string) => md.parseInline(texte) as string
    const tokens: Token[] = md.lexer(corps)
    md.walkTokens(tokens, (t) => {
      if (t.type === 'link') (t as Tokens.Link).href = reecrire((t as Tokens.Link).href, chemin)
    })

    const sections: Section[] = []
    let courante: Section | null = null
    let famille: string | null = null
    let masque = false
    for (const t of tokens) {
      if (t.type === 'heading' && t.depth === 1) continue
      if (t.type === 'heading' && t.depth === 2) {
        courante = { titre: t.text, ancre: ancre(t.text), blocs: [] }
        sections.push(courante)
        masque = false
        continue
      }
      if (!courante) continue
      if (t.type === 'heading' && t.depth === 3) {
        // Q13 : « Tranché » est l'histoire de l'arbitrage, masquée au lecteur humain.
        masque = t.text === 'Tranché'
        if (!masque) courante.blocs.push({ type: 'sous-titre', titre: t.text })
        continue
      }
      if (masque) continue
      if (t.type === 'html') {
        const m = t.raw.match(/jetons:debut ([\w-]+)/)
        if (m) famille = m[1]
        continue
      }
      if (t.type === 'table') {
        const tab = t as Tokens.Table
        const tableau: Tableau = {
          entetes: tab.header.map((c) => inline(c.text)),
          lignes: tab.rows.map((r) => r.map((c) => inline(c.text))),
          brut: tab.rows.map((r) => r.map((c) => c.text.replace(/`/g, ''))),
        }
        courante.blocs.push(famille ? { type: 'jetons', famille, tableau } : { type: 'tableau', tableau })
        famille = null
        continue
      }
      if (t.type === 'code') {
        courante.blocs.push({ type: 'code', langue: t.lang ?? '', code: t.text })
        continue
      }
      if (t.type === 'list') {
        const liste = t as Tokens.List
        const regles: Regle[] = []
        const autres: Tokens.ListItem[] = []
        for (const item of liste.items) {
          const m = item.text.match(REGLE)
          if (m)
            regles.push({
              sorte: m[1] as Regle['sorte'],
              niveau: m[2] as Niveau,
              verificateurs: m[3].trim(),
              identifiant: m[4],
              html: inline(m[5].charAt(0).toUpperCase() + m[5].slice(1)),
            })
          else autres.push(item)
        }
        if (autres.length) courante.blocs.push({ type: 'html', html: md.parser([{ ...liste, items: autres }]) })
        if (regles.length) courante.blocs.push({ type: 'regles', regles })
        continue
      }
      courante.blocs.push({ type: 'html', html: md.parser([t]) })
    }
    return {
      partie,
      sorte,
      slug,
      chemin: `docs/design-system/${chemin}`,
      nom: String(meta.nom ?? slug),
      statut: String(meta.statut ?? ''),
      resume: inline(String(meta.resume ?? '')),
      meta,
      sections,
    }
  }
  return null
}

export function lireGlossaire(): Record<string, string> {
  const source = readFileSync(join(DOC, '..', '..', 'GLOSSARY.md'), 'utf8')
  const termes: Record<string, string> = {}
  for (const m of source.matchAll(/^\*\*(.+?)\*\*:\n(.+)$/gm)) termes[m[1]] = m[2]
  return termes
}

export const PARTIES: Record<Partie, string> = {
  socle: 'Socle',
  editorial: 'Éditorial',
  produit: 'Produit',
}

export const SORTES: Record<Sorte, string> = {
  fondation: 'Fondations',
  composant: 'Composants',
  modele: 'Modèles',
}

export const toutesLesSections = (f: Fiche) => f.sections.map((s) => s.titre)
