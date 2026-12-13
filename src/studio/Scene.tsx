import { memo, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { PACKAGES, PAINTS, type Selection } from '../lib/brand'
import { StudioImage } from './StudioImage'
import { Swatch } from './Swatch'
import type { Step } from './stage'

interface Props {
  step: Step
  choice: Selection
  picked: boolean
  onPick: (key: 'paint' | 'pack', index: number) => void
  onCycle: (delta: number) => void
}

/** Elements whose styles the Stage owns. Memoised so re-renders never touch them. */
const Art = memo(function Art() {
  return (
    <>
      {PAINTS.map((paint) => (
        <div key={paint.name} className="paint">
          <div className="world">
            <StudioImage className="car" src={paint.side} alt={`Sports sedan in ${paint.name}, side view`} />
          </div>
        </div>
      ))}

      <div id="cabins">
        <div id="frame">
          {PACKAGES.map((pack) => (
            <div
              key={pack.code}
              className={`cabin${pack.illustration ? ' is-drawing' : ''}`}
              style={{ '--zoom': pack.zoom, '--focus': pack.focus } as CSSProperties}
            >
              <StudioImage src={pack.image} alt={`${pack.illustration ? 'Illustration' : 'Cabin detail'}: ${pack.name}`} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
})

export function Scene({ step, choice, picked, onPick, onCycle }: Props) {
  const cursor = useRef<HTMLDivElement>(null)
  const pack = PACKAGES[choice.pack]

  const onPointerMove = (e: PointerEvent) => {
    const el = cursor.current
    if (!el || e.pointerType !== 'mouse') return
    const overControl = (e.target as HTMLElement).closest('button')
    el.style.opacity = overControl ? '0' : '1'
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px) rotate(${e.clientX < window.innerWidth / 2 ? 180 : 0}deg)`
  }

  const onClick = (e: MouseEvent) => {
    if (step !== 0 || (e.target as HTMLElement).closest('button')) return
    onCycle(e.clientX < window.innerWidth / 2 ? -1 : 1)
  }

  return (
    <section
      className="scene"
      aria-label="Studio stage"
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={() => cursor.current && (cursor.current.style.opacity = '0')}
    >
      <Art />

      <div className="headline" inert={step !== 0}>
        <p>Custom car interiors</p>
        <h2>Pick your tone. We tailor the cabin.</h2>
      </div>

      <div className="ticker" inert={step !== 0}>
        <div id="ticker-track">
          {PAINTS.map((paint, i) => (
            <button
              key={paint.name}
              type="button"
              aria-pressed={choice.paint === i}
              style={{ '--paint': paint.swatch } as CSSProperties}
              onClick={() => onPick('paint', i)}
            >
              <i />
              {paint.name}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div key={`${choice.pack}-${picked}`} className="callouts">
          {pack.illustration && <span className="tag glass">Illustration</span>}
          {pack.pins.map((pin, i) => (
            <span key={pin} className={`pin glass pin-${i + 1}`}>
              <i />
              {pin}
            </span>
          ))}
        </div>
      )}

      <div className="packs" inert={step !== 1} role="group" aria-label="RLW studio packages">
        {PACKAGES.map((item, i) => (
          <button
            key={item.code}
            type="button"
            className="glass"
            aria-pressed={choice.pack === i}
            onClick={(e) => {
              onPick('pack', i)
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
            }}
          >
            <Swatch colors={item.swatch} />
            <b>
              {item.code} {item.name}
            </b>
            <small>{item.kit}</small>
          </button>
        ))}
      </div>

      <div ref={cursor} className="arrow-cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M4 12h15M13 5l7 7-7 7" />
        </svg>
      </div>
    </section>
  )
}
