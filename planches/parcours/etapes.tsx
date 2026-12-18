// Les Composants interactifs du parcours au lecteur d'écran (récit 93, ADR 0012) : pour chacun, un
// exemple en état de marche, les gestes à faire et ce qui doit s'entendre. Les mots exacts varient
// d'un lecteur à l'autre : c'est le nom, le rôle, l'état et l'ordre qui comptent.
import {
  Button,
  Checkbox,
  CheckboxGroup,
  ConfirmDialog,
  Dialog,
  Menu,
  PageHeader,
  Pagination,
  Panel,
  RadioGroup,
  SegmentedControl,
  Select,
  Sidebar,
  Status,
  StatusCounters,
  TabLinks,
  Table,
  type TableSort,
  Tabs,
  TextArea,
  TextField,
  ThemeChoice,
  Tooltip,
  toast,
  UserMenu,
} from '@katalyx/design/react'
import { Pencil, Phone, Users } from 'lucide-react'
import { useState } from 'react'

export interface Etape {
  geste: string
  attendu: string
}

export interface Composant {
  /** Le fichier de la Fiche, sans extension. */
  id: string
  nom: string
  Exemple: () => React.JSX.Element
  etapes: Etape[]
}

const attendre = (ms: number) => new Promise<void>((fin) => setTimeout(fin, ms))

const LEADS = [
  { id: 'a', societe: 'Atelier de menuiserie', ville: 'Rennes', appels: 3 },
  { id: 'b', societe: 'Cabinet comptable', ville: 'Nantes', appels: 12 },
  { id: 'c', societe: 'Agence immobilière', ville: 'Brest', appels: 1 },
]

function ExempleBouton() {
  const [charge, setCharge] = useState(false)
  return (
    <div className="flex gap-2">
      <Button
        variant="primary"
        loading={charge}
        onClick={async () => {
          setCharge(true)
          await attendre(3000)
          setCharge(false)
        }}
      >
        Enregistrer
      </Button>
      <Button icon={<Pencil />} aria-label="Modifier le lead" />
      <Button disabled>Supprimer</Button>
    </div>
  )
}

function ExempleChamp() {
  const [valeur, setValeur] = useState('')
  const [quitte, setQuitte] = useState(false)
  return (
    <TextField
      label="E-mail"
      type="email"
      required
      hint="L’adresse qui reçoit l’invitation."
      value={valeur}
      onChange={(e) => setValeur(e.target.value)}
      onBlur={() => setQuitte(true)}
      error={quitte && !valeur.includes('@') ? 'Écrivez une adresse complète.' : undefined}
    />
  )
}

function ExempleZoneDeTexte() {
  return <TextArea label="Note" hint="Visible par toute l’équipe." />
}

function ExempleListeDeChoix() {
  return (
    <Select
      label="Origine"
      placeholder="Choisir une origine"
      defaultValue=""
      options={[
        { value: 'salon', label: 'Salon' },
        { value: 'site', label: 'Site' },
        { value: 'reseau', label: 'Réseau' },
      ]}
    />
  )
}

function ExempleCaseACocher() {
  const [un, setUn] = useState(true)
  const [deux, setDeux] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <Checkbox
        label="Tout choisir"
        checked={un && deux}
        indeterminate={un !== deux}
        onChange={(e) => {
          setUn(e.target.checked)
          setDeux(e.target.checked)
        }}
      />
      <Checkbox
        label="Recevoir les rappels"
        hint="Un e-mail chaque matin."
        checked={un}
        onChange={(e) => setUn(e.target.checked)}
      />
      <Checkbox
        label="Recevoir le bilan"
        checked={deux}
        onChange={(e) => setDeux(e.target.checked)}
      />
    </div>
  )
}

function ExempleChoixUnique() {
  const [niveau, setNiveau] = useState<string>()
  const [envoye, setEnvoye] = useState(false)
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        setEnvoye(true)
      }}
    >
      <RadioGroup
        label="Votre niveau en Python"
        name="python"
        hint="Une seule réponse."
        value={niveau}
        onValueChange={setNiveau}
        error={
          envoye && !niveau
            ? 'Aucun niveau choisi : choisissez celui qui vous décrit le mieux.'
            : undefined
        }
        options={[
          { value: 'decouverte', label: 'Découverte', hint: 'Je n’ai jamais pratiqué.' },
          { value: 'pratique', label: 'Pratique' },
          { value: 'maitrise', label: 'Maîtrise', disabled: true },
          { value: 'expertise', label: 'Expertise' },
        ]}
      />
      <Button type="submit">Valider</Button>
    </form>
  )
}

function ExempleChoixMultiple() {
  const [outils, setOutils] = useState<string[]>([])
  const [envoye, setEnvoye] = useState(false)
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        setEnvoye(true)
      }}
    >
      <CheckboxGroup
        label="Les outils que vous employez"
        name="outils"
        hint="Plusieurs réponses possibles."
        value={outils}
        onValueChange={setOutils}
        error={
          envoye && outils.length === 0
            ? 'Aucun outil choisi : cochez ceux que vous employez.'
            : undefined
        }
        options={[
          { value: 'excel', label: 'Excel', hint: 'Les tableaux croisés compris.' },
          { value: 'word', label: 'Word' },
          { value: 'access', label: 'Access', disabled: true },
          { value: 'powerbi', label: 'Power BI' },
        ]}
      />
      <Button type="submit">Valider</Button>
    </form>
  )
}

function ExempleStatut() {
  return (
    <p className="m-0">
      Cabinet comptable : <Status tone="success">Rendez-vous pris</Status>
    </p>
  )
}

function ExempleFenetre() {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <Button onClick={() => setOuverte(true)}>Créer un lead</Button>
      <Dialog
        open={ouverte}
        onOpenChange={setOuverte}
        title="Nouveau lead"
        description="Il rejoint la liste ouverte."
        footer={
          <Button variant="primary" onClick={() => setOuverte(false)}>
            Créer
          </Button>
        }
      >
        <TextField label="Société" />
      </Dialog>
    </>
  )
}

function ExemplePanneau() {
  const [ouvert, setOuvert] = useState(false)
  const [appel, setAppel] = useState(true)
  return (
    <>
      <Button
        onClick={() => {
          setAppel(true)
          setOuvert(true)
        }}
      >
        Ouvrir la fiche
      </Button>
      <Panel
        modal
        open={ouvert}
        onOpenChange={setOuvert}
        title="Cabinet comptable"
        description="Nantes, lead venu du salon"
        footer={<Button>Prendre rendez-vous</Button>}
        ongoingTask={
          appel && (
            <section aria-label="Appel en cours" className="flex flex-wrap items-center gap-2">
              <Status tone="success">En ligne</Status>
              <span className="ml-auto" />
              <Button variant="danger" onClick={() => setAppel(false)}>
                Raccrocher
              </Button>
            </section>
          )
        }
      >
        <TextField label="Téléphone" type="tel" />
      </Panel>
    </>
  )
}

function ExempleConfirmation() {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOuverte(true)}>
        Supprimer la liste
      </Button>
      <ConfirmDialog
        open={ouverte}
        onOpenChange={setOuverte}
        title="Supprimer la liste ?"
        description="Ses 37 leads seront supprimés, sans retour possible."
        confirmLabel="Supprimer la liste"
        variant="danger"
        onConfirm={() => attendre(3000)}
      />
    </>
  )
}

function ExempleMenu() {
  const [archives, setArchives] = useState(false)
  return (
    <Menu
      trigger={<Button>Actions de la liste</Button>}
      items={[
        { label: 'Renommer', onSelect: () => {} },
        { label: 'Exporter', onSelect: () => {}, disabled: true },
        {
          type: 'checkbox',
          label: 'Voir les archives',
          checked: archives,
          onCheckedChange: setArchives,
        },
        { type: 'separator' },
        { label: 'Supprimer', onSelect: () => {}, danger: true },
      ]}
    />
  )
}

function ExempleInfobulle() {
  return (
    <Tooltip content="Modifier le lead">
      <Button icon={<Pencil />} aria-label="Modifier le lead" />
    </Tooltip>
  )
}

function ExempleOnglets() {
  return (
    <Tabs
      label="Fiche du lead"
      items={[
        {
          value: 'infos',
          label: 'Informations',
          content: <p className="m-0">Rennes, 12 salariés.</p>,
        },
        { value: 'histo', label: 'Historique', content: <p className="m-0">Trois appels.</p> },
        { value: 'notes', label: 'Notes', content: <p className="m-0">Aucune note.</p> },
      ]}
    />
  )
}

function ExempleOngletsAAdresses() {
  // Les vues changent l'ancre de la page : la vue courante suit l'adresse, comme dans un Support.
  const [vue, setVue] = useState('seances')
  const VUES = [
    { id: 'infos', label: 'Informations' },
    { id: 'seances', label: 'Séances' },
    { id: 'stagiaires', label: 'Stagiaires' },
  ]
  return (
    <TabLinks
      label="Vues de la session"
      renderLink={({ href, ...props }) => (
        <a
          href={href}
          {...props}
          onClick={(e) => {
            e.preventDefault()
            setVue(href.slice(1))
          }}
        />
      )}
      links={VUES.map((v) => ({ label: v.label, href: `#${v.id}`, current: v.id === vue }))}
    />
  )
}

function ExempleChoixSegmente() {
  return (
    <SegmentedControl
      label="Période"
      defaultValue="semaine"
      options={[
        { value: 'jour', label: 'Jour' },
        { value: 'semaine', label: 'Semaine' },
        { value: 'mois', label: 'Mois' },
      ]}
    />
  )
}

function ExempleCompteurs() {
  const [statut, setStatut] = useState<string | null>(null)
  return (
    <StatusCounters
      label="Filtrer par statut"
      value={statut}
      onValueChange={setStatut}
      items={[
        { value: 'a-rappeler', label: 'À rappeler', count: 12, tone: 'warning' },
        { value: 'rdv', label: 'Rendez-vous pris', count: 37, tone: 'success' },
      ]}
    />
  )
}

function ExempleTable() {
  const [tri, setTri] = useState<TableSort>({ key: 'societe', direction: 'ascending' })
  const [choisis, setChoisis] = useState<string[]>([])
  const [ouvert, setOuvert] = useState<string | null>(null)
  const lignes = [...LEADS].sort((a, b) => {
    const ordre =
      tri.key === 'appels' ? a.appels - b.appels : a.societe.localeCompare(b.societe, 'fr')
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  const lead = LEADS.find((l) => l.id === ouvert)
  return (
    <>
      <Table
        caption="Leads de la campagne"
        columns={[
          { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
          { key: 'ville', header: 'Ville', cell: (l) => l.ville },
          { key: 'appels', header: 'Appels', cell: (l) => l.appels, numeric: true, sortable: true },
        ]}
        rows={lignes}
        rowKey={(l) => l.id}
        sort={tri}
        onSortChange={setTri}
        activeRowKey={ouvert}
        onRowClick={(l) => setOuvert(l.id)}
        selection={{
          selected: choisis,
          onChange: setChoisis,
          rowLabel: (l) => `Choisir ${l.societe}`,
        }}
      />
      <Panel
        modal
        open={lead !== undefined}
        onOpenChange={() => setOuvert(null)}
        title={lead?.societe ?? ''}
        description={lead?.ville}
      />
    </>
  )
}

/** La Table empilée (#75) : un cadre de 360 px, sous le seuil de 48rem. */
function ExempleTableEmpilee() {
  const [tri, setTri] = useState<TableSort>({ key: 'societe', direction: 'ascending' })
  const [choisis, setChoisis] = useState<string[]>([])
  const [ouvert, setOuvert] = useState<string | null>(null)
  const lignes = [...LEADS].sort((a, b) => {
    const ordre =
      tri.key === 'appels' ? a.appels - b.appels : a.societe.localeCompare(b.societe, 'fr')
    return tri.direction === 'ascending' ? ordre : -ordre
  })
  const lead = LEADS.find((l) => l.id === ouvert)
  return (
    <div className="max-w-[360px]">
      <Table
        stacked
        caption="Leads de la campagne"
        columns={[
          { key: 'societe', header: 'Société', cell: (l) => l.societe, sortable: true },
          { key: 'ville', header: 'Ville', cell: (l) => l.ville },
          { key: 'appels', header: 'Appels', cell: (l) => l.appels, numeric: true, sortable: true },
          {
            key: 'actions',
            header: 'Actions',
            actions: true,
            cell: (l) => (
              <Button
                size="sm"
                icon={<Phone />}
                aria-label={`Appeler ${l.societe}`}
                onClick={() => toast.success(`Appel de ${l.societe}`)}
              >
                Appeler
              </Button>
            ),
          },
        ]}
        rows={lignes}
        rowKey={(l) => l.id}
        sort={tri}
        onSortChange={setTri}
        activeRowKey={ouvert}
        onRowClick={(l) => setOuvert(l.id)}
        selection={{
          selected: choisis,
          onChange: setChoisis,
          rowLabel: (l) => `Choisir ${l.societe}`,
        }}
      />
      <Panel
        modal
        open={lead !== undefined}
        onOpenChange={() => setOuvert(null)}
        title={lead?.societe ?? ''}
        description={lead?.ville}
      />
    </div>
  )
}

function ExemplePagination() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pageCount={8} onPageChange={setPage} />
}

function ExempleBarreLaterale() {
  return (
    <div className="max-w-[240px]">
      <Sidebar
        brand="Prospection"
        label="Navigation de l’exemple"
        sections={[
          {
            links: [
              { label: 'Leads', href: '#barre-laterale', icon: <Users />, current: true },
              { label: 'Rappels', href: '#barre-laterale', icon: <Phone />, count: 4 },
            ],
          },
        ]}
      />
    </div>
  )
}

function ExempleMenuUtilisateur() {
  return (
    <div className="max-w-[280px]">
      <UserMenu
        appearance="surface"
        name="Compte de démonstration"
        detail="Équipe commerciale"
        onSignOut={() => {}}
      />
    </div>
  )
}

function ExempleEnTete() {
  return (
    <PageHeader
      title="Leads du salon"
      description="Importés le 12 décembre."
      breadcrumb={[{ label: 'Listes', href: '#en-tete-de-page' }, { label: 'Leads du salon' }]}
      actions={<Button>Importer</Button>}
    />
  )
}

function ExempleTheme() {
  return (
    <div className="max-w-[320px]">
      <ThemeChoice />
    </div>
  )
}

function ExempleAnnonce() {
  return <Button onClick={() => toast.success('Lead enregistré')}>Enregistrer et annoncer</Button>
}

export const COMPOSANTS: Composant[] = [
  {
    id: 'bouton',
    nom: 'Bouton',
    Exemple: ExempleBouton,
    etapes: [
      { geste: 'Tab jusqu’à « Enregistrer ».', attendu: '« Enregistrer, bouton ».' },
      {
        geste: 'Entrée, puis attendre trois secondes.',
        attendu: 'Le chargement est annoncé ; le focus reste sur le bouton.',
      },
      { geste: 'Tab.', attendu: '« Modifier le lead, bouton » : le bouton sans texte a un nom.' },
      { geste: 'Tab.', attendu: 'Le bouton désactivé « Supprimer » est sauté.' },
    ],
  },
  {
    id: 'champ',
    nom: 'Champ',
    Exemple: ExempleChamp,
    etapes: [
      {
        geste: 'Tab jusqu’au champ.',
        attendu:
          '« E-mail », champ de saisie, obligatoire, puis l’aide « L’adresse qui reçoit l’invitation ».',
      },
      {
        geste: 'Écrire « abc », Tab, puis Maj+Tab pour revenir.',
        attendu: 'Le champ est dit non valide, avec l’erreur « Écrivez une adresse complète ».',
      },
    ],
  },
  {
    id: 'zone-de-texte',
    nom: 'Zone de texte',
    Exemple: ExempleZoneDeTexte,
    etapes: [
      {
        geste: 'Tab jusqu’à la zone.',
        attendu:
          '« Note », zone de texte sur plusieurs lignes, puis l’aide « Visible par toute l’équipe ».',
      },
    ],
  },
  {
    id: 'liste-de-choix',
    nom: 'Liste de choix',
    Exemple: ExempleListeDeChoix,
    etapes: [
      {
        geste: 'Tab jusqu’à la liste.',
        attendu: '« Origine », liste déroulante, et la valeur « Choisir une origine ».',
      },
      {
        geste: 'Bas, deux fois.',
        attendu: 'Chaque valeur est annoncée : « Salon », puis « Site ».',
      },
    ],
  },
  {
    id: 'case-a-cocher',
    nom: 'Case à cocher',
    Exemple: ExempleCaseACocher,
    etapes: [
      {
        geste: 'Tab jusqu’à « Tout choisir ».',
        attendu: '« Tout choisir », case à cocher, partiellement cochée.',
      },
      {
        geste: 'Tab.',
        attendu: '« Recevoir les rappels », cochée, puis l’aide « Un e-mail chaque matin ».',
      },
      { geste: 'Espace.', attendu: 'Le nouvel état : non cochée.' },
    ],
  },
  {
    id: 'choix-unique',
    nom: 'Choix unique',
    Exemple: ExempleChoixUnique,
    etapes: [
      {
        geste: 'Tab jusqu’à « Valider », Entrée, puis Maj+Tab pour revenir dans le groupe.',
        attendu:
          'Le groupe « Votre niveau en Python », son aide « Une seule réponse » et l’erreur « Aucun niveau choisi… », puis « Expertise », bouton radio, non coché, non valide, avec sa position dans le groupe.',
      },
      {
        geste: 'Haut.',
        attendu:
          '« Pratique », bouton radio, coché : la flèche coche en sautant « Maîtrise », désactivée. Il n’est plus dit non valide.',
      },
      {
        geste: 'Haut.',
        attendu: '« Découverte », coché, puis son aide « Je n’ai jamais pratiqué ».',
      },
      {
        geste: 'Tab.',
        attendu:
          'Le focus sort du groupe, sans passer par les autres options : « Valider, bouton ».',
      },
    ],
  },
  {
    id: 'choix-multiple',
    nom: 'Choix multiple',
    Exemple: ExempleChoixMultiple,
    etapes: [
      {
        geste: 'Tab jusqu’à « Valider », Entrée, puis Maj+Tab pour revenir dans le groupe.',
        attendu:
          'Le groupe « Les outils que vous employez », son aide « Plusieurs réponses possibles » et l’erreur « Aucun outil choisi… », puis « Power BI », case à cocher, non cochée, non valide.',
      },
      {
        geste: 'Espace.',
        attendu: '« Power BI », coché. L’erreur disparaît : la case n’est plus dite non valide.',
      },
      {
        geste: 'Maj+Tab.',
        attendu: '« Word », case à cocher, non cochée : le focus saute « Access », désactivée.',
      },
      {
        geste: 'Maj+Tab.',
        attendu:
          '« Excel », case à cocher, non cochée, puis son aide « Les tableaux croisés compris ».',
      },
    ],
  },
  {
    id: 'statut',
    nom: 'Statut',
    Exemple: ExempleStatut,
    etapes: [
      {
        geste: 'Lire la ligne (flèche Bas en mode lecture).',
        attendu: '« Cabinet comptable : Rendez-vous pris ». Le carré de couleur n’est pas lu.',
      },
    ],
  },
  {
    id: 'fenetre',
    nom: 'Fenêtre',
    Exemple: ExempleFenetre,
    etapes: [
      {
        geste: 'Tab jusqu’à « Créer un lead », Entrée.',
        attendu:
          'Boîte de dialogue « Nouveau lead », sa description, puis le champ « Société », qui a le focus.',
      },
      {
        geste: 'Tab, plusieurs fois.',
        attendu: 'Le focus reste dans la Fenêtre : rien de la page derrière n’est lu.',
      },
      {
        geste: 'Échap.',
        attendu: 'La Fenêtre se ferme ; « Créer un lead, bouton » reprend le focus.',
      },
    ],
  },
  {
    id: 'panneau',
    nom: 'Panneau',
    Exemple: ExemplePanneau,
    etapes: [
      {
        geste: 'Tab jusqu’à « Ouvrir la fiche », Entrée.',
        attendu:
          'Boîte de dialogue « Cabinet comptable », sa description, puis le champ « Téléphone ».',
      },
      {
        geste: 'Tab jusqu’à « Raccrocher ».',
        attendu: 'La région « Appel en cours » est annoncée, puis « Raccrocher, bouton ».',
      },
      {
        geste: 'Entrée.',
        attendu:
          'L’appel se termine : le lecteur revient au Panneau « Cabinet comptable », pas au début de la page.',
      },
      { geste: 'Échap.', attendu: '« Ouvrir la fiche, bouton » reprend le focus.' },
    ],
  },
  {
    id: 'confirmation',
    nom: 'Confirmation',
    Exemple: ExempleConfirmation,
    etapes: [
      {
        geste: 'Tab jusqu’à « Supprimer la liste », Entrée.',
        attendu:
          'Alerte « Supprimer la liste ? », puis la conséquence : « Ses 37 leads seront supprimés… ». Le focus est sur « Annuler ».',
      },
      {
        geste: 'Tab jusqu’au bouton de confirmation, Entrée, puis Échap tout de suite.',
        attendu: 'Le chargement est annoncé. Échap ne ferme rien pendant l’action.',
      },
      {
        geste: 'Attendre trois secondes.',
        attendu: 'La Confirmation se ferme ; le focus revient sur « Supprimer la liste ».',
      },
    ],
  },
  {
    id: 'menu',
    nom: 'Menu',
    Exemple: ExempleMenu,
    etapes: [
      {
        geste: 'Tab jusqu’à « Actions de la liste ».',
        attendu: 'Bouton qui ouvre un menu, réduit.',
      },
      {
        geste: 'Entrée, puis Bas pour tout parcourir.',
        attendu:
          '« Renommer » ; « Exporter », indisponible ; « Voir les archives », case à cocher non cochée ; « Supprimer ».',
      },
      { geste: 'Échap.', attendu: 'Le Menu se ferme, son bouton reprend le focus.' },
    ],
  },
  {
    id: 'infobulle',
    nom: 'Infobulle',
    Exemple: ExempleInfobulle,
    etapes: [
      {
        geste: 'Tab jusqu’au bouton crayon.',
        attendu:
          '« Modifier le lead, bouton ». La bulle s’affiche ; son texte n’a pas à être relu.',
      },
      { geste: 'Échap.', attendu: 'La bulle disparaît, le focus ne bouge pas.' },
    ],
  },
  {
    id: 'onglets',
    nom: 'Onglets',
    Exemple: ExempleOnglets,
    etapes: [
      {
        geste: 'Tab jusqu’aux onglets.',
        attendu:
          'Liste d’onglets « Fiche du lead » ; « Informations », onglet sélectionné, 1 sur 3.',
      },
      { geste: 'Droite.', attendu: '« Historique », onglet sélectionné, 2 sur 3.' },
      { geste: 'Tab.', attendu: 'Le panneau « Historique », et son contenu : « Trois appels ».' },
    ],
  },
  {
    id: 'onglets-a-adresses',
    nom: 'Onglets à adresses',
    Exemple: ExempleOngletsAAdresses,
    etapes: [
      {
        geste: 'Tab jusqu’aux onglets.',
        attendu:
          'Navigation « Vues de la session » ; liste de 3 éléments ; « Informations », lien. Ni onglet ni liste d’onglets.',
      },
      { geste: 'Tab.', attendu: '« Séances », lien, page courante.' },
      {
        geste: 'Tab, puis Entrée.',
        attendu: '« Stagiaires », lien ; après Entrée, il devient la page courante.',
      },
    ],
  },
  {
    id: 'choix-segmente',
    nom: 'Choix segmenté',
    Exemple: ExempleChoixSegmente,
    etapes: [
      {
        geste: 'Tab jusqu’au groupe.',
        attendu: 'Groupe « Période » ; « Semaine », bouton radio coché, 2 sur 3.',
      },
      { geste: 'Droite.', attendu: '« Mois », coché.' },
      { geste: 'Tab.', attendu: 'Le focus sort du groupe, sans passer par les autres segments.' },
    ],
  },
  {
    id: 'compteurs-de-statut',
    nom: 'Compteurs de statut',
    Exemple: ExempleCompteurs,
    etapes: [
      {
        geste: 'Tab jusqu’au premier compteur.',
        attendu: 'Groupe « Filtrer par statut » ; « 12 À rappeler », bouton bascule, non enfoncé.',
      },
      { geste: 'Entrée.', attendu: 'Le bouton est dit enfoncé.' },
    ],
  },
  {
    id: 'table',
    nom: 'Table',
    Exemple: ExempleTable,
    etapes: [
      {
        geste: 'Entrer dans la Table en mode lecture (T).',
        attendu: 'Tableau « Leads de la campagne », avec son nombre de lignes et de colonnes.',
      },
      {
        geste: 'Tab jusqu’à « Société », Entrée.',
        attendu: 'Bouton de tri ; le tri de la colonne passe de croissant à décroissant.',
      },
      {
        geste: 'Tab jusqu’à une case, Espace.',
        attendu: '« Choisir Cabinet comptable » (ou la société de la ligne), cochée.',
      },
      {
        geste: 'Tab jusqu’au nom de la société, Entrée, puis Échap.',
        attendu:
          'La fiche s’ouvre avec son titre ; à la fermeture, le focus revient sur la société.',
      },
      {
        geste: 'Cliquer à la souris sur une ville, puis Échap.',
        attendu: 'Le focus revient sur la société de cette ligne (correctif #68).',
      },
    ],
  },
  {
    id: 'table-empilee',
    nom: 'Table empilée',
    Exemple: ExempleTableEmpilee,
    etapes: [
      {
        geste: 'Entrer dans la Table en mode lecture (T).',
        attendu:
          'Tableau « Leads de la campagne », avec 4 lignes et 5 colonnes : l’affichage en blocs ne l’a pas effacé.',
      },
      {
        geste: 'Parcourir la première ligne de cellule en cellule (Ctrl+Alt+Droite).',
        attendu:
          'Chaque valeur annoncée une fois, avec l’en-tête de sa colonne (« Ville, Brest ») : le libellé affiché n’est pas lu en double.',
      },
      {
        geste: 'Tab jusqu’à « Société », Entrée.',
        attendu: 'Bouton de tri ; le tri de la colonne passe de croissant à décroissant.',
      },
      {
        geste: 'Maj+Tab jusqu’à la case « tout », Espace.',
        attendu: '« Sélectionner toutes les lignes », cochée ; puis chaque case de ligne cochée.',
      },
      {
        geste: 'Tab jusqu’au nom d’une société, Entrée, puis Échap.',
        attendu:
          'La fiche s’ouvre avec son titre ; à la fermeture, le focus revient sur la société.',
      },
      {
        geste: 'Tab jusqu’à « Appeler » d’une ligne, Entrée.',
        attendu:
          '« Appeler Agence immobilière, bouton » (ou la société de la ligne) ; l’appel est annoncé, la fiche ne s’ouvre pas.',
      },
    ],
  },
  {
    id: 'pagination',
    nom: 'Pagination',
    Exemple: ExemplePagination,
    etapes: [
      {
        geste: 'Tab dans la Pagination.',
        attendu: 'Une navigation nommée ; la page 1 est dite « page actuelle ».',
      },
      {
        geste: 'Tab jusqu’à « page suivante », Entrée.',
        attendu: 'La page 2 devient la page actuelle ; le focus n’est pas perdu.',
      },
    ],
  },
  {
    id: 'barre-laterale',
    nom: 'Barre latérale',
    Exemple: ExempleBarreLaterale,
    etapes: [
      {
        geste: 'Tab jusqu’au premier lien (fenêtre large).',
        attendu: 'Navigation de l’exemple ; « Leads », lien, page actuelle.',
      },
      { geste: 'Tab.', attendu: '« Rappels », lien, avec son compte : 4.' },
      {
        geste: 'Réduire la fenêtre à la largeur d’un téléphone, ouvrir le menu, puis Échap.',
        attendu:
          'Le bouton d’ouverture a un nom ; les liens s’ouvrent dans une boîte de dialogue ; le bouton reprend le focus.',
      },
    ],
  },
  {
    id: 'menu-de-l-utilisateur',
    nom: 'Menu de l’utilisateur',
    Exemple: ExempleMenuUtilisateur,
    etapes: [
      {
        geste: 'Tab jusqu’au bouton.',
        attendu: '« Compte de démonstration, Équipe commerciale », bouton, réduit.',
      },
      {
        geste: 'Entrée, puis Tab.',
        attendu:
          'Le bouton est dit développé ; le focus entre dans le panneau (Thème, puis « Se déconnecter »).',
      },
      { geste: 'Échap.', attendu: 'Le panneau se ferme, le bouton reprend le focus.' },
    ],
  },
  {
    id: 'en-tete-de-page',
    nom: 'En-tête de page',
    Exemple: ExempleEnTete,
    etapes: [
      {
        geste: 'Titre suivant (H) jusqu’à « Leads du salon ».',
        attendu: '« Leads du salon », titre de niveau 1.',
      },
      {
        geste: 'Tab dans le fil d’Ariane.',
        attendu:
          'Une navigation « Fil d’Ariane » ; « Listes », lien. La page en cours n’est pas un lien.',
      },
    ],
  },
  {
    id: 'choix-du-theme',
    nom: 'Choix du thème',
    Exemple: ExempleTheme,
    etapes: [
      {
        geste: 'Tab jusqu’au groupe, puis Droite.',
        attendu:
          'Groupe « Thème » ; le choix courant, puis le suivant, coché. La page change de thème.',
      },
    ],
  },
  {
    id: 'annonce',
    nom: 'Annonce',
    Exemple: ExempleAnnonce,
    etapes: [
      {
        geste: 'Tab jusqu’au bouton, Entrée.',
        attendu: '« Lead enregistré » est lu sans que le focus quitte le bouton.',
      },
    ],
  },
]
