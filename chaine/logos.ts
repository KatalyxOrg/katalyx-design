// Les logos déclinés (récit 26, ADR 0014), produits depuis les SVG de la charte rangés dans
// `assets/logos/` : leurs couleurs ne changent pas (le logo est une Signature). Chaque SVG décliné
// a des identifiants internes préfixés par son nom, pour que deux logos posés dans la même page ne
// partagent pas un `clipPath`. Le PNG des e-mails (ADR 0012) est rendu par resvg sur le papier,
// opaque, pour rester lisible quand un client de messagerie inverse les couleurs.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { Resvg } from '@resvg/resvg-js'

/** Le papier du Socle (`couleur.neutre.0`), fond opaque du PNG des e-mails. */
const PAPIER = '#fdfcfc'
/** La largeur du PNG : affiché à 160 px dans l'e-mail, au-dessus du minimum de 140 px, en @2x. */
const LARGEUR_EMAIL = 320

function prefixerIdentifiants(svg: string, prefixe: string): string {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] as string)
  return ids.reduce(
    (texte, id) =>
      texte
        .replaceAll(`id="${id}"`, `id="${prefixe}-${id}"`)
        .replaceAll(`url(#${id})`, `url(#${prefixe}-${id})`)
        .replaceAll(`href="#${id}"`, `href="#${prefixe}-${id}"`),
    svg,
  )
}

/** Un PNG RVB sans transparence (type de couleur 2), encodé ici pour que la sortie soit stable. */
function pngRvb(largeur: number, hauteur: number, rvba: Uint8Array): Uint8Array {
  const lignes = Buffer.alloc((largeur * 3 + 1) * hauteur)
  for (let y = 0; y < hauteur; y++)
    for (let x = 0; x < largeur; x++)
      for (let c = 0; c < 3; c++)
        lignes[y * (largeur * 3 + 1) + 1 + x * 3 + c] = rvba[(y * largeur + x) * 4 + c] as number
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })
  const crc = (b: Buffer) => {
    let c = 0xffffffff
    for (const o of b) c = (crcTable[(c ^ o) & 0xff] as number) ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const bloc = (type: string, donnees: Buffer) => {
    const corps = Buffer.concat([Buffer.from(type, 'ascii'), donnees])
    const longueur = Buffer.alloc(4)
    longueur.writeUInt32BE(donnees.length)
    const somme = Buffer.alloc(4)
    somme.writeUInt32BE(crc(corps))
    return Buffer.concat([longueur, corps, somme])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(largeur, 0)
  ihdr.writeUInt32BE(hauteur, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc('IHDR', ihdr),
    bloc('IDAT', deflateSync(lignes, { level: 9 })),
    bloc('IEND', Buffer.alloc(0)),
  ])
}

/** Les logos déclinés, par chemin dans le paquet ; rien si `assets/logos/` n'existe pas. */
export function logosDeclines(dossierSources: string): Map<string, string | Uint8Array> {
  const sorties = new Map<string, string | Uint8Array>()
  let fichiers: string[]
  try {
    fichiers = readdirSync(dossierSources).filter((f) => f.endsWith('.svg'))
  } catch {
    return sorties
  }
  for (const fichier of fichiers.sort()) {
    const svg = readFileSync(join(dossierSources, fichier), 'utf8')
    sorties.set(`logos/${fichier}`, prefixerIdentifiants(svg, `k-${fichier.replace(/\.svg$/, '')}`))
  }
  if (fichiers.includes('logo-noir.svg')) {
    const rendu = new Resvg(readFileSync(join(dossierSources, 'logo-noir.svg'), 'utf8'), {
      background: PAPIER,
      fitTo: { mode: 'width', value: LARGEUR_EMAIL },
      font: { loadSystemFonts: false },
    }).render()
    sorties.set('logos/logo-email.png', pngRvb(rendu.width, rendu.height, rendu.pixels))
  }
  return sorties
}
