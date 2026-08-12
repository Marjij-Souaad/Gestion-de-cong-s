import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Send, Search, Paperclip, X, FileText } from 'lucide-react'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import MessageAttachment from '@/components/shared/MessageAttachment'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'

// Formats acceptés pour les pièces jointes de la messagerie : PDF, images, Word, Excel.
const ACCEPTED_ATTACHMENTS = '.pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx'
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024 // 10 Mo

export default function MessageriePage({ role = 'employe' }) {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [annuaire, setAnnuaire] = useState([])
  const [messages, setMessages] = useState([])
  const [activeId, setActiveId] = useState(searchParams.get('employe') ? Number(searchParams.get('employe')) : null)
  const [draft, setDraft] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [convSearch, setConvSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    Promise.all([
      api.getEmployes(),
      api.getMessagesRecus(user.id),
      api.getMessagesEnvoyes(user.id),
    ])
      .then(([emp, recus, envoyes]) => {
        // Le RH peut discuter avec tout le monde (employés + chefs de service).
        // L'employé et le chef de service ne peuvent discuter qu'avec le RH.
        const seulementRH = user.routeRole === 'employe' || user.routeRole === 'chef'
        const contacts = emp.filter((e) => e.id !== user.id && (!seulementRH || e.role === 'RH'))
        setAnnuaire(contacts)

        const tousMessages = [...recus, ...envoyes]
        const messagesAutorises = seulementRH
          ? tousMessages.filter((m) => {
              const contact = m.expediteur.id === user.id ? m.destinataire : m.expediteur
              return contact.role === 'RH'
            })
          : tousMessages
        setMessages(messagesAutorises)
      })
      .catch((err) => setError(err.message || 'Impossible de charger la messagerie.'))
      .finally(() => setLoading(false))
  }, [user.id, user.routeRole])

  // Construit la liste des conversations : un contact par personne avec qui
  // au moins un message a été échangé, triée par date du dernier message.
  const conversations = useMemo(() => {
    const byContact = new Map()
    for (const m of messages) {
      const contact = m.expediteur.id === user.id ? m.destinataire : m.expediteur
      const existing = byContact.get(contact.id)
      if (!existing || new Date(m.dateEnvoi) > new Date(existing.dateEnvoi)) {
        byContact.set(contact.id, { contact, dernierMessage: m.contenu || (m.pieceJointe ? '📎 ' + m.pieceJointe.nom : ''), dateEnvoi: m.dateEnvoi })
      }
    }
    // Ajoute les collègues sans historique pour permettre de démarrer une conversation
    for (const emp of annuaire) {
      if (!byContact.has(emp.id)) {
        byContact.set(emp.id, { contact: emp, dernierMessage: '', dateEnvoi: null })
      }
    }
    return [...byContact.values()].sort((a, b) => new Date(b.dateEnvoi || 0) - new Date(a.dateEnvoi || 0))
  }, [messages, annuaire, user.id])

  const filteredConversations = useMemo(() => {
    const q = convSearch.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter((c) =>
      [c.contact.nom, c.contact.prenom, c.contact.service?.nom, c.contact.fonction]
        .filter(Boolean)
        .some((f) => f.toLowerCase().includes(q))
    )
  }, [conversations, convSearch])

  const active = conversations.find((c) => c.contact.id === activeId) || filteredConversations[0]

  useEffect(() => {
    if (!activeId && filteredConversations[0]) setActiveId(filteredConversations[0].contact.id)
  }, [filteredConversations, activeId])

  const thread = useMemo(() => {
    if (!active) return []
    return messages
      .filter((m) => m.expediteur.id === active.contact.id || m.destinataire.id === active.contact.id)
      .sort((a, b) => new Date(a.dateEnvoi) - new Date(b.dateEnvoi))
  }, [messages, active])

  // Marque comme lus les messages reçus non lus de la conversation ouverte,
  // et prévient la barre latérale de rafraîchir son badge immédiatement.
  useEffect(() => {
    if (!active) return
    const nonLus = thread.filter((m) => m.destinataire.id === user.id && !m.lu)
    if (nonLus.length === 0) return

    Promise.all(nonLus.map((m) => api.marquerMessageLu(m.id)))
      .then(() => {
        setMessages((prev) => prev.map((m) =>
          nonLus.some((nl) => nl.id === m.id) ? { ...m, lu: true } : m
        ))
        window.dispatchEvent(new Event('gsm:refresh-badges'))
      })
      .catch(() => {})
  }, [active, thread, user.id])

  function handlePickFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_ATTACHMENT_SIZE) {
      setError('Le fichier dépasse la taille maximale autorisée (10 Mo).')
      return
    }
    setError('')
    setAttachment(file)
  }

  async function send() {
    if ((!draft.trim() && !attachment) || !active) return
    setSending(true)
    setError('')
    try {
      const msg = attachment
        ? await api.sendMessageWithAttachment(user.id, active.contact.id, draft, attachment)
        : await api.sendMessage(user.id, active.contact.id, draft)
      setMessages((m) => [...m, msg])
      setDraft('')
      setAttachment(null)
    } catch (err) {
      setError(err.message || "Erreur lors de l'envoi du message.")
    } finally {
      setSending(false)
    }
  }

  function heureMessage(iso) {
    if (!iso) return ''
    return new Date(iso).toLocaleString('fr-FR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
  }

  if (loading) return <Card className="flex h-[calc(100vh-160px)] items-center justify-center p-0 text-ink-soft">Chargement...</Card>

  if (error && messages.length === 0 && annuaire.length === 0) {
    return (
      <Card className="flex h-[calc(100vh-160px)] flex-col items-center justify-center gap-2 p-0 text-center">
        <p className="text-sm text-crimson-500">{error}</p>
        <p className="text-xs text-ink-soft">Essayez de vous reconnecter, ou réessayez dans un instant.</p>
      </Card>
    )
  }

  return (
    <Card className="flex h-[calc(100vh-160px)] overflow-hidden p-0">
      {/* Liste des conversations */}
      <div className="flex w-80 shrink-0 flex-col border-r border-cream-dark">
        <div className="border-b border-cream-dark p-4">
          <p className="mb-2 font-display text-base text-ink">Messagerie</p>
          <div className="flex items-center gap-2 rounded-lg border border-cream-dark bg-cream/40 px-3 py-2">
            <Search size={14} className="text-ink-soft" />
            <input
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
              placeholder="Rechercher par nom, service..."
              className="w-full bg-transparent text-xs text-ink placeholder:text-ink-soft/50 focus:outline-none"
            />
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {filteredConversations.map((c) => (
            <li
              key={c.contact.id}
              onClick={() => setActiveId(c.contact.id)}
              className={`cursor-pointer border-b border-cream-dark/60 px-4 py-3 text-sm hover:bg-cream-dark/30 ${active?.contact.id === c.contact.id ? 'bg-majorelle-50' : ''}`}
            >
              <div className="flex items-start gap-2.5">
                <Avatar prenom={c.contact.prenom} nom={c.contact.nom} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-ink">{c.contact.prenom} {c.contact.nom}</p>
                    {c.dateEnvoi && <span className="shrink-0 text-xs text-ink-soft">{heureMessage(c.dateEnvoi)}</span>}
                  </div>
                  <p className="truncate text-xs text-ink-soft">{c.contact.service?.nom || '—'}</p>
                  {c.dernierMessage && <p className="mt-0.5 truncate text-xs text-ink-soft">{c.dernierMessage}</p>}
                </div>
              </div>
            </li>
          ))}
          {filteredConversations.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-ink-soft">Aucune conversation trouvée.</p>
          )}
        </ul>
      </div>

      {/* Fil de discussion */}
      <div className="flex flex-1 flex-col">
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-cream-dark p-4">
              <Avatar prenom={active.contact.prenom} nom={active.contact.nom} />
              <div>
                <p className="font-medium text-ink">{active.contact.prenom} {active.contact.nom}</p>
                <p className="text-xs text-ink-soft">{active.contact.service?.nom || '—'}</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {thread.length === 0 && (
                <p className="py-8 text-center text-sm text-ink-soft">Aucun message. Démarrez la conversation !</p>
              )}
              {thread.map((m) => {
                const isMine = m.expediteur.id === user.id
                return (
                  <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm ${isMine ? 'bg-majorelle-500 text-white' : 'bg-cream-dark/60 text-ink'}`}>
                      {m.pieceJointe && <MessageAttachment attachment={m.pieceJointe} mine={isMine} />}
                      {m.contenu && <p>{m.contenu}</p>}
                      <p className={`mt-1 text-[10px] ${isMine ? 'text-majorelle-100' : 'text-ink-soft'}`}>{heureMessage(m.dateEnvoi)}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            {error && <p className="px-4 pb-1 text-xs text-crimson-500">{error}</p>}

            {attachment && (
              <div className="mx-3 mb-2 flex items-center justify-between rounded-lg border border-cream-dark bg-cream/50 px-3 py-2 text-xs">
                <span className="flex items-center gap-2 text-ink"><FileText size={14} className="text-majorelle-500" /> {attachment.name}</span>
                <button onClick={() => setAttachment(null)} className="text-ink-soft hover:text-crimson-500"><X size={14} /></button>
              </div>
            )}

            <div className="flex items-center gap-2 border-t border-cream-dark p-3">
              <input ref={fileInputRef} type="file" accept={ACCEPTED_ATTACHMENTS} onChange={handlePickFile} className="hidden" />
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Joindre un fichier (PDF, image, Word, Excel)"
                className="shrink-0 rounded-full p-2.5 text-ink-soft hover:bg-cream-dark hover:text-majorelle-600"
              >
                <Paperclip size={17} />
              </button>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
                placeholder="Écrire un message..."
                className="flex-1 rounded-full border border-cream-dark bg-cream/40 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-majorelle-100"
              />
              <button onClick={send} disabled={sending} className="rounded-full bg-majorelle-500 p-2.5 text-white hover:bg-majorelle-600 disabled:opacity-50">
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-ink-soft">
            Sélectionnez une conversation pour commencer.
          </div>
        )}
      </div>
    </Card>
  )
}
