import { FileText, Image as ImageIcon, FileSpreadsheet, File as FileIcon, Download } from 'lucide-react'

function fileMeta(nom = '') {
  const ext = nom.split('.').pop()?.toLowerCase() || ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return { Icon: ImageIcon, isImage: true }
  if (['xls', 'xlsx', 'csv'].includes(ext)) return { Icon: FileSpreadsheet, isImage: false }
  if (['doc', 'docx'].includes(ext)) return { Icon: FileText, isImage: false }
  if (ext === 'pdf') return { Icon: FileText, isImage: false }
  return { Icon: FileIcon, isImage: false }
}

// Affiche une pièce jointe dans une bulle de conversation : miniature cliquable
// pour les images, vignette avec icône + nom de fichier pour les autres formats.
export default function MessageAttachment({ attachment, mine }) {
  if (!attachment) return null
  const { Icon, isImage } = fileMeta(attachment.nom)

  if (isImage) {
    return (
      <a href={attachment.url} target="_blank" rel="noreferrer" className="mb-1.5 block overflow-hidden rounded-lg">
        <img src={attachment.url} alt={attachment.nom} className="max-h-48 w-full object-cover" />
      </a>
    )
  }

  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      download={attachment.nom}
      className={`mb-1.5 flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
        mine ? 'border-white/25 bg-white/10 hover:bg-white/15' : 'border-cream-dark bg-white hover:bg-cream/60'
      }`}
    >
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${mine ? 'bg-white/15' : 'bg-majorelle-50 text-majorelle-600'}`}>
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1 truncate font-medium">{attachment.nom}</span>
      <Download size={13} className="shrink-0 opacity-70" />
    </a>
  )
}
