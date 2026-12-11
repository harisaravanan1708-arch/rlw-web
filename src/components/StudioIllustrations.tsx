/**
 * Layered vector studio illustrations. Used as offline / error fallbacks for photography
 * and the WebGL stage, so a broken image or missing GPU never shows an empty box.
 */
import { useId } from 'react'

type SvgProps = { className?: string }

/* ------------------------------------------------------------------ */
/* Hero / WebGL fallback: sculptural bucket seat                       */
/* ------------------------------------------------------------------ */
export function SeatIllustration({ className }: SvgProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 600 640" className={className} role="img" aria-label="Bespoke quilted bucket seat">
      <defs>
        <radialGradient id={`${id}-halo`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#B87948" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#123D32" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-leather`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8683d" />
          <stop offset="55%" stopColor="#7a4527" />
          <stop offset="100%" stopColor="#3d2213" />
        </linearGradient>
        <linearGradient id={`${id}-bolster`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2a1a10" />
          <stop offset="50%" stopColor="#5a3420" />
          <stop offset="100%" stopColor="#1d120b" />
        </linearGradient>
        <linearGradient id={`${id}-rib`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6e3e22" />
          <stop offset="50%" stopColor="#c4875a" />
          <stop offset="100%" stopColor="#6e3e22" />
        </linearGradient>
      </defs>
      <ellipse cx="300" cy="300" rx="300" ry="300" fill={`url(#${id}-halo)`} />
      {/* floor disc */}
      <ellipse cx="300" cy="585" rx="230" ry="34" fill="#000" opacity="0.55" />
      <ellipse cx="300" cy="585" rx="250" ry="40" fill="none" stroke="#B87948" strokeOpacity="0.35" />
      {/* pedestal */}
      <rect x="225" y="500" width="150" height="62" rx="10" fill="#18181c" />
      <rect x="205" y="548" width="190" height="10" rx="4" fill="#3a3a40" />
      {/* backrest bolsters */}
      <path d="M150 120 Q140 330 170 470 L215 470 L210 130 Q185 100 150 120Z" fill={`url(#${id}-bolster)`} />
      <path d="M450 120 Q460 330 430 470 L385 470 L390 130 Q415 100 450 120Z" fill={`url(#${id}-bolster)`} />
      {/* backrest */}
      <path d="M200 110 Q300 80 400 110 L392 470 L208 470Z" fill={`url(#${id}-leather)`} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={226 + i * 31} y="150" width="24" height="290" rx="12" fill={`url(#${id}-rib)`} opacity="0.9" />
      ))}
      <path
        d="M214 135 Q300 112 386 135 L380 455 L220 455Z"
        fill="none"
        stroke="#e7a06a"
        strokeWidth="2"
        strokeDasharray="7 5"
      />
      {/* headrest */}
      <rect x="282" y="58" width="8" height="40" fill="#9a9aa2" />
      <rect x="310" y="58" width="8" height="40" fill="#9a9aa2" />
      <rect x="235" y="8" width="130" height="62" rx="26" fill={`url(#${id}-leather)`} />
      <rect x="245" y="17" width="110" height="44" rx="20" fill="none" stroke="#e7a06a" strokeDasharray="6 4" strokeWidth="1.5" />
      {/* cushion */}
      <path d="M150 470 Q300 440 450 470 L470 520 Q300 545 130 520Z" fill={`url(#${id}-bolster)`} />
      <path d="M200 468 Q300 452 400 468 L408 505 Q300 520 192 505Z" fill={`url(#${id}-leather)`} />
      <path d="M205 474 Q300 459 395 474" fill="none" stroke="#e7a06a" strokeDasharray="7 5" strokeWidth="2" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Before / After: cabin interior                                      */
/* ------------------------------------------------------------------ */
export function InteriorIllustration({ variant, className }: SvgProps & { variant: 'stock' | 'custom' }) {
  const id = useId().replace(/:/g, '')
  const custom = variant === 'custom'
  const seatA = custom ? '#8a4f2c' : '#3b3d42'
  const seatB = custom ? '#5a321b' : '#2b2d31'
  const rib = custom ? '#b77446' : '#45474d'
  const stitch = custom ? '#f0b07a' : 'transparent'
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={custom ? 'RLW signature custom interior illustration' : 'Factory stock interior illustration'}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={custom ? '#1b1410' : '#1b1c1f'} />
          <stop offset="100%" stopColor={custom ? '#0b0907' : '#0d0e10'} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={custom ? '#3a2a1e' : '#2c3036'} />
          <stop offset="100%" stopColor="#0d0e10" />
        </linearGradient>
        <linearGradient id={`${id}-seat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={seatA} />
          <stop offset="100%" stopColor={seatB} />
        </linearGradient>
        <pattern id={`${id}-fabric`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="transparent" />
          <circle cx="2" cy="2" r="0.9" fill="#ffffff" opacity="0.06" />
          <circle cx="6" cy="6" r="0.9" fill="#000000" opacity="0.2" />
        </pattern>
        <pattern id={`${id}-quilt`} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="34" height="34" fill="transparent" />
          <path d="M0 0H34M0 0V34" stroke="#f0b07a" strokeOpacity="0.35" strokeDasharray="4 3" />
        </pattern>
        <pattern id={`${id}-mat`} width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="46" height="46" fill={custom ? '#1a120c' : '#161719'} />
          <rect x="4" y="4" width="38" height="38" rx="4" fill={custom ? '#2a1b11' : '#1d1e21'} />
          {custom && <rect x="4" y="4" width="38" height="38" rx="4" fill="none" stroke="#b87948" strokeOpacity="0.5" />}
        </pattern>
        <radialGradient id={`${id}-amb`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#B87948" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#B87948" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-amb2`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1F6E5A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1F6E5A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="1000" fill={`url(#${id}-bg)`} />
      {/* windshield */}
      <path d="M180 60 Q800 0 1420 60 L1300 330 Q800 300 300 330Z" fill={`url(#${id}-glass)`} />
      <path d="M180 60 Q800 0 1420 60" fill="none" stroke="#000" strokeWidth="26" />
      {/* roof liner */}
      <path d="M0 0H1600V70Q800 -10 0 70Z" fill={custom ? '#24201d' : '#2a2b2e'} />
      {custom && <path d="M0 0H1600V70Q800 -10 0 70Z" fill={`url(#${id}-quilt)`} opacity="0.5" />}

      {/* dashboard */}
      <path d="M0 330 Q800 270 1600 330 L1600 470 Q800 420 0 470Z" fill={custom ? '#1d1511' : '#1f2023'} />
      <path d="M0 330 Q800 270 1600 330" fill="none" stroke={custom ? '#b87948' : '#34363b'} strokeWidth={custom ? 3 : 2} />
      {custom && (
        <>
          <ellipse cx="800" cy="350" rx="620" ry="40" fill={`url(#${id}-amb)`} />
          <path d="M120 395 Q800 345 1480 395" fill="none" stroke="#e7a06a" strokeWidth="3" strokeLinecap="round" />
          <path d="M120 395 Q800 345 1480 395" fill="none" stroke="#e7a06a" strokeWidth="14" strokeOpacity="0.18" strokeLinecap="round" />
        </>
      )}
      {/* center screen */}
      <rect x="700" y="335" width="200" height="110" rx="12" fill="#0a0a0c" stroke={custom ? '#b87948' : '#2a2b2f'} />
      <rect x="716" y="350" width="168" height="80" rx="6" fill={custom ? '#123d32' : '#15161a'} opacity="0.9" />

      {/* steering wheel */}
      <g transform="translate(470 470)">
        <circle r="150" fill="none" stroke={custom ? '#3a2416' : '#26272b'} strokeWidth="34" />
        {custom && <circle r="150" fill="none" stroke="#f0b07a" strokeWidth="1.5" strokeDasharray="6 5" />}
        <path d="M-120 20 Q0 60 120 20 L60 70 L-60 70Z" fill={custom ? '#2a1a10' : '#202125'} />
        <circle r="40" fill={custom ? '#1a120c' : '#1b1c1f'} stroke={custom ? '#b87948' : '#333'} />
      </g>

      {/* center console */}
      <path d="M700 520 L900 520 L960 1000 L640 1000Z" fill={custom ? '#17110d' : '#1a1b1e'} />
      {custom && <path d="M705 525 L640 1000" stroke="#1F6E5A" strokeWidth="3" />}
      {custom && <path d="M895 525 L960 1000" stroke="#1F6E5A" strokeWidth="3" />}
      {custom && <ellipse cx="800" cy="760" rx="220" ry="260" fill={`url(#${id}-amb2)`} opacity="0.5" />}

      {/* floor */}
      <path d="M0 860 L1600 860 L1600 1000 L0 1000Z" fill={`url(#${id}-mat)`} />

      {/* seats */}
      {[
        { x: 140 },
        { x: 1010 },
      ].map(({ x }) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {/* backrest */}
          <path d="M40 560 Q30 420 90 400 L360 400 Q420 420 410 560 L400 900 L50 900Z" fill={`url(#${id}-seat)`} />
          <path d="M40 560 Q30 420 90 400 L360 400 Q420 420 410 560 L400 900 L50 900Z" fill={`url(#${id}-fabric)`} />
          {/* bolsters */}
          <path d="M40 560 Q30 420 90 400 L110 400 L120 900 L50 900Z" fill={seatB} opacity="0.9" />
          <path d="M410 560 Q420 420 360 400 L340 400 L330 900 L400 900Z" fill={seatB} opacity="0.9" />
          {/* ribs / center panel */}
          {custom
            ? [0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={140 + i * 36} y="440" width="28" height="420" rx="14" fill={rib} opacity="0.85" />
              ))
            : <rect x="140" y="440" width="170" height="420" rx="10" fill={rib} opacity="0.5" />}
          {custom && <rect x="140" y="440" width="170" height="420" fill={`url(#${id}-quilt)`} opacity="0.6" />}
          <path
            d="M128 430 L322 430 L322 870 L128 870Z"
            fill="none"
            stroke={stitch}
            strokeWidth="2"
            strokeDasharray="8 6"
          />
          {/* headrest */}
          <rect x="135" y="290" width="180" height="90" rx="36" fill={`url(#${id}-seat)`} />
          {custom && <rect x="148" y="302" width="154" height="66" rx="28" fill="none" stroke={stitch} strokeDasharray="6 5" strokeWidth="1.5" />}
          {custom && (
            <text
              x="225"
              y="343"
              textAnchor="middle"
              fontFamily="Space Grotesk, sans-serif"
              fontWeight="700"
              fontSize="20"
              letterSpacing="4"
              fill="#f0b07a"
              opacity="0.85"
            >
              RLW
            </text>
          )}
          <rect x="185" y="380" width="10" height="22" fill="#666" />
          <rect x="255" y="380" width="10" height="22" fill="#666" />
        </g>
      ))}

      {/* door trim strip */}
      {custom && (
        <>
          <path d="M0 610 L110 600" stroke="#e7a06a" strokeWidth="4" />
          <path d="M1600 610 L1490 600" stroke="#e7a06a" strokeWidth="4" />
        </>
      )}
      {/* tonal wash */}
      <rect width="1600" height="1000" fill="#000" opacity={custom ? 0.05 : 0.18} />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Craft: leather + double stitch macro                                */
/* ------------------------------------------------------------------ */
export function StitchIllustration({ className }: SvgProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 900 1100" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Leather double-stitch detail">
      <defs>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8683d" />
          <stop offset="50%" stopColor="#7a4527" />
          <stop offset="100%" stopColor="#2a160b" />
        </linearGradient>
        <radialGradient id={`${id}-spec`} cx="35%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#ffd2a8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffd2a8" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-perf`} width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="3.2" fill="#1a0d06" opacity="0.8" />
          <circle cx="12.4" cy="12.4" r="3.2" fill="none" stroke="#e7a06a" strokeOpacity="0.25" />
        </pattern>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.25 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect width="900" height="1100" fill={`url(#${id}-l)`} />
      {/* perforated inserts between seams */}
      <path d="M0 0 H340 Q300 550 360 1100 H0Z" fill={`url(#${id}-perf)`} />
      <path d="M620 0 H900 V1100 H660 Q600 550 620 0Z" fill={`url(#${id}-perf)`} />
      {/* raised channels */}
      {[340, 620].map((x, i) => (
        <g key={x}>
          <path
            d={i === 0 ? 'M340 0 Q300 550 360 1100' : 'M620 0 Q600 550 660 1100'}
            fill="none"
            stroke="#1a0d06"
            strokeWidth="18"
            strokeOpacity="0.55"
          />
          {[-14, 14].map((o) => (
            <path
              key={o}
              d={i === 0 ? `M${340 + o} 0 Q${300 + o} 550 ${360 + o} 1100` : `M${620 + o} 0 Q${600 + o} 550 ${660 + o} 1100`}
              fill="none"
              stroke="#f0b07a"
              strokeWidth="4"
              strokeDasharray="16 10"
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}
      <rect width="900" height="1100" fill={`url(#${id}-spec)`} />
      <rect width="900" height="1100" filter={`url(#${id}-grain)`} fill="#fff" />
    </svg>
  )
}
