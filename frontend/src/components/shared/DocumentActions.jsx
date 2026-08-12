import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, ChevronDown, Plane, CornerDownLeft, ClipboardList } from 'lucide-react'
import { builders } from '@/utils/documentGenerator'

const previewPathByRole = {
  employe: '/app/employe/nouvelle-demande/apercu',
  chef: '/app/chef/documents/apercu',
  rh: '/app/rh/documents/apercu',
}

const options = [
  { templateId: 'annuelle', label: 'Demande de congé annuel', Icon: ClipboardList, when: () => true },
  { templateId: 'depart', label: 'Avis de départ en congé', Icon: Plane, when: (statut) => statut === 'APPROUVEE' },
  { templateId: 'retour', label: 'Avis de retour de congé', Icon: CornerDownLeft, when: (statut) => statut === 'APPROUVEE' },
]

// Les 3 documents administratifs officiels (voir data/documentTemplates.js) sont
// disponibles pour toute demande, mais l'avis de départ et l'avis de retour ne prennent
// sens qu'une fois la demande approuvée par le Chef puis le RH.
export default function DocumentActions({ demande, employe, role = 'employe' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function generer(templateId) {
    const champs = builders[templateId](demande, employe)
    setOpen(false)
    navigate(previewPathByRole[role] || previewPathByRole.employe, { state: { templateId, champs } })
  }

  const disponibles = options.filter((o) => o.when(demande?.statut))

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        onClick={() => setOpen((v) => !v)}
        title="Générer un document"
        className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600"
      >
        <FileText size={15} />
        <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-64 overflow-hidden rounded-xl border border-cream-dark bg-white py-1 shadow-lg">
          {disponibles.map(({ templateId, label, Icon }) => (
            <button
              key={templateId}
              onClick={() => generer(templateId)}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-ink hover:bg-cream/60"
            >
              <Icon size={15} className="shrink-0 text-majorelle-500" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
