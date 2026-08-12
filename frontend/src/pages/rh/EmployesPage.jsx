import { useEffect, useMemo, useState } from 'react'
import { Search, Pencil, X, Check, CalendarRange } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import SoldesEmployeModal from '@/components/shared/SoldesEmployeModal'
import { Field, Input, Select } from '@/components/ui/Field'
import { api } from '@/utils/api'
import { roleLabel } from '@/data/navigation'
import { toRouteRole } from '@/utils/roles'

const roles = [
  { id: 'EMPLOYE', label: 'Employé' },
  { id: 'CHEF_SERVICE', label: 'Chef de service' },
  { id: 'RH', label: 'Responsable RH' },
  { id: 'ADMIN', label: 'Administrateur' },
]

export default function EmployesPage() {
  const [query, setQuery] = useState('')
  const [employes, setEmployes] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // employé en cours d'édition
  const [soldesEmploye, setSoldesEmploye] = useState(null) // employé dont on regarde les soldes

  function reload() {
    setLoading(true)
    api.getEmployes()
      .then(setEmployes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    reload()
    api.getServices().then(setServices).catch(() => setServices([]))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return employes
    return employes.filter((e) =>
      [e.nom, e.prenom, e.service?.nom, roleLabel[toRouteRole(e.role)], e.fonction].filter(Boolean).some((f) => f.toLowerCase().includes(q))
    )
  }, [employes, query])

  return (
    <div className="space-y-5">
      <Card className="flex items-center gap-2 p-3">
        <Search size={16} className="text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un employé par nom, service ou rôle..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </Card>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream/60 text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Employé</th>
              <th className="px-5 py-3 font-medium">Service</th>
              <th className="px-5 py-3 font-medium">Rôle</th>
              <th className="px-5 py-3 font-medium">Poste</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && filtered.map((emp) => (
              <tr key={emp.id} className="border-t border-cream-dark/60 hover:bg-cream/40">
                <td className="flex items-center gap-3 px-5 py-3">
                  <Avatar prenom={emp.prenom} nom={emp.nom} size="sm" />
                  <span className="font-medium text-ink">{emp.prenom} {emp.nom}</span>
                </td>
                <td className="px-5 py-3 text-ink-soft">{emp.service?.nom || '—'}</td>
                <td className="px-5 py-3 text-ink-soft">{roleLabel[toRouteRole(emp.role)]}</td>
                <td className="px-5 py-3 text-ink-soft">{emp.fonction}</td>
                <td className="px-5 py-3 text-ink-soft">{emp.email}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => setSoldesEmploye(emp)} title="Voir ses congés par année" className="rounded-lg p-1.5 text-ink-soft hover:bg-emerald-50 hover:text-emerald-600">
                      <CalendarRange size={15} />
                    </button>
                    <button onClick={() => setEditing(emp)} title="Modifier" className="rounded-lg p-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600">
                      <Pencil size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-soft">Aucun employé trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {editing && (
        <EditEmployeModal
          employe={editing}
          services={services}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload() }}
        />
      )}

      {soldesEmploye && (
        <SoldesEmployeModal employe={soldesEmploye} onClose={() => setSoldesEmploye(null)} />
      )}
    </div>
  )
}

function EditEmployeModal({ employe, services, onClose, onSaved }) {
  const [nom, setNom] = useState(employe.nom || '')
  const [prenom, setPrenom] = useState(employe.prenom || '')
  const [nomAr, setNomAr] = useState(employe.nomAr || '')
  const [prenomAr, setPrenomAr] = useState(employe.prenomAr || '')
  const [email, setEmail] = useState(employe.email || '')
  const [role, setRole] = useState(employe.role || 'EMPLOYE')
  const [serviceId, setServiceId] = useState(employe.service?.id || '')
  const [officeId, setOfficeId] = useState(employe.office?.id || '')
  const [offices, setOffices] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (serviceId) {
      api.getOfficesParService(serviceId).then(setOffices).catch(() => setOffices([]))
    } else {
      setOffices([])
    }
  }, [serviceId])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.updateEmployeAdmin(employe.id, {
        nom, prenom, nomAr, prenomAr, email, role,
        serviceId: serviceId ? Number(serviceId) : null,
        officeId: officeId || null,
      })
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm" onClick={onClose}>
      <Card className="w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">Modifier {employe.prenom} {employe.nom}</p>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
            <X size={16} />
          </button>
        </div>

        {error && <p className="mb-3 text-sm text-crimson-500">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nom">
              <Input value={nom} onChange={(e) => setNom(e.target.value)} required />
            </Field>
            <Field label="Prénom">
              <Input value={prenom} onChange={(e) => setPrenom(e.target.value)} required />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Nom (arabe)" hint="Facultatif — utilisé dans les documents officiels">
              <Input dir="rtl" value={nomAr} onChange={(e) => setNomAr(e.target.value)} placeholder="مثال: مرجي" />
            </Field>
            <Field label="Prénom (arabe)" hint="Facultatif — utilisé dans les documents officiels">
              <Input dir="rtl" value={prenomAr} onChange={(e) => setPrenomAr(e.target.value)} placeholder="مثال: سعاد" />
            </Field>
          </div>

          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Rôle">
              <Select value={role} onChange={(e) => setRole(e.target.value)}>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </Select>
            </Field>
            <Field label="Service">
              <Select value={serviceId} onChange={(e) => { setServiceId(e.target.value); setOfficeId('') }}>
                <option value="">Aucun</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
              </Select>
            </Field>
          </div>

          <Field label="Bureau" hint={!serviceId ? 'Choisissez un service d’abord' : undefined}>
            <Select value={officeId} onChange={(e) => setOfficeId(e.target.value)} disabled={!serviceId}>
              <option value="">Aucun</option>
              {offices.map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}
            </Select>
          </Field>

          <div className="flex justify-end gap-2 border-t border-cream-dark pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={saving}>
              <Check size={15} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
