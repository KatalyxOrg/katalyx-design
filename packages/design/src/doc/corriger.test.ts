// Les espaces insécables posées par `--corriger` (#39) : la source garde tout le reste à l'octet.
import { describe, expect, it } from 'vitest'
import { corrigerLesEspaces } from './corriger.ts'

const _ = ' '
const page = (corps: string, lang = 'fr') => `<html lang="${lang}"><body>${corps}</body></html>`
const corriger = (corps: string) => corrigerLesEspaces(page(corps)).html

describe('corrigerLesEspaces', () => {
  it.each([
    [
      'une espace ordinaire avant la ponctuation',
      '<p>Quoi ? Oui !</p>',
      `<p>Quoi${_}? Oui${_}!</p>`,
    ],
    ['une espace qui manque', '<p>Quoi? Ceci: cela</p>', `<p>Quoi${_}? Ceci${_}: cela</p>`],
    ['les guillemets', '<p>Un «mot» et « deux »</p>', `<p>Un «${_}mot${_}» et «${_}deux${_}»</p>`],
    ['un retour à la ligne dans la source', '<p>Quoi\n   ?</p>', `<p>Quoi${_}?</p>`],
    [
      'un élément en ligne',
      '<p><b>Note</b> : <b>1 800</b> €</p>',
      `<p><b>Note</b>${_}: <b>1${_}800</b>${_}€</p>`,
    ],
    [
      'les milliers et les unités',
      '<p>12 500 000 €, 40 %, 3 k€</p>',
      `<p>12${_}500${_}000${_}€, 40${_}%, 3${_}k€</p>`,
    ],
    [
      'une ponctuation après du code',
      '<p><code>pnpm</code> : oui</p>',
      `<p><code>pnpm</code>${_}: oui</p>`,
    ],
    [
      'un texte de SVG',
      '<svg><text><tspan>1</tspan> 800 €</text></svg>',
      `<svg><text><tspan>1</tspan>${_}800${_}€</text></svg>`,
    ],
    [
      'des balises qui sont du texte',
      '<textarea>Le <code>prix ?</textarea>',
      `<textarea>Le <code>prix${_}?</textarea>`,
    ],
    [
      'une langue en entités',
      '<div lang="en"><p lang="&#102;&#114;">Quoi ?</p></div>',
      `<div lang="en"><p lang="&#102;&#114;">Quoi${_}?</p></div>`,
    ],
    [
      'un lang cité dans un autre attribut',
      `<p title='lang="en"'>Quoi ?</p>`,
      `<p title='lang="en"'>Quoi${_}?</p>`,
    ],
    [
      'des paragraphes à fermeture implicite',
      '<p lang="en">Why ?<p>Quoi ?',
      `<p lang="en">Why ?<p>Quoi${_}?`,
    ],
    ['une entité', '<p>A &amp; B ; 5 &euro;</p>', `<p>A &amp; B${_}; 5${_}&euro;</p>`],
    // Les unités de temps (#87) : en lettres comme en symbole, et les deux espaces d'une heure.
    [
      'une heure et ses minutes',
      '<p>Une séance de 4 h 30.</p>',
      `<p>Une séance de 4${_}h${_}30.</p>`,
    ],
    [
      'les durées en lettres',
      '<p>2 jours, 30 minutes, 90 j, 3 semaines, 6 mois, 1 an, 2 heures, 45 min, 10 s</p>',
      `<p>2${_}jours, 30${_}minutes, 90${_}j, 3${_}semaines, 6${_}mois, 1${_}an, 2${_}heures, 45${_}min, 10${_}s</p>`,
    ],
    [
      'une heure dont une espace est déjà insécable',
      `<p>À 9${_}h 50.</p>`,
      `<p>À 9${_}h${_}50.</p>`,
    ],
    [
      'une durée collée à l’élément en ligne qui la suit',
      '<li><span>9 h 00, 20 min</span><span>Accueil</span></li>',
      `<li><span>9${_}h${_}00, 20${_}min</span><span>Accueil</span></li>`,
    ],
    [
      'une unité coupée par un élément en ligne',
      '<p>Comptez 2 se<em>maines</em>.</p>',
      `<p>Comptez 2${_}se<em>maines</em>.</p>`,
    ],
    ['un jalon écrit avec des espaces', '<p>Le bilan à J + 30.</p>', '<p>Le bilan à J+30.</p>'],
  ])('%s', (_nom, avant, apres) => {
    expect(corriger(avant)).toBe(page(apres))
  })

  it.each([
    ['une espace déjà insécable', `<p>Quoi${_}? Non&nbsp;! 1&#160;800&#xA0;€</p>`],
    ['une heure et une adresse', '<p>À 14:30 sur https://katalyx.fr/?a=1</p>'],
    [
      'le code, les scripts et les styles',
      '<pre>a ? b : c</pre><code>x: 1 800</code><script>if (a < b) c ? d : e</script><style>a { b: c }</style>',
    ],
    [
      'les attributs et les commentaires',
      '<p title="Quoi ?" style="color: red">Oui</p><!-- quoi ? -->',
    ],
    ['un script écrit comme une balise vide', '<script/>const m = "Prix ?";</script>'],
    [
      'une autre langue, malgré un lang cité dans un attribut',
      `<p title='lang="fr"' lang="en">Why ? 1 800 €</p>`,
    ],
    [
      'des entités longues',
      '<p>Prix&NonBreakingSpace;&excl; «&NonBreakingSpace;a&NonBreakingSpace;»</p>',
    ],
    ['un CDATA, que la source ne redonne pas', '<svg><text><![CDATA[Prix ?]]></text></svg>'],
    ['une autre langue', '<p lang="en">Why ? 1 800</p>'],
    ['deux cellules voisines', '<td>12</td> <td>345</td>'],
    ['un numéro de téléphone et une année', '<p>02 99 00 11 22, en 2026 200 personnes</p>'],
    [
      'un jalon, une heure en deux-points et des mots qui commencent comme une unité',
      '<p>À J+30, à 14:30, les 3 hôtels et 2 ansibles, 4 mois-hommes.</p>',
    ],
    ['un mot balisé qui commence comme une unité', '<p>Les 2 <em>h</em>ôtels de la ville.</p>'],
    ['une durée en code ou dans une autre langue', '<code>sleep 2 s</code><p lang="en">2 h 30</p>'],
  ])('ne touche pas à %s', (_nom, corps) => {
    expect(corrigerLesEspaces(page(corps))).toEqual({ html: page(corps), nombre: 0 })
  })

  it('ne corrige rien dans un document qui n’est pas en français', () => {
    const html = page('<p>Why ?</p>', 'en')
    expect(corrigerLesEspaces(html)).toEqual({ html, nombre: 0 })
  })

  it('ne corrige plus rien au second passage', () => {
    const { html, nombre } = corrigerLesEspaces(page('<p>Quoi ? « 1 800 € »: oui</p>'))
    expect(nombre).toBe(6)
    expect(corrigerLesEspaces(html)).toEqual({ html, nombre: 0 })
  })
})
