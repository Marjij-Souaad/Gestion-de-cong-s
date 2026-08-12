export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-cream-dark bg-white shadow-[0_1px_2px_rgba(30,35,51,0.04),0_8px_24px_-16px_rgba(30,35,51,0.15)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
