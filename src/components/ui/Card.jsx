export default function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`bg-clay border border-line rounded-xl2 shadow-card ${className}`}
      {...props}
    >
      {children}
    </Tag>
  )
}
