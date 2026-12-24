/** RLW emblem: a stitched seat-profile mark. A UI glyph, not an illustration of a car. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="RLW logo">
      <rect width="40" height="40" rx="11" fill="#fff" />
      <path d="M13 29V12.5h8.2a5.3 5.3 0 0 1 0 10.6H13m7.5 0L27.5 29" fill="none" stroke="#0B0D10" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 33.5h23" stroke="#8b929c" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 2.6" />
    </svg>
  )
}
