// Three hands stacking inward = "ambag" (contribution / pitching in)
export default function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#1A1813" />
      <circle cx="16" cy="15" r="7" stroke="#E08A2B" strokeWidth="2.2" />
      <path d="M16 11.5v7M12.5 15h7" stroke="#F4EFE6" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
