export default function PageShell({ children, className = '' }) {
  return (
    <div className={`page ${className}`}>
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <div className="sparkles" aria-hidden="true" />
      <div className="page-inner">{children}</div>
    </div>
  )
}
