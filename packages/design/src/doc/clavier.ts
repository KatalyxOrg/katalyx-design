// Le dessin du Clavier (#134, ADR 0020) : un clavier en projection isométrique, dont les touches
// disent qui fait le travail. Un seul dessin, à trois parts : il montre une donnée, et n'ouvre pas
// de famille d'illustrations en volume. La feuille `k-clavier.css` donne les teintes.

/** À qui est une touche ; la touche Entrée est toujours la validation du client. */
export type Touche = 'equipes' | 'katalyx' | 'validation'

/** La hauteur de chaque touche, en largeurs de touche : elle double la couleur. */
const HAUTEURS: Record<Touche, number> = { equipes: 0.5, katalyx: 0.16, validation: 0.95 }

/** La largeur des touches de chaque rang, du fond vers l'avant ; chaque rang en fait 15. */
const RANGS = [
  [...Array<number>(13).fill(1), 2],
  [1.5, ...Array<number>(12).fill(1), 1.5],
  [1.75, ...Array<number>(11).fill(1), 2.25],
  [2.25, ...Array<number>(10).fill(1), 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]
const LARGEUR = 15
const RANG_D_ENTREE = 2
/** Le bord du socle autour des touches, son épaisseur, et le jour entre deux touches. */
const BORD = 0.3
const EPAISSEUR = 0.45
const JOUR = 0.07

/** Une largeur de touche, en unités du dessin, et les deux axes de la projection. */
const UNITE = 46
const AXE_X = [0.866, -0.5] as const
const AXE_Y = [0.866, 0.5] as const

type Point = readonly [number, number]
const point = (x: number, y: number, z: number): Point => [
  (x * AXE_X[0] + y * AXE_Y[0]) * UNITE,
  (x * AXE_X[1] + y * AXE_Y[1] - z) * UNITE,
]

const face = (nom: 'gauche' | 'droite' | 'dessus', points: Point[]) =>
  `<path class="k-clavier__face k-clavier__face--${nom}" d="M${points
    .map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`)
    .join('L')}Z"/>`

/** Un bloc posé de `z0` à `z1`, par ses trois faces visibles, le dessus en dernier. */
function bloc(
  classe: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z0: number,
  z1: number,
) {
  const faces = [
    face('gauche', [point(x0, y0, z1), point(x0, y1, z1), point(x0, y1, z0), point(x0, y0, z0)]),
    face('droite', [point(x0, y1, z1), point(x1, y1, z1), point(x1, y1, z0), point(x0, y1, z0)]),
    face('dessus', [point(x0, y0, z1), point(x1, y0, z1), point(x1, y1, z1), point(x0, y1, z1)]),
  ]
  return `<g class="${classe}">${faces.join('')}</g>`
}

/** Le cadre du dessin, le même pour toutes les parts : le socle, et la hauteur des touches. */
const CADRE = (() => {
  const [bas, haut, gauche, droite] = [
    point(-BORD, RANGS.length + BORD, -EPAISSEUR)[1],
    point(LARGEUR + BORD, -BORD, 0.6)[1],
    point(-BORD, -BORD, 0)[0],
    point(LARGEUR + BORD, RANGS.length + BORD, 0)[0],
  ]
  return [gauche - 2, haut - 2, droite - gauche + 4, bas - haut + 4].map(Math.round).join(' ')
})()

/**
 * Le clavier dont les équipes du client tiennent la `part` gauche, de 0 à 1 sur la largeur : son
 * cadre, ses formes, et les touches présentes, dans l'ordre de la légende.
 */
export function dessinerLeClavier(part: number): {
  viewBox: string
  formes: string
  touches: Touche[]
} {
  const touches = RANGS.flatMap((rang, y) => {
    let x = 0
    const duRang = rang.map((largeur, i) => {
      const touche: Touche =
        y === RANG_D_ENTREE && i === rang.length - 1
          ? 'validation'
          : x + largeur / 2 < LARGEUR * part
            ? 'equipes'
            : 'katalyx'
      const posee = { x, y, largeur, touche }
      x += largeur
      return posee
    })
    // Du fond vers l'avant : les rangs de haut en bas, chaque rang de droite à gauche.
    return duRang.reverse()
  })
  const socle = bloc(
    'k-clavier__socle',
    -BORD,
    -BORD,
    LARGEUR + BORD,
    RANGS.length + BORD,
    -EPAISSEUR,
    0,
  )
  const formes = touches.map(({ x, y, largeur, touche }) =>
    bloc(
      `k-clavier__touche k-clavier__touche--${touche}`,
      x + JOUR,
      y + JOUR,
      x + largeur - JOUR,
      y + 1 - JOUR,
      0,
      HAUTEURS[touche],
    ),
  )
  return {
    viewBox: CADRE,
    formes: [socle, ...formes].join(''),
    touches: (['equipes', 'katalyx', 'validation'] as const).filter((t) =>
      touches.some(({ touche }) => touche === t),
    ),
  }
}
