export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted">
      <span className="h-7 w-7 rounded-full border-2 border-line border-t-amber animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
