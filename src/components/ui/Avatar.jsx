import { initials } from '../../lib/helpers'

export default function Avatar({ name, color = '#0E6B62', size = 36 }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full text-paper font-semibold shrink-0"
      style={{ background: color, width: size, height: size, fontSize: size * 0.38 }}
      title={name}
    >
      {initials(name)}
    </span>
  )
}
