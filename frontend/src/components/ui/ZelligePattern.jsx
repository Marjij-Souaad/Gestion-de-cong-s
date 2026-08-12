// Motif inspiré du zellige marocain (étoile à 8 branches), utilisé en filigrane discret.
export default function ZelligePattern({ className = '', colorClass = 'text-majorelle-500' }) {
  return (
    <svg
      className={`${className} ${colorClass}`}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern id="zellige" width="50" height="50" patternUnits="userSpaceOnUse">
          <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.5">
            <path d="M25 2 L35 12 L48 12 L38 22 L48 32 L35 32 L25 42 L15 32 L2 32 L12 22 L2 12 L15 12 Z" />
            <circle cx="25" cy="22" r="5" />
          </g>
        </pattern>
      </defs>
      <rect width="200" height="200" fill="url(#zellige)" />
    </svg>
  )
}
