// PROTOTYPE jetable. Quatre directions, six sujets, dans un carré de 400.
// Rôles : m masse, c clair, t ton (Pierre), g gris foncé, a accent, b accent foncé, k encre fixe (sur l'orange), f fond.
const P = (c, d, x = '') => `<path class="${c}" d="${d}" ${x}/>`
const R = (c, x, y, w, h, r = 0, e = '') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''} ${e}/>`
const C = (c, x, y, r, e = '') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}" ${e}/>`
const S = (c, d, w, e = '') => `<path class="s-${c}" d="${d}" stroke-width="${w}" ${e}/>`
const G = (t, s) => `<g transform="${t}">${s}</g>`
const D = (w) => `stroke-width="${w}" data-d=""` // détour : un filet du fond autour d'une forme
const coche = (c, x, y, s, w) => S(c, `M${x - s} ${y}l${s * 0.72} ${s * 0.72} ${s * 1.28} ${-s * 1.5}`, w)
const bulle = (c, x, y, w, h, tx, th, e = '', sens = 1) =>
  P(c, sens > 0 ? `M${x} ${y}h${w}v${h}H${x + tx + th}L${x + tx} ${y + h + th}V${y + h}H${x}z` : `M${x} ${y}h${w}v${h}H${x + tx}V${y + h + th}L${x + tx - th} ${y + h}H${x}z`, e)
const ruban = (c, pts, ws) => { // un chemin qui s'amincit, joints en biseau
  const n = pts.length, l = [], r = []
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[Math.min(n - 1, i + 1)]
    const u = (p, q) => { const h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / h, (q[1] - p[1]) / h] }
    const v1 = i ? u(a, b) : u(b, d), v2 = i < n - 1 ? u(b, d) : v1
    let nx = -(v1[1] + v2[1]), ny = v1[0] + v2[0]; const h = Math.hypot(nx, ny) || 1; nx /= h; ny /= h
    const k = ws[i] / 2 / Math.max(0.35, nx * -v1[1] + ny * v1[0])
    l.push([b[0] + nx * k, b[1] + ny * k]); r.unshift([b[0] - nx * k, b[1] - ny * k])
  }
  return P(c, 'M' + [...l, ...r].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'z')
}

/* ── A · Découpe : de grandes masses de papier découpé, à fond perdu dans le Disque ── */
const A = {
  'trois-conversations': 
    bulle('t', 176, 142, 260, 112, 150, 52, '', -1) + S('k', 'M222 198h84M282 166l34 32-34 32', 18) +
    bulle('m', 18, 52, 226, 112, 62, 52, D(12)) + S('c', 'M84 92V80h16M146 80h16v12M162 124v12h-16M100 136H84v-12', 10) + R('a', 110, 95, 26, 26) +
    bulle('a', 52, 244, 210, 104, 56, 60, D(12)) + coche('k', 153, 298, 34, 19),
  branches: 
    S('t', 'M96 222L159 322H430', 44) + S('a', 'M22 222L88 117H252L318 222', 44) + S('m', 'M-20 222H420', 44) +
    C('c', 128, 117, 11) + C('c', 212, 117, 11) + C('c', 212, 322, 11) + C('c', 290, 322, 11) + C('c', 158, 222, 11) + C('c', 232, 222, 11) +
    C('m', 322, 222, 46, D(12)) + C('a', 322, 222, 20),
  tests:
    G('rotate(-7 200 200)', R('t', 96, 62, 226, 400) + R('m', 74, 44, 226, 400) + R('a', 140, 26, 94, 36) +
      [112, 196].map((y) => R('c', 102, y, 54, 54) + coche('m', 129, y + 29, 16, 11) + R('c', 176, y + 10, 96, 12) + R('g', 176, y + 32, 66, 12)).join('') +
      R('c', 102, 280, 54, 54) + R('c', 176, 290, 96, 12) + R('g', 176, 312, 50, 12)) +
    G('translate(142 316) rotate(32.2)', P('c', 'M0 0L-25-54H25z', D(12)) + P('a', 'M-25-54H25V-360H-25z', D(12)) + P('c', 'M0 0L-25-54-8-62 8-54 25-54z') + P('k', 'M0 0L-10-22H10z') + R('b', 8, -360, 17, 306)),
  'chef-de-produit':
    P('t', 'M300 196L470 420H150z') + P('m', 'M196 172L352 420H-40z') +
    ruban('c', [[150, 410], [236, 330], [128, 282], [212, 240], [192, 176]], [50, 36, 25, 16, 6]) +
    R('m', 190, 34, 12, 150) + P('a', 'M202 34H336L306 76 336 118H202z'),
  'sans-filet': 
    P('m', 'M-10 150H112L-50 410H-10z') + P('m', 'M410 150H288L450 410z') +
    R('t', 20, 84, 66, 66) + R('m', 310, 84, 66, 66) +
    S('m', 'M108 154C146 156 158 178 152 216', 9) + S('m', 'M292 154C262 158 250 172 254 196', 9) +
    R('t', 172, 120, 13, 112) + R('t', 196, 74, 13, 142) + R('t', 220, 138, 13, 84) +
    G('translate(202 300) rotate(24)', R('a', -50, -50, 100, 100)),
  'demande-verifiee': 
    R('t', 150, 92, 206, 340) + R('m', 150, 92, 206, 46) + R('f', 176, 206, 154, 72) + R('m', 176, 294, 71, 80) + R('f', 259, 294, 71, 80) +
    bulle('m', 20, 62, 208, 120, 54, 60, D(12)) + R('c', 50, 88, 124, 14) + R('c', 50, 115, 46, 14) + R('a', 106, 115, 98, 14) + R('c', 50, 142, 88, 14) +
    C('a', 326, 196, 54, D(12)) + coche('k', 326, 200, 26, 16),
}

/* ── B · Signe : disque, carré, quart de rond, sur une grille ── */
const goutte = (c, x, y, s, coin) => { const r = s / 2, k = (i) => (i === coin ? 0 : r)
  const [a, b, d, e] = [0, 1, 2, 3].map(k)
  return P(c, `M${x + a} ${y}H${x + s - b}${b ? `a${b} ${b} 0 0 1 ${b} ${b}` : ''}V${y + s - d}${d ? `a${d} ${d} 0 0 1 ${-d} ${d}` : ''}H${x + e}${e ? `a${e} ${e} 0 0 1 ${-e} ${-e}` : ''}V${y + a}${a ? `a${a} ${a} 0 0 1 ${a} ${-a}` : ''}z`) }
const B = {
  'trois-conversations':
    goutte('m', 40, 40, 156, 3) + goutte('t', 204, 40, 156, 2) + goutte('a', 204, 204, 156, 2) +
    C('c', 118, 118, 34) + R('k', 248, 102, 68, 32) + coche('k', 282, 288, 32, 24) + R('m', 40, 324, 36, 36) + R('m', 88, 324, 36, 36) + R('m', 136, 324, 36, 36),
  branches: 
    S('a', 'M200 78A82 82 0 0 1 200 242', 50) + S('t', 'M200 166A82 82 0 0 0 200 330', 50) + R('m', 174, 20, 52, 360) +
    C('c', 200, 242, 13) + C('c', 200, 330, 13) + C('m', 200, 78, 42, D(12)) + C('c', 200, 78, 16),
  tests:
    [0, 1, 2].map((i) => [0, 1, 2].map((j) => R(i === 2 && j === 2 ? 'a' : 't', 40 + i * 112, 40 + j * 112, 96, 96)).join('')).join('') +
    S('f', 'M58 190L150 282 316 64', 92) + S('m', 'M66 198L150 282 308 74', 64),
  'chef-de-produit': 
    P('t', 'M40 360V332a52 52 0 0 1 52-52H142V360z') + P('t', 'M150 360V272a52 52 0 0 1 52-52H252V360z') + P('m', 'M260 360V212a52 52 0 0 1 52-52H360V360z') +
    R('m', 342, 24, 18, 150) + P('a', 'M342 24V136L206 80z'),
  'sans-filet':
    P('m', 'M40 40H150A110 110 0 0 1 40 150z') + P('m', 'M360 40H250A110 110 0 0 0 360 150z') + S('m', 'M150 48H250', 16) +
    G('translate(200 214) rotate(32.2)', R('a', -52, -52, 104, 104)) +
    P('t', 'M40 360V250A110 110 0 0 1 150 360z') + P('t', 'M360 360V250A110 110 0 0 0 250 360z'),
  'demande-verifiee':
    R('t', 168, 168, 192, 192) + goutte('m', 40, 40, 208, 3) + C('a', 248, 208, 76, D(14)) + coche('k', 248, 212, 36, 22) + R('c', 88, 104, 112, 20) + R('c', 88, 140, 64, 20) + R('m', 292, 320, 68, 40),
}

/* ── C · Volume : des blocs en perspective isométrique, posés sur un socle d'encre ── */
let ech = 1, ox = 200, oy = 200
const I = (x, y, z) => [(ox + (x - y) * 0.866 * ech).toFixed(1), (oy + ((x + y) * 0.5 - z) * ech).toFixed(1)].join(' ')
const Q = (c, ...p) => P(c, `M${p.map((q) => I(...q)).join('L')}z`)
const TONS = { papier: ['c', 't', 'g'], pierre: ['t', 'g', 'k2'], orange: ['a', 'b', 'k2'], encre: ['k2', 'g', 'k3'] }
const boite = (ton, x, y, z, w, d, h) => { const [s, g, r] = TONS[ton]
  return Q(s, [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]) + Q(g, [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]) + Q(r, [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]) }
const plaque = (face, cote, dessus, pts, x0, y0, z0, e) => { let s = ''
  const n = pts.length, faces = []
  for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % n]; const nx = -(d - b), nz = c - a // sens horaire dans (x,z)
    if (nx > 0.01 || nz > 0.01) faces.push([a + c, Q(nz > Math.abs(nx) ? dessus : cote, [x0 + a, y0, z0 + b], [x0 + c, y0, z0 + d], [x0 + c, y0 + e, z0 + d], [x0 + a, y0 + e, z0 + b])]) }
  s += faces.sort((p, q) => p[0] - q[0]).map((f) => f[1]).join('')
  return s + Q(face, ...pts.map(([a, b]) => [x0 + a, y0 + e, z0 + b])) }
const surFace = (c, pts, x0, y, z0, w) => S(c, 'M' + pts.map(([a, b]) => I(x0 + a, y, z0 + b)).join('L'), w * ech)
const surDessus = (c, pts, z, w) => S(c, 'M' + pts.map(([a, b]) => I(a, b, z)).join('L'), w * ech)
const ell = (c, x, y, z, r) => { const [a, b] = I(x, y, z).split(' '); return `<ellipse class="${c}" cx="${a}" cy="${b}" rx="${(r * 1.2247 * ech).toFixed(1)}" ry="${(r * 0.7071 * ech).toFixed(1)}"/>` }
const cyl = (d, k, x, y, z, r, h) => { const [a, b] = I(x, y, z).split(' ').map(Number), rx = r * 1.2247 * ech, H = h * ech; return ell(k, x, y, z, r) + R(k, (a - rx).toFixed(1), (b - H).toFixed(1), (2 * rx).toFixed(1), H.toFixed(1)) + ell(d, x, y, z + h, r) }
const BULLE = (w, h) => [[0, 0], [0, h], [w, h], [w, 0], [58, 0], [26, -26], [26, 0]]
const scene = (e, x, y, f) => { ech = e; ox = x; oy = y; return f() }
const Cc = {
  'trois-conversations': scene(1.0, 232, 128, () =>
    boite('encre', -6, -6, 0, 166, 270, 16) +
    plaque('t', 'k2', 'g', BULLE(140, 74), 6, 14, 42, 16) + surFace('m', [[82, 56], [70, 56], [70, 42]], 6, 30, 42, 8) + surFace('m', [[108, 56], [120, 56], [120, 42]], 6, 30, 42, 8) + surFace('m', [[82, 18], [70, 18], [70, 30]], 6, 30, 42, 8) + surFace('m', [[108, 18], [120, 18], [120, 30]], 6, 30, 42, 8) +
    plaque('g', 'k2', 't', BULLE(140, 74), 6, 112, 42, 16) + surFace('w', [[62, 37], [118, 37]], 6, 128, 42, 11) + surFace('w', [[100, 57], [120, 37], [100, 17]], 6, 128, 42, 11) +
    plaque('a', 'b', 'b', BULLE(140, 74), 6, 210, 42, 16) + surFace('k', [[46, 38], [64, 20], [100, 56]], 6, 226, 42, 13)),
  branches: scene(1.1, 184, 112, () =>
    boite('encre', 0, 0, 0, 236, 200, 18) +
    boite('orange', 44, 30, 18, 28, 112, 18) + boite('orange', 44, 30, 18, 150, 28, 18) + boite('orange', 166, 30, 18, 28, 112, 18) +
    boite('papier', 0, 140, 18, 236, 30, 18) +
    cyl('k2', 'g', 119, 44, 36, 9, 5) + cyl('k2', 'g', 24, 155, 36, 9, 5) + cyl('k2', 'g', 110, 155, 36, 9, 5) +
    cyl('a', 'b', 180, 155, 36, 21, 34)),
  tests: scene(1.12, 214, 104, () =>
    boite('encre', 0, 0, 0, 200, 232, 30) +
    [22, 90].map((y) => boite('papier', 22, y, 30, 50, 50, 10) + surDessus('m', [[32, y + 24], [43, y + 37], [62, y + 11]], 40, 9) + boite('pierre', 92, y + 8, 30, 88, 14, 10) + boite('pierre', 92, y + 31, 30, 56, 14, 10)).join('') +
    boite('pierre', 92, 166, 30, 88, 14, 10) + boite('pierre', 92, 189, 30, 56, 14, 10) + boite('orange', 22, 158, 30, 50, 50, 34)),
  'chef-de-produit': scene(1.0, 190, 210, () =>
    boite('encre', -10, -10, -18, 222, 190, 18) +
    boite('pierre', 0, 0, 0, 50, 170, 132) +
    boite('pierre', 50, 0, 0, 50, 170, 99) + boite('pierre', 100, 0, 0, 50, 170, 66) + boite('pierre', 150, 0, 0, 50, 170, 33) +
    cyl('k2', 'k2', 25, 84, 132, 10, 4) + plaque('m', 'm', 'm', [[0, 0], [0, 118], [7, 118], [7, 0]], 21, 80, 134, 7) +
    plaque('a', 'b', 'b', [[0, 0], [0, 58], [92, 58], [72, 29], [92, 0]], 28, 78, 194, 10)),
  'sans-filet': scene(1.12, 176, 138, () => { let s = ''
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const z = i * 30 - 84
      if (i === 3 && j === 2) continue
      s += i % 2 ? boite(i === 3 && j === 1 ? 'papier' : 'papier', j * 40, 0, z, 38, 118, 28) : boite('pierre', 0, j * 40, z, 118, 38, 28) }
    return s + G('translate(322 292) rotate(38)', (() => { const o = [ox, oy]; ox = 0; oy = -10; const r = boite('orange', -19, -50, -14, 38, 100, 28); [ox, oy] = o; return r })()) + S('t', 'M300 140V196M330 128V214M360 150V200', 9) }),
  'demande-verifiee': scene(1.08, 196, 176, () =>
    boite('encre', 0, 0, 0, 214, 206, 18) +
    plaque('t', 'k2', 'g', BULLE(176, 108), 10, 22, 44, 18) + surFace('m', [[22, 84], [150, 84]], 10, 40, 44, 12) + surFace('m', [[22, 56], [70, 56]], 10, 40, 44, 12) + surFace('a', [[84, 56], [154, 56]], 10, 40, 44, 12) +
    boite('papier', 104, 96, 18, 86, 86, 72) + surFace('k', [[18, 34], [36, 16], [68, 56]], 104, 182, 18, 15) + boite('orange', 104, 96, 90, 86, 86, 18)),
}

/* ── D · Mains : ce que fait la personne, en silhouettes ── */
const d5 = D(7)
const bras = (x = 104) => R('m', 20, -48, 110, 96) + R('a', x, -62, 30, 124, 0, d5) + R('t', x + 30, -72, 400, 144)
const poing = (devant = '') => R('m', -6, -78, 92, 156, 34) + bras() + devant +
  [0, 1, 2, 3].map((i) => R('m', -62 + [6, 0, 3, 14][i], -78 + i * 39, 108 - [6, 0, 3, 14][i], 39, 19.5, d5)).join('') +
  G('translate(44 -66) rotate(-158)', R('m', -14, -20, 92, 38, 19, d5))
const index = () => R('m', -30, -74, 124, 148, 34) + bras() +
  [1, 2, 3].map((i) => R('m', -50 + i * 5, -74 + i * 38, 84 - i * 4, 38, 19, d5)).join('') + R('m', -168, -76, 214, 40, 20, d5) +
  G('translate(44 -52) rotate(-196)', R('m', -12, -20, 92, 38, 19, d5))
const ouverte = () => bras(96) + [[-22, 118, -50], [-8, 138, -22], [6, 132, 8], [22, 104, 38]].map(([r, l, y]) => G(`translate(10 ${y}) rotate(${r})`, R('m', -l, -18, l + 30, 36, 18, d5))).join('') +
  R('m', -20, -66, 110, 132, 40) + G('translate(40 -46) rotate(62)', R('m', -96, -19, 120, 38, 19, d5))
const carte = (c, b, g, r) => G(`translate(200 318) rotate(${r})`, P(c, 'M-66-274H66V-90H-66z', d5) + bulle(b, -48, -256, 96, 70, 18, 22) + g)
const Dd = {
  'trois-conversations': 
    carte('t', 'm', S('c', 'M-26-230V-242H-14M14-242H26V-230M26-212V-200H14M-14-200H-26V-212', 8), -33) + carte('a', 'k', S('w', 'M-28-221H22M4-241L24-221 4-201', 10), 0) + carte('m', 'c', coche('m', -1, -218, 22, 12), 33) +
    G('translate(200 280) rotate(90)', poing()),
  branches: G('translate(212 226) rotate(90)', poing(G('rotate(-90) translate(-212 -226)', S('a', 'M-10-60L150 210H250', 40) + S('m', 'M-10 252H410', 40) + S('a', 'M200 210H410', 40)))),
  tests: 
    [62, 146, 230].map((y, i) => (i < 2 ? R('m', 62, y, 64, 64) + coche('c', 94, y + 34, 20, 13) : R('a', 62, y, 64, 64)) + R('m', 148, y + 12, [166, 140, 0][i], 15) + R('t', 148, y + 40, [120, 176, 0][i], 15)).join('') +
    G('translate(262 348) rotate(12)', index()),
  'chef-de-produit': G('translate(150 262) rotate(18)', poing(R('m', -14, -236, 16, 420) + P('a', 'M2-236H156L124-186 156-136H2z'))),
  'sans-filet': 
    G('translate(206 132) rotate(-16)', poing(S('m', 'M-10-100V96', 11) + S('a', '', 0))) + S('m', 'M223 206C232 236 214 246 224 272', 9) +
    G('translate(128 306) rotate(-24)', S('m', 'M0-50C4-74-14-84-4-106', 9) + R('a', -54, -54, 108, 108)) + R('t', 78, 150, 13, 74) + R('t', 54, 186, 13, 48),
  'demande-verifiee': 
    bulle('m', 14, 52, 250, 130, 44, 60) + R('c', 42, 78, 112, 15) + R('c', 42, 108, 60, 15) + R('c', 42, 138, 88, 15) +
    G('translate(182 288) rotate(32.2)', poing(R('m', -15, -130, 30, 236, 0, d5))) +
    C('a', 250, 134, 78, D(50)) + '<circle class="s-m" cx="250" cy="134" r="80" stroke-width="22"/>' + coche('k', 250, 140, 38, 21),
}
export const DIRECTIONS = {
  a: { nom: 'Découpe', taille: 100, dessins: A }, b: { nom: 'Signe', taille: 76, dessins: B },
  c: { nom: 'Volume', taille: 84, dessins: Cc }, d: { nom: 'Mains', taille: 100, dessins: Dd },
}
export const SUJETS = ['trois-conversations', 'branches', 'tests', 'chef-de-produit', 'sans-filet', 'demande-verifiee']
