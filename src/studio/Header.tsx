import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Step } from './stage'

const TABS = ['Exterior Tone', 'Cabin & Kits', 'Craft Compare', 'Book Studio']

/** The button leans a few pixels towards a mouse pointer. */
const magnet = {
  onPointerMove: (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`
  },
  onPointerLeave: (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.translate = '0 0'
  },
}

export function Header({ step, onStep, quoteLink }: { step: Step; onStep: (step: Step) => void; quoteLink: string }) {
  const nav = useRef<HTMLElement>(null)
  const [pill, setPill] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const measure = () => {
      const tab = nav.current?.querySelectorAll<HTMLElement>('button')[step]
      if (!tab || !nav.current) return
      setPill({ left: tab.offsetLeft, width: tab.offsetWidth })
      nav.current.scrollTo({ left: tab.offsetLeft - (nav.current.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
    }
    measure()
    void document.fonts.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [step])

  return (
    <header className="header glass">
      <span className="brand" aria-label="Raja Lining Works">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="#c8102e" />
          <path d="M11 23V8h6.5a4.6 4.6 0 0 1 0 9.2H11m6 0 5 5.8" fill="none" stroke="#fff" strokeWidth="2.6" />
          <path d="M6 27.5h20" stroke="#f3d3b4" strokeWidth="1.4" strokeDasharray="3 2.4" />
        </svg>
        <span>RAJA LINING WORKS</span>
      </span>

      <nav ref={nav} className="tabs" aria-label="Studio stages">
        <i className="tab-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
        {TABS.map((label, i) => (
          <button key={label} type="button" aria-current={step === i ? 'step' : undefined} onClick={() => onStep(i as Step)}>
            <b>0{i + 1}</b> {label}
          </button>
        ))}
      </nav>

      {step < 3 ? (
        <button type="button" className="next" onClick={() => onStep((step + 1) as Step)} {...magnet}>
          Next Step →
        </button>
      ) : (
        <a className="next" href={quoteLink} target="_blank" rel="noreferrer" {...magnet}>
          Get Quote →
        </a>
      )}
    </header>
  )
}
