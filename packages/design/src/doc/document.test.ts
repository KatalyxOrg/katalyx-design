// L'export serveur `@katalyx/design/doc` (#80) : `rendreDocument` rend un HTML reçu en mémoire,
// avec les treize vérifications de la commande, et renvoie le PDF en octets. Un serveur (kstart) y
// lit chaque faute avec son passage, rend deux documents à la fois, et l'appelle depuis le paquet
// installé, tel que `pnpm pack` le publie.
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { lancerNavigateur, rendreDocument } from './index.ts'

// Chrome est lancé à chaque rendu : les délais par défaut ne suffisent pas.
const DELAI = 60_000

const documentHtml = ({ titre = 'Note d’essai', corps }: { titre?: string; corps: string }) =>
  `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${titre}</title>
</head>
<body>
${corps}
</body>
</html>
`

/** Le texte d'un PDF rendu en mémoire, lu par poppler. */
function texteDuPdf(pdf: Uint8Array) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-doc-essai-'))
  try {
    writeFileSync(join(dossier, 'lu.pdf'), pdf)
    return execFileSync('pdftotext', [join(dossier, 'lu.pdf'), '-'], { encoding: 'utf8' })
  } finally {
    rmSync(dossier, { recursive: true, force: true })
  }
}

describe('rendreDocument', () => {
  it(
    'accepte un document juste : les treize passent, le PDF et le HTML livré sont renvoyés',
    async () => {
      const rendu = await rendreDocument({
        html: documentHtml({ corps: '<h1>Le titre donne la conclusion</h1><p>Juste.</p>' }),
        nom: 'note',
      })
      expect(rendu.verifications.map((v) => [v.numero, v.etat])).toEqual(
        Array.from({ length: 13 }, (_, i) => [i + 1, 'ok']),
      )
      expect(rendu.ok).toBe(true)
      if (!rendu.ok) return
      expect(rendu.pages).toBe(1)
      expect(rendu.pdf).toBeInstanceOf(Uint8Array)
      expect(Buffer.from(rendu.pdf.subarray(0, 5)).toString()).toBe('%PDF-')
      expect(texteDuPdf(rendu.pdf)).toContain('Le titre donne la conclusion')
      expect(rendu.html).toContain('<style data-katalyx>')
      expect(rendu.html).toContain('<p>Juste.</p>')
    },
    DELAI,
  )

  it(
    'refuse un document faux, et localise chaque faute par son passage',
    async () => {
      const rendu = await rendreDocument({
        html: documentHtml({
          corps: '<main><p>Juste.</p><p>Découvrez notre offre.</p></main>',
        }),
        nom: 'note',
      })
      expect(rendu.ok).toBe(false)
      expect(rendu).not.toHaveProperty('pdf')
      expect(rendu).not.toHaveProperty('html')
      expect(rendu.verifications.find((v) => v.numero === 12)?.fautes).toEqual([
        {
          regle: 'mots-creux',
          message:
            '« Découvrez » est dans la liste des mots interdits : body > main > p:nth-of-type(2), « Découvrez notre offre. »',
          passage: { chemin: 'body > main > p:nth-of-type(2)', extrait: 'Découvrez notre offre.' },
        },
      ])
      expect(rendu.verifications.find((v) => v.numero === 7)?.etat).toBe('non-lancee')
    },
    DELAI,
  )

  it(
    'refuse une entrée hors contrat par une erreur, sans aucune vérification',
    async () => {
      const rendu = await rendreDocument({ html: '<p>Sans tête.</p>', nom: 'note' })
      expect(rendu.ok).toBe(false)
      if (rendu.ok) return
      expect(rendu.erreur).toBe(
        'le document n’a pas de <head> : katalyx-doc y injecte la feuille du paquet',
      )
      expect(rendu.verifications.every((v) => v.etat === 'non-lancee')).toBe(true)
    },
    DELAI,
  )

  it(
    'avec corriger, pose les espaces insécables dans le HTML reçu avant de le rendre',
    async () => {
      const rendu = await rendreDocument({
        html: documentHtml({ corps: '<p>Combien ? Soit 1 800 €.</p>' }),
        nom: 'note',
        corriger: true,
      })
      expect(rendu.corrections).toBe(3)
      expect(rendu.ok).toBe(true)
      if (rendu.ok) expect(rendu.html).toContain('<p>Combien ? Soit 1 800 €.</p>')
    },
    DELAI,
  )

  it(
    'deux rendus simultanés du même nom ne se gênent pas, et ne laissent rien dans le dossier temporaire',
    async () => {
      // Le dossier temporaire du système, propre à ce test : chaque rendu y prend le sien.
      const temporaire = mkdtempSync(join(tmpdir(), 'katalyx-doc-tmp-'))
      const avant = process.env.TMPDIR
      process.env.TMPDIR = temporaire
      try {
        const [premier, second] = await Promise.all([
          rendreDocument({
            html: documentHtml({ titre: 'Premier document', corps: '<p>Le premier.</p>' }),
            nom: 'cahier',
          }),
          rendreDocument({
            html: documentHtml({ titre: 'Second document', corps: '<p>Le second.</p>' }),
            nom: 'cahier',
          }),
        ])
        expect(premier.ok && second.ok).toBe(true)
        if (!premier.ok || !second.ok) return
        expect(texteDuPdf(premier.pdf)).toContain('Le premier.')
        expect(texteDuPdf(premier.pdf)).not.toContain('Le second.')
        expect(texteDuPdf(second.pdf)).toContain('Le second.')
        expect(premier.html).toContain('<title>Premier document</title>')
        expect(second.html).toContain('<title>Second document</title>')
        expect(readdirSync(temporaire)).toEqual([])
      } finally {
        if (avant === undefined) delete process.env.TMPDIR
        else process.env.TMPDIR = avant
        rmSync(temporaire, { recursive: true, force: true })
      }
    },
    2 * DELAI,
  )
})

const PAQUET = join(import.meta.dirname, '..', '..')

describe('lancerNavigateur (#102)', () => {
  it(
    'lance le Chromium du paquet, qui imprime un autre PDF avec un pied numéroté',
    async () => {
      const navigateur = await lancerNavigateur()
      try {
        const page = await navigateur.newPage()
        await page.setContent(
          '<!doctype html><html lang="fr"><body><p>Feuille d’émargement</p><p style="break-before: page">Suite</p></body></html>',
        )
        const pdf = await page.pdf({
          format: 'A4',
          displayHeaderFooter: true,
          headerTemplate: '<span></span>',
          footerTemplate:
            '<p style="font-size: 9px">Page <span class="pageNumber"></span> sur <span class="totalPages"></span></p>',
          margin: { top: '20mm', bottom: '20mm' },
        })
        const texte = texteDuPdf(new Uint8Array(pdf))
        expect(texte).toContain('Feuille d’émargement')
        expect(texte).toContain('Page 1 sur 2')
        expect(texte).toContain('Page 2 sur 2')
      } finally {
        await navigateur.close()
      }
    },
    DELAI,
  )
})

describe('@katalyx/design/doc, depuis le paquet empaqueté', () => {
  it(
    'pnpm pack livre l’export et ses types ; installé ailleurs, il rend un document',
    () => {
      const essai = mkdtempSync(join(tmpdir(), 'katalyx-doc-paquet-'))
      try {
        // Une copie du paquet, compilée par son `prepack` et empaquetée à part : `dist/` du dépôt, que d'autres
        // tests compilent en même temps, n'est pas touché.
        const copie = join(essai, 'copie')
        cpSync(PAQUET, copie, {
          recursive: true,
          filter: (f) => !/[/\\](node_modules|dist)$|\.tgz$/.test(f),
        })
        symlinkSync(join(PAQUET, 'node_modules'), join(copie, 'node_modules'))
        try {
          execFileSync('pnpm', ['pack', '--pack-destination', essai], {
            cwd: copie,
            stdio: 'pipe',
          })
        } catch (e) {
          // La sortie d'erreur de pnpm, sans quoi l'échec ne dit rien de sa cause.
          throw new Error(`pnpm pack : ${String((e as { stderr?: Buffer }).stderr ?? e)}`)
        }
        const archive = readdirSync(essai).find((f) => f.endsWith('.tgz')) ?? ''
        const contenu = execFileSync('tar', ['-tzf', join(essai, archive)], { encoding: 'utf8' })
        expect(contenu).toContain('package/dist/doc/index.js')
        expect(contenu).toContain('package/dist/doc/index.d.ts')
        expect(contenu).not.toContain('package/dist/doc/document.test')

        // Le Support : le paquet installé dans son node_modules, ses dépendances à côté.
        const support = join(essai, 'support')
        const installe = join(support, 'node_modules/@katalyx/design')
        mkdirSync(installe, { recursive: true })
        execFileSync('tar', ['-xzf', join(essai, archive), '-C', installe, '--strip-components=1'])
        for (const dependance of ['playwright-core', 'parse5'])
          symlinkSync(
            realpathSync(join(PAQUET, 'node_modules', dependance)),
            join(support, 'node_modules', dependance),
          )
        // La notice de Lucide part avec le code qui porte son icône (#136).
        expect(readFileSync(join(installe, 'dist/doc/composants.js'), 'utf8')).toMatch(
          /Copyright \(c\) \d{4} Lucide Icons and Contributors[\s\S]*this permission notice appear in all copies/,
        )
        const types = readFileSync(join(installe, 'dist/doc/index.d.ts'), 'utf8')
        expect(types).toContain('rendreDocument')
        expect(types).toContain('lancerNavigateur')
        expect(
          JSON.parse(readFileSync(join(installe, 'package.json'), 'utf8')).exports['./doc'],
        ).toEqual({ types: './dist/doc/index.d.ts', default: './dist/doc/index.js' })

        writeFileSync(
          join(support, 'rendre.mjs'),
          `import { lancerNavigateur, rendreDocument } from '@katalyx/design/doc'
const rendu = await rendreDocument({
  html: '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Cahier</title></head><body><p>Juste.</p></body></html>',
  nom: 'cahier',
})
const navigateur = await lancerNavigateur()
const page = await navigateur.newPage()
await page.setContent('<p>Attestation</p>')
const autre = await page.pdf({ format: 'A4' })
await navigateur.close()
console.log(JSON.stringify({ ok: rendu.ok, etats: rendu.verifications.map((v) => v.etat), debut: rendu.ok ? Buffer.from(rendu.pdf.subarray(0, 5)).toString() : rendu.erreur, autre: Buffer.from(autre.subarray(0, 5)).toString() }))
`,
        )
        const sortie = execFileSync(process.execPath, [join(support, 'rendre.mjs')], {
          cwd: support,
          encoding: 'utf8',
        })
        expect(JSON.parse(sortie)).toEqual({
          ok: true,
          etats: Array.from({ length: 13 }, () => 'ok'),
          debut: '%PDF-',
          autre: '%PDF-',
        })
      } finally {
        rmSync(essai, { recursive: true, force: true })
      }
    },
    3 * DELAI,
  )
})
