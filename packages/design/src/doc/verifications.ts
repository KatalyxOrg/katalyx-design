// Les treize vérifications Floor de `katalyx-doc` (ADR 0010, amendé par les ADR 0012 et 0015, puis
// par #89), dans l'ordre de l'ADR. Aucune option ne les contourne. Onze se font dans la page, avant
// l'impression ; la 7 et la 8 lisent le PDF, et ne sont lancées que si les onze autres passent.
//
// Chaque faute porte l'identifiant de la règle Floor qu'elle enfreint, celui des `regles.md` de la
// doc (vérificateur « chaîne »).

export type Etat = 'ok' | 'echec' | 'non-lancee'

/** L'endroit du document en cause, pour le montrer sans relire le message. */
export interface Passage {
  /** Un chemin lisible jusqu'à l'élément : `body > main > p:nth-of-type(2)`, ou `section#id > …`. */
  chemin: string
  /**
   * Le texte autour de la faute, sans les guillemets du message : `…faite ✓ hier.` Absent quand la
   * faute tient à l'élément lui-même (une image sans `alt`, un schéma sans nom).
   */
  extrait?: string
}

export interface Faute {
  /** L'identifiant de la règle Floor, par exemple `glyphe-absent`. */
  regle: string
  /** Ce qui ne va pas et où : un agent doit pouvoir corriger sans chercher. */
  message: string
  /**
   * Le passage en cause, quand la faute en a un ; le message le cite déjà. Absent pour une faute
   * du document entier (`lang`, requête réseau, polices et format du PDF).
   */
  passage?: Passage
}

export interface Verification {
  numero: number
  nom: string
  etat: Etat
  fautes: Faute[]
}

export const VERIFICATIONS = [
  { numero: 1, nom: 'polices chargées et du design system' },
  {
    numero: 2,
    nom: 'caractères couverts par Bricolage Grotesque, Schibsted Grotesk ou JetBrains Mono',
  },
  { numero: 3, nom: 'pages de taille fixe sans débordement' },
  { numero: 4, nom: 'images lisibles' },
  { numero: 5, nom: 'aucune requête vers le réseau' },
  { numero: 6, nom: 'aucun marqueur [À compléter]' },
  { numero: 7, nom: 'polices du PDF (pdffonts)' },
  { numero: 8, nom: 'format des pages du PDF' },
  { numero: 9, nom: 'alt des images, nom accessible des schémas, accord des logos de clients' },
  { numero: 10, nom: 'lang du document' },
  { numero: 11, nom: 'typographie française' },
  { numero: 12, nom: 'mots interdits' },
  { numero: 13, nom: 'titres de diapositive courts' },
] as const

/** Le bilan des treize, à partir des fautes relevées par numéro ; une absente est non lancée. */
export function bilan(fautes: Map<number, Faute[]>): Verification[] {
  return VERIFICATIONS.map(({ numero, nom }) => {
    const relevees = fautes.get(numero)
    if (relevees === undefined) return { numero, nom, etat: 'non-lancee', fautes: [] }
    return { numero, nom, etat: relevees.length === 0 ? 'ok' : 'echec', fautes: relevees }
  })
}
