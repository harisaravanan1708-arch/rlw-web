/** The dark circular exhibition platform under the car. Positioned inside a box that has the car image's proportions. */
export function Turntable({ left = 49, top = 74, width = 100 }: { left?: number; top?: number; width?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, aspectRatio: '100 / 15' }}>
      <div className="absolute left-0 top-1/2 w-full origin-center" style={{ aspectRatio: '1', transform: 'translateY(-50%) scaleY(0.15)' }}>
        <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 50% 42%, #232830 0%, #14171c 58%, #0b0d10 100%)', boxShadow: '0 0 0 2px rgba(200,205,212,0.35), 0 0 120px 40px rgba(255,255,255,0.07)' }} />
        <div className="absolute inset-[3%] rounded-full border border-chrome/30" />
        <div
          className="absolute inset-[6%] rounded-full opacity-70"
          style={{
            background: 'repeating-conic-gradient(from 0deg, rgba(200,205,212,0.55) 0 0.35deg, transparent 0.35deg 5deg)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 88%, #000 89%, #000 96%, transparent 97%)',
            maskImage: 'radial-gradient(circle, transparent 88%, #000 89%, #000 96%, transparent 97%)',
            animation: 'turn 90s linear infinite',
          }}
        />
      </div>
    </div>
  )
}
