import { useId } from 'react'
import { FINISHES, type FinishId } from '../lib/brand'
import { BODY_PROFILE, GLASS_PROFILE, GROUND_Y, WHEELS, profilePath } from './canvas/carProfile'

/*
 * No-WebGL fallback: an editorial side elevation of the red sports sedan with the RLW cabin
 * visible through the glass, drawn from the same profile as the 3D shell.
 */

const S = 100 // px per world unit
const OX = 470 // x of world z = 0
const OY = 300 // y of world y = 0
const X = (z: number) => OX + z * S
const Y = (y: number) => OY - y * S

function WheelSvg({ z }: { z: number }) {
  const cx = X(z)
  const cy = Y(WHEELS.y)
  const spokes = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2)
  return (
    <g>
      <circle cx={cx} cy={cy} r={56} fill="#16171a" />
      <circle cx={cx} cy={cy} r={40} fill="#c3c8d0" />
      <circle cx={cx} cy={cy} r={34} fill="#1d2026" />
      {spokes.map((a) => (
        <line
          key={a}
          x1={cx + Math.cos(a) * 8}
          y1={cy + Math.sin(a) * 8}
          x2={cx + Math.cos(a) * 37}
          y2={cy + Math.sin(a) * 37}
          stroke="#d9dde3"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <rect x={cx + 10} y={cy - 30} width="16" height="22" rx="4" fill="#B87948" />
      <circle cx={cx} cy={cy} r={7} fill="#e5e7eb" />
    </g>
  )
}

export function CarBlueprint({ className, finish = 'cognac' }: { className?: string; finish?: FinishId }) {
  const id = useId().replace(/:/g, '')
  const f = FINISHES[finish]
  const ground = Y(GROUND_Y)
  return (
    <svg viewBox="0 0 900 440" className={className} role="img" aria-label="Red sports sedan with the RLW interior shown through the glass">
      <defs>
        <linearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8324c" />
          <stop offset="45%" stopColor="#C8102E" />
          <stop offset="100%" stopColor="#7d0a1d" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2533" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1b2533" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-glass-clip`}>
          <path d={profilePath(GLASS_PROFILE, S, OX, OY)} />
        </clipPath>
      </defs>

      {/* blueprint grid */}
      <g stroke="#0f172a" strokeOpacity="0.06">
        {Array.from({ length: 19 }, (_, i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="440" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 55} x2="900" y2={i * 55} />
        ))}
      </g>

      <ellipse cx={X(-0.35)} cy={ground + 4} rx="400" ry="22" fill={`url(#${id}-shadow)`} />
      <line x1="40" y1={ground} x2="860" y2={ground} stroke="#0f172a" strokeOpacity="0.18" />

      {/* cabin seen through the glass */}
      <g clipPath={`url(#${id}-glass-clip)`}>
        <rect x="0" y="0" width="900" height="440" fill="#e9ecf1" />
        {/* headliner */}
        <rect x={X(-0.6)} y={Y(2.06)} width={S * 1.85} height="7" rx="3" fill="#cfcac2" />
        {/* front seat: backrest + headrest (car faces left) */}
        <g transform={`rotate(-12 ${X(0.12)} ${Y(0.55)})`}>
          <rect x={X(0.02)} y={Y(1.42)} width="26" height={S * 0.9} rx="12" fill={f.leather} />
          <rect x={X(0.0)} y={Y(1.68)} width="30" height="20" rx="9" fill={f.leather} />
          <line x1={X(0.02) + 7} y1={Y(1.38)} x2={X(0.02) + 7} y2={Y(0.6)} stroke={f.stitch} strokeWidth="1.6" strokeDasharray="4 3" />
        </g>
        {/* rear bench */}
        <rect x={X(1.2)} y={Y(1.32)} width="24" height={S * 0.62} rx="10" fill={f.leather} transform={`rotate(-10 ${X(1.3)} ${Y(1)})`} />
        {/* steering wheel */}
        <ellipse cx={X(-0.88)} cy={Y(1.02)} rx="9" ry="22" fill="none" stroke="#1d2026" strokeWidth="5" transform={`rotate(-18 ${X(-0.88)} ${Y(1.02)})`} />
        <rect x={X(-1.7)} y={Y(1.12)} width={S * 0.65} height="16" rx="6" fill={f.leather} />
      </g>
      <path d={profilePath(GLASS_PROFILE, S, OX, OY)} fill={`url(#${id}-glass)`} stroke="#0f172a" strokeOpacity="0.5" strokeWidth="1.5" />
      {/* B-pillar */}
      <path d={`M${X(0.35)} ${Y(1.13)} L${X(0.3)} ${Y(2.13)}`} stroke="#0b0c0f" strokeWidth="7" />

      {/* body */}
      <path d={profilePath(BODY_PROFILE, S, OX, OY)} fill={`url(#${id}-paint)`} stroke="#5c0816" strokeOpacity="0.5" strokeWidth="1" />
      {/* shoulder highlight + door shut lines */}
      <path d={`M${X(-3.6)} ${Y(0.78)} C ${X(-1.5)} ${Y(0.88)}, ${X(1.5)} ${Y(0.92)}, ${X(3.25)} ${Y(0.92)}`} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" fill="none" />
      <path d={`M${X(-1.6)} ${Y(1.04)} L${X(-1.55)} ${Y(-0.05)} M${X(0.35)} ${Y(1.1)} L${X(0.35)} ${Y(-0.05)} M${X(1.55)} ${Y(1.12)} L${X(1.4)} ${Y(0.45)}`} stroke="#5c0816" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
      <rect x={X(-1.62)} y={Y(1.15)} width={S * 3.95} height="3" rx="1.5" fill="#e5e7eb" />
      {/* mirror, headlight halo, tail light */}
      <rect x={X(-1.62)} y={Y(1.3)} width="24" height="14" rx="5" fill="#a90d27" />
      <rect x={X(-4.18)} y={Y(0.7)} width="32" height="12" rx="5" fill="#0b0c0f" />
      <circle cx={X(-4.18) + 10} cy={Y(0.7) + 6} r="4.5" fill="none" stroke="#eef6ff" strokeWidth="2" />
      <circle cx={X(-4.18) + 22} cy={Y(0.7) + 6} r="4.5" fill="none" stroke="#eef6ff" strokeWidth="2" />
      <rect x={X(3.28)} y={Y(0.95)} width="16" height="9" rx="3" fill="#ff1f3d" />

      <WheelSvg z={WHEELS.front} />
      <WheelSvg z={WHEELS.rear} />

      {/* annotation */}
      <g fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="2" fill="#475569">
        <text x="860" y="418" textAnchor="end">RLW / CABIN SECTION</text>
        <text x="860" y="434" textAnchor="end" fill="#8a5530">{f.label.toUpperCase()}</text>
        <line x1={X(-0.1)} y1={Y(1.62)} x2={X(-0.1)} y2="70" stroke="#C8102E" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx={X(-0.1)} cy={Y(1.62)} r="4" fill="#C8102E" />
        <text x={X(-0.1) + 10} y="74" fill="#0f172a">INTERIOR · RLW SPEC</text>
      </g>
    </svg>
  )
}
