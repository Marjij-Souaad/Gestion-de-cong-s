import Card from '@/components/ui/Card'
import { Construction } from 'lucide-react'

// Utilisé pour les interfaces déjà prévues dans l'architecture (voir ARCHITECTURE.md)
// mais pas encore développées dans cette itération.
export default function PagePlaceholder({ title, description }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 p-16 text-center">
      <Construction className="text-gold-500" size={28} />
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="max-w-md text-sm text-ink-soft">{description}</p>
    </Card>
  )
}
