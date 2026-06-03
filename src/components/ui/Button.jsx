export default function Button({
  children, variant = 'primary', size = 'md', className = '', ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[.98] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-paper focus:ring-amber'
  const variants = {
    primary: 'bg-ink text-paper hover:bg-black shadow-card',
    amber: 'bg-amber text-ink hover:bg-amber-dark hover:text-paper shadow-card',
    teal: 'bg-teal text-paper hover:bg-teal-dark shadow-card',
    outline: 'border border-line bg-transparent text-ink hover:bg-clay',
    ghost: 'text-ink hover:bg-clay',
    danger: 'border border-[#C0392B]/30 text-[#A93226] hover:bg-[#C0392B]/10',
  }
  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-base px-6 py-3',
  }
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
