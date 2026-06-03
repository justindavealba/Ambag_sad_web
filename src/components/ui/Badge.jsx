export default function Badge({ children, color = 'ink', className = '' }) {
  const map = {
    ink: 'bg-ink/8 text-ink',
    amber: 'bg-amber-soft text-amber-dark',
    teal: 'bg-teal-soft text-teal-dark',
    green: 'bg-[#0E6B62]/12 text-teal-dark',
    red: 'bg-[#C0392B]/12 text-[#A93226]',
    muted: 'bg-line/60 text-muted',
  }
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${map[color]} ${className}`}>
      {children}
    </span>
  )
}
