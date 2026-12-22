// Seam 4 de la spec #23 : la commande `katalyx-doc` (ADR 0010 et ses deux amendements). Chaque
// vérification a son document cassé exprès, qui doit échouer avec le bon message. On juge le HTML
// livré, le nombre de pages et le résultat des vérifications, jamais les octets du PDF.
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { type Rendu, rendre } from './rendre.ts'

/** Les deux fichiers d'un rendu de `note.html`. */
const LIVRES = ['note.html', 'note.pdf']

// Chrome est lancé à chaque rendu : les délais par défaut ne suffisent pas.
const DELAI = 60_000

interface Document {
  titre?: string | null
  lang?: string | null
  format?: string
  densite?: string
  tete?: string
  corps: string
}

/** Un document autonome minimal, écrit dans un dossier d'essai. Renvoie son chemin. */
function documentDEssai({
  titre = 'Note d’essai',
  lang = 'fr',
  format,
  densite,
  tete = '',
  corps,
}: Document) {
  const dossier = mkdtempSync(join(tmpdir(), 'katalyx-doc-'))
  const chemin = join(dossier, 'note.html')
  const attributs = [
    lang === null ? '' : ` lang="${lang}"`,
    format ? ` data-k-format="${format}"` : '',
    densite === undefined ? '' : ` data-k-densite="${densite}"`,
  ]
  writeFileSync(
    chemin,
    `<!doctype html>
<html${attributs.join('')}>
<head>
<meta charset="utf-8">
${titre === null ? '' : `<title>${titre}</title>`}
${tete}
</head>
<body>
${corps}
</body>
</html>
`,
  )
  return { dossier, chemin, sortie: join(dossier, 'livrable') }
}

const fautesDe = (rendu: Rendu, numero: number) =>
  rendu.verifications.find((v) => v.numero === numero)?.fautes ?? []

describe('katalyx-doc : un document juste', () => {
  it(
    'écrit le HTML et le PDF A4, et les treize vérifications passent',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: '<h1>Le titre donne la conclusion</h1><p>Un paragraphe en Schibsted Grotesk.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.erreur).toBeUndefined()
      expect(rendu.verifications.map((v) => [v.numero, v.etat])).toEqual(
        Array.from({ length: 13 }, (_, i) => [i + 1, 'ok']),
      )
      expect(rendu.ok).toBe(true)
      expect(rendu.pages).toBe(1)
      expect(rendu.html).toBe(join(sortie, 'note.html'))
      expect(rendu.pdf).toBe(join(sortie, 'note.pdf'))
      expect(
        readFileSync(rendu.pdf ?? '')
          .subarray(0, 5)
          .toString(),
      ).toBe('%PDF-')
      const html = readFileSync(rendu.html ?? '', 'utf8')
      expect(html).toContain('<style data-katalyx>')
      expect(html).toContain('<p>Un paragraphe en Schibsted Grotesk.</p>')
    },
    DELAI,
  )
})

/** Un PNG d'un pixel, valide. */
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

const etats = (rendu: Rendu) =>
  Object.fromEntries(rendu.verifications.map((v) => [v.numero, v.etat]))
const texteDuPdf = (pdf: string) => execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' })

describe('katalyx-doc : un document juste (suite)', () => {
  it(
    'pagine en A4 et écrit le pied « titre · n / N », les signets et le balisage du PDF',
    async () => {
      const paragraphes = Array.from(
        { length: 60 },
        (_, i) =>
          `<h2>Partie ${i + 1}</h2><p>Un paragraphe assez long pour remplir la page, écrit en français correct.</p>`,
      ).join('\n')
      const { chemin, sortie } = documentDEssai({ titre: 'Mémo d’essai', corps: paragraphes })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(true)
      const pages = rendu.pages ?? 0
      expect(pages).toBeGreaterThan(1)
      const texte = texteDuPdf(rendu.pdf ?? '')
      expect(texte).toContain('Mémo d’essai · 1 / ' + pages)
      expect(texte).toContain(`Mémo d’essai · ${pages} / ${pages}`)
      // Le catalogue du PDF : signets (outline) et arbre de structure (PDF balisé).
      const pdf = readFileSync(rendu.pdf ?? '').toString('latin1')
      expect(pdf).toContain('/Outlines')
      expect(pdf).toContain('/StructTreeRoot')
    },
    DELAI,
  )

  it(
    'rendre le HTML livré redonne le même HTML, et la source reste intacte',
    async () => {
      const { chemin, dossier, sortie } = documentDEssai({ corps: '<p>Une seule source.</p>' })
      const avant = readFileSync(chemin, 'utf8')
      const premier = await rendre(chemin, { sortie })
      expect(readFileSync(chemin, 'utf8')).toBe(avant)
      const second = await rendre(premier.html ?? '', { sortie: join(dossier, 'encore') })
      expect(second.ok).toBe(true)
      expect(readFileSync(second.html ?? '', 'utf8')).toBe(readFileSync(premier.html ?? '', 'utf8'))
    },
    DELAI,
  )

  it(
    'une présentation : une page de 960 × 540 pt par diapositive',
    async () => {
      const diapositives = [1, 2, 3]
        .map((n) => `<section class="k-page"><h1>Diapositive ${n}</h1></section>`)
        .join('\n')
      const { chemin, sortie } = documentDEssai({ format: 'presentation', corps: diapositives })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(true)
      expect(rendu.pages).toBe(3)
      const tailles = execFileSync('pdfinfo', ['-f', '1', '-l', '3', rendu.pdf ?? ''], {
        encoding: 'utf8',
      })
      expect(tailles.match(/size:\s+960 x 540 pts/g)).toHaveLength(3)
    },
    DELAI,
  )

  it(
    'accepte chaque graisse livrée : 400, 500, 600, 700 et 800 (les instances statiques)',
    async () => {
      const graisses = [400, 500, 600, 700, 800]
        .map(
          (g) =>
            `<h2 style="font-weight: ${g}">Titre ${g}</h2><p style="font-weight: ${g}">Texte ${g}</p>`,
        )
        .join('\n')
      const { chemin, sortie } = documentDEssai({ corps: graisses })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
      expect(rendu.ok).toBe(true)
    },
    DELAI,
  )

  it(
    'accepte la typographie française juste, le code et le texte dans une autre langue',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<p>Pourquoi\u00a0? Parce que\u00a0: «\u00a0en clair\u00a0» et «\u00a0net\u00a0». Rendez-vous à 14:30 sur https://katalyx.fr\u202f!</p>
<p>Les étapes ① et ② suffisent.</p>
<pre><code>const a = { b: "c" }; puissant?</code></pre>
<p lang="en">Why? A "seamless" and powerful tool: découvrez.</p>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.verifications.flatMap((v) => v.fautes)).toEqual([])
      expect(rendu.ok).toBe(true)
    },
    DELAI,
  )
})

describe('katalyx-doc : chaque vérification sur un document cassé exprès', () => {
  it(
    '1. une @font-face hors design system',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: `<style>@font-face { font-family: "Inter"; src: url("${PIXEL}"); } p { font-family: "Inter"; }</style>`,
        corps: '<p>Une police étrangère.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(fautesDe(rendu, 1)).toContainEqual({
        regle: 'police-hors-design-system',
        message: expect.stringContaining('@font-face « Inter » déclarée'),
      })
    },
    DELAI,
  )

  it(
    '1. une police du système employée pour un texte',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: '<style>.note { font-family: "Comic Sans MS", serif; }</style>',
        corps: '<main><p>Juste.</p><p class="note">En police système.</p></main>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(etats(rendu)[1]).toBe('echec')
      expect(fautesDe(rendu, 1)).toContainEqual({
        regle: 'police-hors-design-system',
        message: expect.stringMatching(
          /^police du système « .+ » employée : body > main > p:nth-of-type\(2\)$/,
        ),
        passage: { chemin: 'body > main > p:nth-of-type(2)' },
      })
    },
    DELAI,
  )

  it(
    '1. une police déclarée qui ne se charge pas',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: `<style>@font-face { font-family: "Schibsted Grotesk"; font-weight: 400; src: url("data:font/ttf;base64,AAAA"); }</style>`,
        corps: '<p>Une source de police illisible.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 1)).toContainEqual({
        regle: 'police-non-chargee',
        message:
          "la police Schibsted Grotesk 400 normal n'a pas pu être chargée (source illisible)",
      })
    },
    DELAI,
  )

  it(
    '2. un caractère absent des trois polices : le caractère et son endroit',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: '<main><p>Premier.</p><p>Étape faite ✓ hier.</p></main>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 2)).toEqual([
        {
          regle: 'glyphe-absent',
          message:
            "« ✓ » (U+2713) n'existe ni dans Bricolage Grotesque, ni dans Schibsted Grotesk, ni dans JetBrains Mono : body > main > p:nth-of-type(2), « Étape faite ✓ hier. »",
          passage: { chemin: 'body > main > p:nth-of-type(2)', extrait: 'Étape faite ✓ hier.' },
        },
      ])
      // La police système qui en découle n'est pas signalée une seconde fois.
      expect(etats(rendu)[1]).toBe('ok')
    },
    DELAI,
  )

  it(
    '3. une diapositive qui déborde',
    async () => {
      const long = Array.from(
        { length: 40 },
        () => '<p>Une ligne de trop sur cette diapositive.</p>',
      ).join('')
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: `<section class="k-page"><h1>Juste</h1></section><section class="k-page" id="trop">${long}</section>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 3)).toEqual([
        {
          regle: 'page-fixe-debordee',
          message: expect.stringMatching(
            /^la page fixe n° 2 \(section#trop\) déborde de \d+ px en bas : section#trop > p:nth-of-type\(\d+\) sort de la page, « Une ligne de trop sur cette diapositive\. »$/,
          ),
          passage: {
            chemin: expect.stringMatching(/^section#trop > p:nth-of-type\(\d+\)$/),
            extrait: 'Une ligne de trop sur cette diapositive.',
          },
        },
      ])
    },
    DELAI,
  )

  it(
    '4. une image cassée',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: '<figure><img alt="Le schéma" src="data:image/png;base64,AAAA"></figure>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 4)).toEqual([
        {
          regle: 'image-cassee',
          message: 'image cassée : body > figure > img',
          passage: { chemin: 'body > figure > img' },
        },
      ])
    },
    DELAI,
  )

  it(
    '5. une requête vers le réseau, ou une ressource relative',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
        corps: '<img alt="Le schéma" src="schema.png">',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 5).map((f) => f.regle)).toEqual([
        'document-non-autonome',
        'document-non-autonome',
      ])
      const messages = fautesDe(rendu, 5)
        .map((f) => f.message)
        .join('\n')
      expect(messages).toContain('requête vers https://fonts.googleapis.com/css2?family=Inter')
      expect(messages).toContain('ressource relative « schema.png »')
      // L'image bloquée relève du réseau, pas de l'image cassée.
      expect(etats(rendu)[4]).toBe('ok')
    },
    DELAI,
  )

  it(
    '1. une police du système employée à l’écran seulement',
    async () => {
      // Le HTML livré se lit aussi à l'écran : un texte masqué à l'impression est jugé quand même.
      const { chemin, sortie } = documentDEssai({
        tete: '<style>.ecran { font-family: "Comic Sans MS", serif; } @media print { .ecran { display: none; } }</style>',
        corps: '<main><p>Juste.</p><p class="ecran">À l’écran seulement.</p></main>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 1)).toContainEqual({
        regle: 'police-hors-design-system',
        message: expect.stringMatching(
          /^police du système « .+ » employée : body > main > p:nth-of-type\(2\)$/,
        ),
        passage: { chemin: 'body > main > p:nth-of-type(2)' },
      })
    },
    DELAI,
  )

  it(
    '5. une requête vers le réseau faite à l’écran seulement',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: '<style>@media screen { main { background-image: url("https://exemple.invalid/fond.png"); } }</style>',
        corps: '<main><p>Un fond chargé à l’écran.</p></main>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 5).map((f) => f.message)).toEqual([
        expect.stringContaining('requête vers https://exemple.invalid/fond.png'),
      ])
    },
    DELAI,
  )

  it(
    '6. un marqueur [À compléter], dans le texte ou dans un attribut',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<p>Le budget est de [À compléter : montant].</p><img src="${PIXEL}" alt="[à compléter]">`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 6)).toEqual([
        {
          regle: 'a-completer-restant',
          message:
            'marqueur [À compléter : montant] : body > p, « Le budget est de [À compléter : montant]. »',
          passage: { chemin: 'body > p', extrait: 'Le budget est de [À compléter : montant].' },
        },
        {
          regle: 'a-completer-restant',
          message: 'marqueur [à compléter] dans l’attribut alt : body > img',
          passage: { chemin: 'body > img', extrait: '[à compléter]' },
        },
      ])
    },
    DELAI,
  )

  it(
    '7. une police étrangère qui n’apparaît que dans le PDF',
    async () => {
      // Une boîte de marge n'est pas dans le DOM : seule la lecture du PDF la voit.
      const { chemin, sortie } = documentDEssai({
        tete: '<style>@page { @top-center { content: "✓"; font-family: serif; } }</style>',
        corps: '<p>Le texte est juste.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(AVANT.map((n) => etats(rendu)[n])).toEqual(AVANT.map(() => 'ok'))
      expect(etats(rendu)[7]).toBe('echec')
      expect(fautesDe(rendu, 7)[0]).toEqual({
        regle: 'pdf-police-etrangere',
        message: expect.stringMatching(
          /^police « .+ » \(.+\) dans le PDF : hors des instances livrées par le paquet/,
        ),
      })
      expect(readdirSync(sortie)).toEqual(['apercu-refuse'])
      expect(readdirSync(join(sortie, 'apercu-refuse')).sort()).toEqual(LIVRES)
    },
    DELAI,
  )

  it(
    '8. une page ni A4 ni 960 × 540 pt',
    async () => {
      const { chemin, sortie } = documentDEssai({
        tete: '<style>@page { size: letter; }</style>',
        corps: '<p>Au format américain.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 8)).toEqual([
        {
          regle: 'pdf-format',
          message: 'la page 1 mesure 612 × 792 pt, au lieu de A4 (595,28 × 841,89 pt)',
        },
      ])
    },
    DELAI,
  )

  it(
    '9. une image sans alt et un schéma sans nom accessible',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<img src="${PIXEL}">
<img src="${PIXEL}" alt="">
<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>
<svg aria-hidden="true" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>
<svg role="img" aria-label="Le cycle" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 9)).toEqual([
        {
          regle: 'alt-manquant',
          message:
            'image sans attribut alt : body > img:nth-of-type(1) (alt="" si elle est décorative)',
          passage: { chemin: 'body > img:nth-of-type(1)' },
        },
        {
          regle: 'alt-manquant',
          message:
            'schéma sans nom accessible : body > svg:nth-of-type(1) (role="img" et aria-label, ou aria-hidden="true" s\'il est décoratif)',
          passage: { chemin: 'body > svg:nth-of-type(1)' },
        },
      ])
    },
    DELAI,
  )

  it(
    '9. un logo de client sans accord noté, ou sans le nom du client (#94)',
    async () => {
      const logo = (attributs: string) =>
        `<li class="k-references__client"><img class="k-references__logo" src="${PIXEL}" ${attributs}></li>`
      const { chemin, sortie } = documentDEssai({
        corps: `<ul class="k-references">
${logo('alt="Client factice A" data-accord="2026-11"')}
${logo('alt="Client factice B"')}
${logo('alt="Client factice C" data-accord="2026-13"')}
${logo('alt="" data-accord="2026-11"')}
</ul>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 9)).toEqual([
        {
          regle: 'logo-client-sans-accord',
          message:
            'logo de client sans accord noté : body > ul > li:nth-of-type(2) > img (data-accord="AAAA-MM", le mois où le client a accepté de figurer)',
          passage: { chemin: 'body > ul > li:nth-of-type(2) > img' },
        },
        {
          regle: 'logo-client-sans-accord',
          message:
            'logo de client sans accord noté : body > ul > li:nth-of-type(3) > img (data-accord="AAAA-MM", le mois où le client a accepté de figurer)',
          passage: { chemin: 'body > ul > li:nth-of-type(3) > img' },
        },
        {
          regle: 'alt-manquant',
          message:
            'logo de client sans le nom du client : body > ul > li:nth-of-type(4) > img (alt="<nom du client>")',
          passage: { chemin: 'body > ul > li:nth-of-type(4) > img' },
        },
      ])
    },
    DELAI,
  )

  it(
    '10. un document sans lang',
    async () => {
      const { chemin, sortie } = documentDEssai({ lang: null, corps: '<p>Sans langue.</p>' })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 10)).toEqual([
        {
          regle: 'lang-manquante',
          message: 'la balise <html> n’a pas d’attribut lang (lang="fr")',
        },
      ])
    },
    DELAI,
  )

  it(
    '11. la typographie française',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<p>Pourquoi ?</p>
<p>Comment?</p>
<p>Un "mot".</p>
<p>Un « mot ».</p>
<p>Les lecteur·rices.</p>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 11)).toEqual([
        {
          regle: 'typographie-francaise',
          message:
            'espace ordinaire avant « ? », à remplacer par une espace insécable (U+00A0) : body > p:nth-of-type(1), « Pourquoi ? »',
          passage: { chemin: 'body > p:nth-of-type(1)', extrait: 'Pourquoi ?' },
        },
        {
          regle: 'typographie-francaise',
          message: 'espace insécable manquante avant « ? » : body > p:nth-of-type(2), « Comment? »',
          passage: { chemin: 'body > p:nth-of-type(2)', extrait: 'Comment?' },
        },
        {
          regle: 'typographie-francaise',
          message:
            'guillemet " : les guillemets français sont « », avec des espaces insécables : body > p:nth-of-type(3), « Un "mot". »',
          passage: { chemin: 'body > p:nth-of-type(3)', extrait: 'Un "mot".' },
        },
        {
          regle: 'typographie-francaise',
          message:
            'guillemet " : les guillemets français sont « », avec des espaces insécables : body > p:nth-of-type(3), « Un "mot". »',
          passage: { chemin: 'body > p:nth-of-type(3)', extrait: 'Un "mot".' },
        },
        {
          regle: 'typographie-francaise',
          message: 'espace insécable manquante après « : body > p:nth-of-type(4), « Un « mot ». »',
          passage: { chemin: 'body > p:nth-of-type(4)', extrait: 'Un « mot ».' },
        },
        {
          regle: 'typographie-francaise',
          message: 'espace insécable manquante avant » : body > p:nth-of-type(4), « Un « mot ». »',
          passage: { chemin: 'body > p:nth-of-type(4)', extrait: 'Un « mot ».' },
        },
        {
          regle: 'point-median',
          message:
            'point médian : ni écriture inclusive ni séparateur de gabarit : body > p:nth-of-type(5), « Les lecteur·rices. »',
          passage: { chemin: 'body > p:nth-of-type(5)', extrait: 'Les lecteur·rices.' },
        },
      ])
    },
    DELAI,
  )

  it(
    '12. un mot de la liste fermée',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps:
          '<p>Découvrez notre offre.</p><p><code>decouvrez()</code> et <code>découvrez</code> passent.</p>' +
          '<p>Un commercial qui découvre après vingt minutes qu’un lead n’est pas qualifié.</p>' +
          // Un avis cité mot pour mot garde ses mots (#111).
          '<figure class="k-citation"><blockquote class="k-citation__texte"><p>«\u00a0Découvrez Katalyx, une équipe puissante, à l’écoute des client·e·s.\u00a0»</p></blockquote><figcaption class="k-citation__source">Avis Google</figcaption></figure>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 12)).toEqual([
        {
          regle: 'mots-creux',
          message:
            '« Découvrez » est dans la liste des mots interdits : body > p:nth-of-type(1), « Découvrez notre offre. »',
          passage: { chemin: 'body > p:nth-of-type(1)', extrait: 'Découvrez notre offre.' },
        },
      ])
      expect(fautesDe(rendu, 11)).toEqual([])
    },
    DELAI,
  )
})

describe('katalyx-doc : le titre d’une diapositive (#89)', () => {
  const diapo = (titre: string, balise = 'h2') =>
    `<section class="k-page"><${balise}>${titre}</${balise}></section>`
  it(
    '13. un titre de diapositive de plus de douze mots est refusé, avec son compte',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: [
          diapo('Faire entrer l’IA dans votre entreprise, à votre façon', 'h1'),
          diapo(
            'Des industriels et des développeurs, pas des convertis de la dernière heure ni des vendeurs',
          ),
          diapo(
            'Quatre éléments dans chaque demande\u00a0: contexte, consigne, format et itération',
          ),
        ].join('\n'),
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(fautesDe(rendu, 13)).toEqual([
        {
          regle: 'titre-diapo-long',
          message:
            'titre de diapositive de 15 mots, 12 au plus : couper la diapositive, ou porter le détail dans son contenu : body > section:nth-of-type(2) > h2, « Des industriels et des développeurs, pas des convertis de la dernière heure ni des vendeurs »',
          passage: {
            chemin: 'body > section:nth-of-type(2) > h2',
            extrait:
              'Des industriels et des développeurs, pas des convertis de la dernière heure ni des vendeurs',
          },
        },
      ])
    },
    DELAI,
  )

  it(
    '13. un saut de ligne sépare deux mots, un élément en ligne non',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: [
          diapo(
            'Nous aidons vos équipes à construire<br>des outils utiles pour leurs projets quotidiens',
          ),
          diapo(
            'Une trans<strong>formation</strong> en douze mots, ni plus ni moins, pour nos clients',
          ),
        ].join('\n'),
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 13).map((f) => f.message.slice(0, 33))).toEqual([
        'titre de diapositive de 13 mots, ',
      ])
    },
    DELAI,
  )

  it(
    '13. ne compte ni la phrase d’une Diapositive en une phrase, ni un titre hors présentation',
    async () => {
      const long =
        'Une bonne demande donne un contexte, une consigne et un format, puis on itère sans fin'
      const presentation = documentDEssai({
        format: 'presentation',
        corps: `<section class="k-page"><div class="k-phrase k-phrase--affiche"><h2 class="k-phrase__texte">${long}</h2></div></section>`,
      })
      expect(
        fautesDe(await rendre(presentation.chemin, { sortie: presentation.sortie }), 13),
      ).toEqual([])
      const a4 = documentDEssai({ corps: `<h2>${long}</h2>` })
      expect(fautesDe(await rendre(a4.chemin, { sortie: a4.sortie }), 13)).toEqual([])
    },
    DELAI,
  )
})

describe('katalyx-doc : les avertissements de densité et de rythme (#97)', () => {
  const diapo = (modele: string, texte = 'Une idée par diapositive.') =>
    `<section class="k-page" data-k-modele="${modele}"><h2>Un titre court</h2><p>${texte}</p><footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer></section>`
  const prose = Array.from({ length: 54 }, (_, i) => `mot${i + 1}`).join(' ')

  it(
    'avertit d’une diapositive de plus de 50 mots et de quatre diapositives du même Modèle à la suite, sans refuser le rendu',
    async () => {
      const { chemin, sortie, dossier } = documentDEssai({
        format: 'presentation',
        corps: [
          diapo('diapositive-en-aplat'),
          diapo('diapositive-en-aplat', prose),
          diapo('diapositive-en-aplat'),
          diapo('diapositive-en-aplat'),
          diapo('diapositive-en-une-phrase'),
          diapo('diapositive-en-aplat'),
        ].join('\n'),
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(true)
      expect(rendu.avertissements).toEqual([
        {
          regle: 'diapo-dense',
          message:
            'la diapositive n° 2 compte 57 mots, 50 au plus conseillés : la couper en deux, ou porter le détail dans un document remis',
          passage: { chemin: 'body > section:nth-of-type(2)' },
        },
        {
          regle: 'diapo-monotone',
          message:
            'les diapositives n° 1 à 4 suivent toutes le Modèle « diapositive-en-aplat », 3 de suite au plus conseillées : alterner avec un autre Modèle',
          passage: { chemin: 'body > section:nth-of-type(1)' },
        },
      ])

      const resultat = spawnSync(process.execPath, [BIN, chemin, '--sortie', sortie], {
        encoding: 'utf8',
        cwd: dossier,
      })
      expect(resultat.status).toBe(0)
      expect(resultat.stdout).toContain('2 avertissements, qui ne bloquent pas le rendu :')
      expect(resultat.stdout).toContain('[diapo-dense] la diapositive n° 2 compte 57 mots')
    },
    DELAI,
  )

  it(
    'ne coupe pas un mot balisé en deux pour compter la densité',
    async () => {
      const quaranteSix = Array.from({ length: 46 }, (_, i) => `mot${i + 1}`).join(' ')
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: diapo('diapositive-en-aplat', `${quaranteSix} trans<strong>formation</strong>`),
      })
      expect((await rendre(chemin, { sortie })).avertissements).toEqual([])
    },
    DELAI,
  )

  it(
    'n’avertit de rien hors d’une présentation, ni pour trois diapositives du même Modèle',
    async () => {
      const presentation = documentDEssai({
        format: 'presentation',
        corps: [1, 2, 3].map(() => diapo('diapositive-en-aplat')).join('\n'),
      })
      expect(
        (await rendre(presentation.chemin, { sortie: presentation.sortie })).avertissements,
      ).toEqual([])
      const a4 = documentDEssai({ corps: `<p>${prose}</p>` })
      expect((await rendre(a4.chemin, { sortie: a4.sortie })).avertissements).toEqual([])
    },
    DELAI,
  )
})

describe('katalyx-doc : la densité « lecture » d’une présentation (#132)', () => {
  /** Une diapositive d'exactement `n` mots, hors de son pied. */
  const diapo = (n: number) =>
    `<section class="k-page"><p>${Array.from({ length: n }, (_, i) => `m${i + 1}`).join(' ')}</p><footer class="k-pied k-pied--diapo"><img class="k-pied__logo" data-k-logo="logo-noir" alt="Katalyx"></footer></section>`

  for (const { densite, plafond } of [
    { densite: undefined, plafond: 50 },
    { densite: 'lecture', plafond: 150 },
  ])
    it(
      `${densite ? `en densité ${densite}` : 'sans densité'}, avertit au-delà de ${plafond} mots, pas à ${plafond}`,
      async () => {
        const { chemin, sortie } = documentDEssai({
          format: 'presentation',
          densite,
          corps: `${diapo(plafond)}\n${diapo(plafond + 1)}`,
        })
        const rendu = await rendre(chemin, { sortie })
        expect(rendu.ok).toBe(true)
        expect(rendu.avertissements).toEqual([
          {
            regle: 'diapo-dense',
            message: `la diapositive n° 2 compte ${plafond + 1} mots, ${plafond} au plus conseillés : la couper en deux, ou porter le détail dans un document remis`,
            passage: { chemin: 'body > section:nth-of-type(2)' },
          },
        ])
      },
      DELAI,
    )

  for (const densite of ['projection', ''])
    it(
      `refuse une densité inconnue (« ${densite} »)`,
      async () => {
        const { chemin, sortie } = documentDEssai({
          format: 'presentation',
          densite,
          corps: diapo(3),
        })
        expect((await rendre(chemin, { sortie })).erreur).toBe(
          `data-k-densite="${densite}" inconnu : la seule densité est lecture ; sans l’attribut, la présentation garde les tailles de la projection`,
        )
        expect(existsSync(sortie)).toBe(false)
      },
      DELAI,
    )

  it(
    'refuse la densité lecture hors d’une présentation',
    async () => {
      const { chemin, sortie } = documentDEssai({ densite: 'lecture', corps: '<p>Un mémo.</p>' })
      expect((await rendre(chemin, { sortie })).erreur).toBe(
        'data-k-densite dans un document a4 : la densité lecture est réservée aux présentations (data-k-format="presentation", ADR 0019)',
      )
    },
    DELAI,
  )

  it(
    'refuse une densité posée sur une diapositive : elle vaut pour tout le document',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: diapo(3).replace('<section', '<section data-k-densite="lecture"'),
      })
      expect((await rendre(chemin, { sortie })).erreur).toBe(
        'data-k-densite sur <section> : la densité vaut pour toute la présentation et se pose sur <html> (ADR 0019)',
      )
    },
    DELAI,
  )
})

describe('katalyx-doc : les avertissements des diapositives illustrées (#125)', () => {
  const tableau =
    '<table class="k-tableau"><thead><tr><th>Terme</th><th>Sens</th></tr></thead><tbody><tr><td>Commit</td><td>Une étape.</td></tr></tbody></table>'
  const diapo = (contenu = '<p>Une idée.</p>', modele = '') =>
    `<section class="k-page"${modele ? ` data-k-modele="${modele}"` : ''}><h2>Un titre court</h2>${contenu}</section>`

  it(
    'tableau-diapo : deux Tableaux en trois diapositives donnent un avertissement, sans refuser le rendu',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: [diapo(tableau), diapo(), diapo(tableau), diapo()].join('\n'),
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(true)
      expect(rendu.avertissements).toEqual([
        {
          regle: 'tableau-diapo',
          message:
            'les diapositives n° 1 à 3 portent 2 Tableaux, un au plus pour 3 diapositives à la suite conseillé : un lexique se met en Grille ou en liste de définitions, une comparaison en Comparaison',
          passage: { chemin: 'body > section:nth-of-type(3) > table' },
        },
      ])
    },
    DELAI,
  )

  it(
    'tableau-diapo : un Tableau toutes les trois diapositives n’en donne pas ; deux sur la même, si',
    async () => {
      const espaces = documentDEssai({
        format: 'presentation',
        corps: [diapo(tableau), diapo(), diapo(), diapo(tableau)].join('\n'),
      })
      expect((await rendre(espaces.chemin, { sortie: espaces.sortie })).avertissements).toEqual([])
      const meme = documentDEssai({
        format: 'presentation',
        corps: diapo(`${tableau}${tableau}`),
      })
      expect(
        (await rendre(meme.chemin, { sortie: meme.sortie })).avertissements.map((a) => a.message),
      ).toEqual([
        'la diapositive n° 1 porte 2 Tableaux, un au plus pour 3 diapositives à la suite conseillé : un lexique se met en Grille ou en liste de définitions, une comparaison en Comparaison',
      ])
    },
    DELAI,
  )

  it(
    'rangee-de-pictogrammes : plus d’un dessin sur une diapositive, illustrations et claviers ensemble',
    async () => {
      const illustration = '<div data-k-illustration="branches"></div>'
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        tete: '<style>.k-illustration, .k-clavier { width: 120px; }</style>',
        corps: [
          diapo(illustration),
          diapo(`<div class="k-grille">${illustration}${illustration}${illustration}</div>`),
          diapo('<div class="k-aplat"><div data-k-clavier="partage"></div></div>'),
          diapo(`<div class="k-aplat"><div data-k-clavier="partage"></div>${illustration}</div>`),
        ].join('\n'),
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(true)
      expect(rendu.avertissements).toEqual([
        {
          regle: 'rangee-de-pictogrammes',
          message:
            'la diapositive n° 2 porte 3 dessins (illustrations et claviers), un au plus : trois idées se disent par une seule illustration et des Étapes numérotées',
          passage: { chemin: 'body > section:nth-of-type(2)' },
        },
        {
          regle: 'rangee-de-pictogrammes',
          message:
            'la diapositive n° 4 porte 2 dessins (illustrations et claviers), un au plus : trois idées se disent par une seule illustration et des Étapes numérotées',
          passage: { chemin: 'body > section:nth-of-type(4)' },
        },
      ])
    },
    DELAI,
  )
})

describe('katalyx-doc : ce qui est à fond perdu ne déborde pas (#125)', () => {
  const sortant =
    '<svg data-k-fond-perdu aria-hidden="true" viewBox="0 0 10 10" style="position: absolute; right: -200px; bottom: -200px; width: 600px; height: 600px"><circle cx="5" cy="5" r="5"/></svg>'

  it(
    '3. un SVG data-k-fond-perdu qui sort de la page ne bloque pas le rendu',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: `<section class="k-page"><h2>Un titre</h2>${sortant}</section>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 3)).toEqual([])
      expect(rendu.ok).toBe(true)
    },
    DELAI,
  )

  it(
    '3. un texte dans un élément data-k-fond-perdu bloque : le marqueur n’abrite que des formes',
    async () => {
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps:
          '<section class="k-page"><h2>Un titre</h2><div data-k-fond-perdu id="abri">Un texte à l’abri</div></section>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(fautesDe(rendu, 3)).toEqual([
        expect.objectContaining({
          regle: 'page-fixe-debordee',
          message: expect.stringMatching(/data-k-fond-perdu porte du texte/),
        }),
      ])
    },
    DELAI,
  )

  it(
    '3. un paragraphe qui déborde bloque toujours, même à côté d’un élément à fond perdu',
    async () => {
      const long = Array.from(
        { length: 40 },
        () => '<p>Une ligne de trop sur cette diapositive.</p>',
      ).join('')
      const { chemin, sortie } = documentDEssai({
        format: 'presentation',
        corps: `<section class="k-page" id="trop">${sortant}${long}</section>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.ok).toBe(false)
      expect(fautesDe(rendu, 3)).toEqual([
        {
          regle: 'page-fixe-debordee',
          message: expect.stringMatching(
            /^la page fixe n° 1 \(section#trop\) déborde de \d+ px en bas : section#trop > p:nth-of-type\(\d+\) sort de la page, « Une ligne de trop sur cette diapositive\. »$/,
          ),
          passage: {
            chemin: expect.stringMatching(/^section#trop > p:nth-of-type\(\d+\)$/),
            extrait: 'Une ligne de trop sur cette diapositive.',
          },
        },
      ])
    },
    DELAI,
  )
})

describe('katalyx-doc : les vérifications ne se laissent pas tromper par le balisage', () => {
  it(
    '12. une expression interdite coupée par un élément en ligne',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: '<p>Commandez en <em>toute</em> simplicité.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 12)).toEqual([
        {
          regle: 'mots-creux',
          message:
            '« en toute simplicité » est dans la liste des mots interdits : body > p, « Commandez en toute simplicité. »',
          passage: { chemin: 'body > p', extrait: 'Commandez en toute simplicité.' },
        },
      ])
    },
    DELAI,
  )

  it(
    '9. une image role="img" qui a son alt',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<img role="img" alt="Le schéma" src="${PIXEL}">`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 9)).toEqual([])
    },
    DELAI,
  )
})

/** Les vérifications faites dans la page, avant l'impression. */
const AVANT = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12]

describe('katalyx-doc : le livrable précédent est conservé', () => {
  it(
    'un rendu refusé dans la page ou dans le PDF ne touche ni au HTML ni au PDF livrés',
    async () => {
      const { chemin, sortie } = documentDEssai({ corps: '<p>La première version.</p>' })
      const bon = await rendre(chemin, { sortie })
      expect(bon.ok).toBe(true)
      const livres = () => LIVRES.map((f) => [f, readFileSync(join(sortie, f)).toString('base64')])
      const avant = livres()

      writeFileSync(
        chemin,
        readFileSync(chemin, 'utf8').replace('<p>La première', '<p>[À compléter] La seconde'),
      )
      const refuseDansLaPage = await rendre(chemin, { sortie })
      expect(refuseDansLaPage.ok).toBe(false)
      expect(etats(refuseDansLaPage)[7]).toBe('non-lancee')
      expect(livres()).toEqual(avant)

      writeFileSync(
        chemin,
        readFileSync(chemin, 'utf8')
          .replace('</head>', '<style>@page { size: A5; }</style></head>')
          .replace('[À compléter] ', ''),
      )
      const refuseDansLePdf = await rendre(chemin, { sortie })
      expect(etats(refuseDansLePdf)[8]).toBe('echec')
      expect(livres()).toEqual(avant)
    },
    DELAI,
  )

  it(
    'un rendu refusé laisse un aperçu marqué, que le rendu juste suivant retire (#39)',
    async () => {
      const { chemin, sortie } = documentDEssai({ corps: '<p>[À compléter] La version.</p>' })
      const refuse = await rendre(chemin, { sortie })
      expect(refuse.ok).toBe(false)
      expect(refuse.html).toBeUndefined()
      expect(readdirSync(sortie)).toEqual(['apercu-refuse'])
      expect(readdirSync(join(sortie, 'apercu-refuse')).sort()).toEqual(LIVRES)
      expect(texteDuPdf(refuse.apercu?.pdf ?? '')).toContain('Aperçu refusé par katalyx-doc')
      expect(readFileSync(refuse.apercu?.html ?? '', 'utf8')).toContain('data-k-apercu-refuse')

      writeFileSync(chemin, readFileSync(chemin, 'utf8').replace('[À compléter] ', ''))
      const juste = await rendre(chemin, { sortie })
      expect(juste.ok).toBe(true)
      expect(readdirSync(sortie).sort()).toEqual(LIVRES)
      expect(texteDuPdf(juste.pdf ?? '')).not.toContain('Aperçu refusé')
    },
    DELAI,
  )
})

describe('katalyx-doc : les nombres et --corriger (#39)', () => {
  it(
    '11. un nombre écrit avec des espaces ordinaires, même coupé par un élément en ligne',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps: `<p>Soit 1 800\u00a0€ par mois.</p><p>Soit <strong>40</strong> % du total.</p>
<table><tr><td>12</td> <td>345</td></tr></table><p>En 2026 200 personnes, au 02 99 00 11 22.</p>`,
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 11).map((f) => f.message)).toEqual([
        'espace ordinaire dans « 1 800 », à remplacer par une espace insécable (U+00A0) : body > p:nth-of-type(1), « Soit 1 800\u00a0€ par mois. »'.replace(
          '\u00a0',
          ' ',
        ),
        'espace ordinaire dans « 40 % », à remplacer par une espace insécable (U+00A0) : body > p:nth-of-type(2), « Soit 40 % du total. »',
      ])
    },
    DELAI,
  )

  it(
    '11. une unité de temps sans espace insécable, et un jalon écrit avec des espaces (#87)',
    async () => {
      const { chemin, sortie } = documentDEssai({
        corps:
          '<p>Une séance de 4 h 30.</p><p>Comptez 2 jours.</p><p>Le bilan à J + 30.</p><p>À J+30, à 14:30.</p>',
      })
      const rendu = await rendre(chemin, { sortie })
      expect(fautesDe(rendu, 11).map((f) => [f.regle, f.message])).toEqual([
        [
          'typographie-francaise',
          'espace ordinaire dans « 4 h 30 », à remplacer par une espace insécable (U+00A0) : body > p:nth-of-type(1), « Une séance de 4 h 30. »',
        ],
        [
          'typographie-francaise',
          'espace ordinaire dans « 2 jours », à remplacer par une espace insécable (U+00A0) : body > p:nth-of-type(2), « Comptez 2 jours. »',
        ],
        [
          'typographie-francaise',
          'jalon « J + 30 » : il s’écrit sans espace, « J+30 » : body > p:nth-of-type(3), « Le bilan à J + 30. »',
        ],
      ])
    },
    DELAI,
  )

  it(
    '--corriger pose les espaces dans la source, puis rend le document',
    () => {
      const { chemin, dossier } = documentDEssai({
        corps: '<p>Combien ? De 1 800 € à 2 400 € : « en clair ».</p>',
      })
      const resultat = spawnSync(process.execPath, [BIN, chemin, '--corriger'], {
        encoding: 'utf8',
        cwd: dossier,
      })
      expect(resultat.stderr).toBe('')
      expect(resultat.status).toBe(0)
      expect(resultat.stdout).toContain('8 espaces insécables posées dans la source')
      expect(readFileSync(chemin, 'utf8')).toContain(
        '<p>Combien\u00a0? De 1\u00a0800\u00a0€ à 2\u00a0400\u00a0€\u00a0: «\u00a0en clair\u00a0».</p>',
      )
    },
    DELAI,
  )
})

describe('katalyx-doc : le contrat', () => {
  it('refuse une source que son propre aperçu remplacerait, sans y toucher', async () => {
    const { dossier } = documentDEssai({ corps: '<p>Juste.</p>' })
    const sortie = join(dossier, 'livrable')
    const source = join(sortie, 'apercu-refuse', 'note.html')
    mkdirSync(dirname(source), { recursive: true })
    writeFileSync(source, 'la source')
    const rendu = await rendre(source, { sortie, corriger: true })
    expect(rendu.erreur).toContain('l’aperçu d’un refus remplacerait la source')
    expect(readFileSync(source, 'utf8')).toBe('la source')
  })

  it(
    'refuse un document sans titre, avant toute vérification',
    async () => {
      const { chemin, sortie } = documentDEssai({ titre: null, corps: '<p>Sans titre.</p>' })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.erreur).toBe(
        'le document n’a pas de <title> : il donne le pied « titre · n / N » et le titre du PDF',
      )
      expect(rendu.verifications.every((v) => v.etat === 'non-lancee')).toBe(true)
      expect(existsSync(sortie)).toBe(false)
    },
    DELAI,
  )

  it(
    'refuse un format inconnu',
    async () => {
      const { chemin, sortie } = documentDEssai({ format: 'a3', corps: '<p>En A3.</p>' })
      const rendu = await rendre(chemin, { sortie })
      expect(rendu.erreur).toBe('data-k-format="a3" inconnu : les formats sont a4 et presentation')
    },
    DELAI,
  )
})

const BIN = join(import.meta.dirname, 'bin.ts')

describe('katalyx-doc : la commande', () => {
  it('sans document, donne son usage et sort en 2', () => {
    const resultat = spawnSync(process.execPath, [BIN], { encoding: 'utf8' })
    expect(resultat.status).toBe(2)
    expect(resultat.stderr).toContain('usage : katalyx-doc <document.html> [--sortie <dossier>]')
  })

  it(
    'sans pdffonts, s’arrête avec la commande d’installation',
    () => {
      const { chemin } = documentDEssai({ corps: '<p>Juste.</p>' })
      // Un PATH qui ne contient que Node : poppler n'y est pas.
      const resultat = spawnSync(process.execPath, [BIN, chemin], {
        encoding: 'utf8',
        env: { ...process.env, PATH: dirname(process.execPath) },
      })
      expect(resultat.status).toBe(1)
      expect(resultat.stderr).toContain('pdffonts et pdfinfo introuvables')
      expect(resultat.stderr).toContain('`sudo apt install poppler-utils`')
      expect(resultat.stderr).toContain('`brew install poppler`')
    },
    DELAI,
  )

  it(
    'rend un document et dit où sont le HTML et le PDF ; refuse un document faux et dit pourquoi',
    () => {
      const juste = documentDEssai({ corps: '<p>Juste.</p>' })
      const ok = spawnSync(process.execPath, [BIN, juste.chemin], {
        encoding: 'utf8',
        cwd: juste.dossier,
      })
      expect(ok.status).toBe(0)
      expect(ok.stdout).toContain('HTML : livrable/note.html')
      expect(ok.stdout).toContain('PDF  : livrable/note.pdf (1 page)')

      const faux = documentDEssai({ corps: '<p>Découvrez.</p>' })
      const refus = spawnSync(process.execPath, [BIN, faux.chemin], {
        encoding: 'utf8',
        cwd: faux.dossier,
      })
      expect(refus.status).toBe(1)
      expect(refus.stderr).toContain('✗ 12. mots interdits')
      expect(refus.stderr).toContain(
        '[mots-creux] « Découvrez » est dans la liste des mots interdits',
      )
      expect(refus.stderr).toContain('–  7. polices du PDF (pdffonts) : non lancée')
      expect(refus.stderr).toContain(
        'Rendu refusé : 1 vérification en échec. Le livrable précédent est conservé.',
      )
    },
    DELAI,
  )

  it(
    'compilée par tsc, comme au prepack, la commande publiée rend un document',
    () => {
      const paquet = join(import.meta.dirname, '..', '..')
      execFileSync(join(paquet, 'node_modules/.bin/tsc'), [
        '-p',
        join(paquet, 'tsconfig.build.json'),
      ])
      const juste = documentDEssai({ corps: '<p>Juste.</p>' })
      const ok = spawnSync(process.execPath, [join(paquet, 'dist/doc/bin.js'), juste.chemin], {
        encoding: 'utf8',
        cwd: juste.dossier,
      })
      expect(ok.stderr).toBe('')
      expect(ok.status).toBe(0)
      expect(ok.stdout).toContain('PDF  : livrable/note.pdf (1 page)')
    },
    DELAI,
  )
})

describe('katalyx-doc : les illustrations, le motif et le clavier, en présentation seulement (ADR 0019, 0020)', () => {
  for (const marqueur of [
    'data-k-illustration="branches"',
    'data-k-motif',
    'data-k-clavier="partage"',
  ]) {
    it(
      `un ${marqueur.split('=')[0]} dans un document A4 refuse le rendu`,
      async () => {
        const { chemin, sortie } = documentDEssai({
          corps: `<p>Un texte.</p><div ${marqueur}></div>`,
        })
        const rendu = await rendre(chemin, { sortie })
        expect(rendu.ok).toBe(false)
        expect(rendu.erreur).toMatch(/réservés? aux présentations/)
      },
      DELAI,
    )
  }
})
