import { useEffect, useMemo, useState } from 'react'
import { Search, Download, FileText, Image as ImageIcon, FileSpreadsheet, File as FileIcon, FolderOpen } from 'lucide-react'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDateFr } from '@/utils/dateUtils'

// Icône + couleur selon le type de fichier (déduit de l'extension).
function fileMeta(nom = '') {
  const ext = nom.split('.').pop()?.toLowerCase() || ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return { Icon: ImageIcon, color: 'bg-majorelle-50 text-majorelle-600', label: 'Image' }
  if (['xls', 'xlsx', 'csv'].includes(ext)) return { Icon: FileSpreadsheet, color: 'bg-emerald-50 text-emerald-600', label: 'Excel' }
  if (['doc', 'docx'].includes(ext)) return { Icon: FileText, color: 'bg-gold-50 text-gold-600', label: 'Word' }
  if (ext === 'pdf') return { Icon: FileText, color: 'bg-red-50 text-crimson-500', label: 'PDF' }
  return { Icon: FileIcon, color: 'bg-cream-dark text-ink-soft', label: ext.toUpperCase() || 'Fichier' }
}

function formatDate(iso) {
  if (!iso) return '—'
  return formatDateFr(iso, { mois: '2-digit' })
}

export default function DocumentsPage() {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    // Portée par rôle, conformément aux permissions demandées :
    // - Employé : uniquement ses propres échanges
    // - Chef de service : les échanges de son service + avec le RH
    // - RH : tous les échanges (employés + chefs de service)
    const call =
      user.routeRole === 'rh'
        ? api.getTousLesDocuments()
        : user.routeRole === 'chef'
          ? api.getDocumentsService(user.serviceId)
          : api.getMesDocuments(user.id)

    call
      .then((data) => { if (!cancelled) setDocuments(data || []) })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [user.id, user.routeRole, user.serviceId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return documents
    return documents.filter((d) =>
      [d.nom, d.expediteur?.nom, d.expediteur?.prenom, d.type]
        .filter(Boolean)
        .some((f) => f.toLowerCase().includes(q))
    )
  }, [documents, query])

  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-2 p-3">
        <Search size={16} className="text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un document par nom, type ou expéditeur..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </Card>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-sm text-ink-soft">Chargement des documents...</p>
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 p-16 text-center">
          <FolderOpen className="text-ink-soft/40" size={28} />
          <p className="font-display text-lg text-ink">Aucun document</p>
          <p className="max-w-md text-sm text-ink-soft">
            Les pièces jointes envoyées ou reçues dans la messagerie apparaîtront automatiquement ici.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream/60 text-ink-soft">
              <tr>
                <th className="px-5 py-3 font-medium">Document</th>
                <th className="px-5 py-3 font-medium">Expéditeur</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => {
                const { Icon, color, label } = fileMeta(doc.nom)
                return (
                  <tr key={doc.id} className="border-t border-cream-dark/60 hover:bg-cream/40">
                    <td className="flex items-center gap-3 px-5 py-3">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
                        <Icon size={16} />
                      </span>
                      <span className="truncate font-medium text-ink">{doc.nom}</span>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">
                      <span className="flex items-center gap-2">
                        <Avatar prenom={doc.expediteur?.prenom} nom={doc.expediteur?.nom} size="sm" />
                        {doc.expediteur ? `${doc.expediteur.prenom} ${doc.expediteur.nom}` : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{label}</td>
                    <td className="px-5 py-3 text-ink-soft">{formatDate(doc.dateEnvoi)}</td>
                    <td className="px-5 py-3">
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        download={doc.nom}
                        title="Télécharger"
                        className="inline-flex rounded-lg p-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600"
                      >
                        <Download size={15} />
                      </a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
