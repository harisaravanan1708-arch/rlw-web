import { useState } from 'react'
import { art, HOTSPOTS } from '../lib/brand'
import { Credit } from './Credit'
import { StudioImage } from './StudioImage'

/** Draggable before / after split. A native range input provides mouse, touch and keyboard control. */
export function Compare({ active, value, onChange }: { active: boolean; value: number; onChange: (value: number) => void }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section id="compare" inert={!active} aria-label="Before and after craft comparison">
      <div className="compare">
        <StudioImage src={art('before-stock')} alt="Worn original front seats" />
        <StudioImage src={art('after-rlw')} alt="Diamond-quilted leather seats" style={{ clipPath: `inset(0 0 0 ${value}%)` }} />
        <span className="side-label glass left">Worn original</span>
        <span className="side-label glass right">Quilted upgrade</span>
        <i className="divider" style={{ left: `${value}%` }} />
        <input type="range" min={0} max={100} value={value} aria-label="Drag to compare before and after" onChange={(e) => onChange(Number(e.target.value))} />
        {HOTSPOTS.map((spot, i) => (
          <div key={spot.title} className={`hotspot${spot.x > 50 ? ' flip' : ''}${open === i ? ' is-open' : ''}`} style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
            <button type="button" aria-expanded={open === i} aria-label={spot.title} onClick={() => setOpen(open === i ? null : i)}>
              +
            </button>
            {open === i && (
              <p className="glass">
                <b>{spot.title}</b>
                {spot.text}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="disclaimer glass">
        <span>Reference images of two different cars, not a customer job.</span>
        <Credit photo="before-stock" />
      </div>
    </section>
  )
}
