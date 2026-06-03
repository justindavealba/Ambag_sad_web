export function Input({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>}
      <input
        className={`w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-ink placeholder:text-muted/70 focus:outline-none focus:border-amber focus:ring-2 focus:ring-amber/30 transition ${className}`}
        {...props}
      />
    </label>
  )
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>}
      <textarea
        rows={3}
        className={`w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-ink placeholder:text-muted/70 focus:outline-none focus:border-amber focus:ring-2 focus:ring-amber/30 transition resize-none ${className}`}
        {...props}
      />
    </label>
  )
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>}
      <select
        className={`w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-ink focus:outline-none focus:border-amber focus:ring-2 focus:ring-amber/30 transition ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  )
}
