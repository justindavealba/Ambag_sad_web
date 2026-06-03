export default function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      {Icon && (
        <span className="mb-3 grid place-items-center h-14 w-14 rounded-full bg-clay border border-line text-muted">
          <Icon size={24} />
        </span>
      )}
      <p className="font-display text-lg font-600 text-ink">{title}</p>
      {hint && <p className="text-sm text-muted mt-1 max-w-xs">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
