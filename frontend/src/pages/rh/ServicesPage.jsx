import { useEffect, useState } from 'react'
import { Building2, Users, Plus, Pencil, Trash2, X, Check, ChevronDown, ChevronUp, MapPin, Briefcase } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { Field, Input } from '@/components/ui/Field'
import { api } from '@/utils/api'
import { roleLabel } from '@/data/navigation'
import { toRouteRole } from '@/utils/roles'

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [employesParService, setEmployesParService] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [modal, setModal] = useState(null) // { mode: 'create' | 'edit', service? }
  const [deleting, setDeleting] = useState(null)

  function reload() {
    setLoading(true)
    api.getServices()
      .then(setServices)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  async function toggleExpand(service) {
    if (expanded === service.id) {
      setExpanded(null)
      return
    }
    setExpanded(service.id)
    if (!employesParService[service.id]) {
      try {
        const list = await api.getEmployesParService(service.id)
        setEmployesParService((m) => ({ ...m, [service.id]: list }))
      } catch {
        setEmployesParService((m) => ({ ...m, [service.id]: [] }))
      }
    }
  }

  async function confirmDelete(service) {
    try {
      await api.supprimerService(service.id)
      setDeleting(null)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft">
          Vue d'ensemble de l'organisation des services : effectifs, bureaux et postes de chaque employé.
        </p>
        <Button onClick={() => setModal({ mode: 'create' })}>
          <Plus size={15} /> Nouveau service
        </Button>
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}
      {loading && <p className="text-sm text-ink-soft">Chargement...</p>}

      <div className="space-y-3">
        {!loading && services.length === 0 && (
          <Card className="flex flex-col items-center gap-2 p-16 text-center">
            <Building2 className="text-ink-soft/40" size={26} />
            <p className="text-sm text-ink-soft">Aucun service enregistré pour le moment.</p>
          </Card>
        )}

        {services.map((s) => {
          const employes = employesParService[s.id]
          const isOpen = expanded === s.id
          return (
            <Card key={s.id} className="overflow-hidden p-0">
              <button
                onClick={() => toggleExpand(s)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-cream/40"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-majorelle-50 text-majorelle-600">
                    <Building2 size={19} />
                  </span>
                  <div>
                    <p className="font-display text-base text-ink">{s.nom}</p>
                    <p className="flex items-center gap-1.5 text-xs text-ink-soft">
                      <Users size={12} /> {s.nombreEmployes ?? employes?.length ?? '—'} employé(s)
                      {s.chef ? ` · Chef : ${s.chef.prenom ?? ''} ${s.chef.nom ?? s.chef}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    role="button"
                    onClick={(e) => { e.stopPropagation(); setModal({ mode: 'edit', service: s }) }}
                    title="Modifier"
                    className="rounded-lg p-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600"
                  >
                    <Pencil size={15} />
                  </span>
                  <span
                    role="button"
                    onClick={(e) => { e.stopPropagation(); setDeleting(s) }}
                    title="Supprimer"
                    className="rounded-lg p-1.5 text-ink-soft hover:bg-red-50 hover:text-crimson-500"
                  >
                    <Trash2 size={15} />
                  </span>
                  {isOpen ? <ChevronUp size={16} className="text-ink-soft" /> : <ChevronDown size={16} className="text-ink-soft" />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-cream-dark bg-cream/30 px-5 py-4">
                  {!employes && <p className="text-sm text-ink-soft">Chargement des employés...</p>}
                  {employes?.length === 0 && <p className="text-sm text-ink-soft">Aucun employé rattaché à ce service.</p>}
                  {employes?.length > 0 && (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {employes.map((e) => (
                        <div key={e.id} className="flex items-center gap-3 rounded-xl border border-cream-dark bg-white px-3.5 py-3">
                          <Avatar prenom={e.prenom} nom={e.nom} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{e.prenom} {e.nom}</p>
                            <p className="truncate text-xs text-ink-soft">{roleLabel[toRouteRole(e.role)]}</p>
                            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-soft/80">
                              {e.fonction && <span className="flex items-center gap-1"><Briefcase size={11} /> {e.fonction}</span>}
                              {e.office?.nom && <span className="flex items-center gap-1"><MapPin size={11} /> {e.office.nom}</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {modal && (
        <ServiceModal
          service={modal.service}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); reload() }}
        />
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm" onClick={() => setDeleting(null)}>
          <Card className="w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-lg text-ink">Supprimer le service ?</p>
            <p className="mt-1 text-sm text-ink-soft">
              « {deleting.nom} » sera définitivement supprimé. Cette action est irréversible.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDeleting(null)}>Annuler</Button>
              <Button variant="danger" onClick={() => confirmDelete(deleting)}>Supprimer</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function ServiceModal({ service, onClose, onSaved }) {
  const [nom, setNom] = useState(service?.nom || '')
  const [nomAr, setNomAr] = useState(service?.nomAr || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (service) {
        await api.updateService(service.id, { nom, nomAr })
      } else {
        await api.createService({ nom, nomAr })
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm" onClick={onClose}>
      <Card className="w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">{service ? 'Modifier le service' : 'Nouveau service'}</p>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark"><X size={16} /></button>
        </div>
        {error && <p className="mb-3 text-sm text-crimson-500">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nom du service">
            <Input value={nom} onChange={(e) => setNom(e.target.value)} required autoFocus />
          </Field>
          <Field label="Nom du service (arabe)" hint="Facultatif — utilisé dans les documents officiels">
            <Input dir="rtl" value={nomAr} onChange={(e) => setNomAr(e.target.value)} placeholder="مثال: الموارد البشرية" />
          </Field>
          <div className="flex justify-end gap-2 border-t border-cream-dark pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={saving}><Check size={15} /> {saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
