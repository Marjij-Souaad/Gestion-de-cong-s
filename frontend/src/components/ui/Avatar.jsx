const sizeMap = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

// Avatar réutilisable : affiche la photo de profil si elle existe,
// sinon un cercle avec les initiales (prénom + nom), à l'image de Gmail/Teams.
export default function Avatar({ photoUrl, prenom = '', nom = '', size = 'md', className = '' }) {
  const initials = `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase()
  const sizeClasses = sizeMap[size] || sizeMap.md

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={`${prenom} ${nom}`}
        className={`shrink-0 rounded-full object-cover ${sizeClasses} ${className}`}
      />
    )
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gold-100 font-semibold text-gold-600 ${sizeClasses} ${className}`}
      aria-label={`${prenom} ${nom}`}
    >
      {initials || '?'}
    </div>
  )
}
