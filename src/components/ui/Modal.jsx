import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, children, maxW = 'max-w-md' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${maxW} bg-paper border border-line rounded-t-xl2 sm:rounded-xl2 shadow-lift animate-rise`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h3 className="font-display text-xl font-600">{title}</h3>
          <button onClick={onClose} className="text-muted hover:text-ink rounded-full p-1 hover:bg-clay transition">
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
