import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Compare } from './studio/Compare'
import { Finish } from './studio/Finish'
import { Header } from './studio/Header'
import { Scene } from './studio/Scene'
import { Stage, type Step } from './studio/stage'
import { useStepInput } from './studio/useStepInput'
import { buildWhatsAppLink, PACKAGES, PAINTS, STUDIO, type Selection } from './lib/brand'

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))

export default function App() {
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState<Step>(0)
  const [choice, setChoice] = useState<Selection>({ paint: 0, pack: 0, car: '' })
  const [picked, setPicked] = useState(false)
  const [split, setSplit] = useState(50)
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)

  useLayoutEffect(() => {
    const created = (stage.current = new Stage(root.current!))
    return () => {
      created.destroy()
      stage.current = null
    }
  }, [])

  // Fade in once the font and the artwork are decoded. A failed image has its own fallback, and a slow
  // connection never holds the page back for more than eight seconds.
  useEffect(() => {
    let live = true
    const images = [...root.current!.querySelectorAll('img')]
    const decoded = Promise.all([document.fonts.ready, ...images.map((img) => img.decode().catch(() => undefined))])
    const timeout = new Promise((resolve) => setTimeout(resolve, 8000))
    void Promise.race([decoded, timeout]).then(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [])

  const goTo = (next: Step) => {
    setStep(next)
    stage.current?.setStep(next)
  }

  const pick = (key: 'paint' | 'pack', index: number) => {
    setChoice((c) => ({ ...c, [key]: index }))
    if (key === 'paint') return stage.current?.setPaint(index)
    setPicked(true)
    stage.current?.setPackage(index)
  }

  /** Moves within the active stage's options, stopping at the first and last. */
  const cycle = (delta: number) => {
    if (step === 2) return setSplit((v) => clamp(v + delta * 10, 100))
    if (step === 3) return
    const key = step === 0 ? 'paint' : 'pack'
    const next = clamp(choice[key] + delta, (step === 0 ? PAINTS : PACKAGES).length - 1)
    if (next !== choice[key]) pick(key, next)
  }
  useStepInput(cycle, step !== 3)

  return (
    <>
      {!ready && (
        <p className="gate" role="status">
          Preparing the studio…
        </p>
      )}
      <div ref={root} className={`studio${ready ? ' is-ready' : ''}`} data-step={step}>
        <h1 className="sr-only">{STUDIO.name}: custom car interior studio</h1>
        <Header step={step} onStep={goTo} quoteLink={buildWhatsAppLink(choice)} />
        <Scene step={step} choice={choice} picked={picked} onPick={pick} onCycle={cycle} />
        <Compare active={step === 2} value={split} onChange={setSplit} />
        <Finish active={step === 3} choice={choice} onCar={(car) => setChoice((c) => ({ ...c, car }))} />
      </div>
    </>
  )
}
