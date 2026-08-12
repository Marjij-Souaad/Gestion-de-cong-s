export default function GsmLogo({ size = 40, variant = 'color' }) {
  const primary = variant === 'light' ? '#FFFFFF' : '#2E3F9E'
  const accent = variant === 'light' ? '#E0B84F' : '#0E8F6E'

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="23" stroke={primary} strokeWidth="1.4" opacity="0.35" />
      <g transform="translate(24 24)">
        {[0, 45, 90, 135].map((deg) => (
          <rect key={deg} x="-16" y="-2.4" width="32" height="4.8" rx="2.4" fill={primary} transform={`rotate(${deg})`} opacity="0.9" />
        ))}
        <circle r="6.5" fill={accent} />
      </g>
    </svg>
  )
}
