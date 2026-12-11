/**
 * Page-wide surface treatment: a fixed film-grain layer and architectural 1px column hairlines
 * aligned to the content grid. Purely decorative, never intercepts input.
 */
export function Atmosphere() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[80] opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[5]">
        <div className="mx-auto grid h-full max-w-7xl grid-cols-2 px-5 md:grid-cols-4 md:px-8">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-full border-l border-[rgba(244,244,245,0.08)] ${i >= 2 ? 'hidden md:block' : ''} ${
                i === 3 ? 'md:border-r' : ''
              } ${i === 1 ? 'border-r md:border-r-0' : ''}`}
            />
          ))}
        </div>
      </div>
    </>
  )
}
