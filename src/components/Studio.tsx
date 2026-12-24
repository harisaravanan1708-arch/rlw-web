import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEFAULT_SPEC, PARTS, describeSpec, vehicleOf, type PartChoice, type PartId, type Spec, type VehicleId } from '../data/configurator'
import { useEnquiry } from '../lib/enquiry-context'
import { gsap, ScrollTrigger, scrollToY } from '../lib/motion'
import { CarStage } from './CarStage'
import { PartPanel } from './PartPanel'

export function Studio() {
  const [spec, setSpec] = useState<Spec>(DEFAULT_SPEC)
  const [focus, setFocus] = useState<PartId | null>(null)
  const { openEnquiry } = useEnquiry()

  const section = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const focusRef = useRef<PartId | null>(null)
  const lock = useRef(false)
  focusRef.current = focus

  // Desktop: the section pins and scroll scrubs through the five zones. Elsewhere the zones are click or tap only.
  useLayoutEffect(() => {
    const el = section.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (min-height: 760px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 0.8 * PARTS.length)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (lock.current) return
          const idx = Math.min(PARTS.length, Math.floor(self.progress * (PARTS.length + 1))) - 1
          const next = idx < 0 ? null : PARTS[idx].id
          if (next !== focusRef.current) setFocus(next)
        },
      })
      trigger.current = st
      return () => {
        st.kill()
        trigger.current = null
      }
    })
    return () => mm.revert()
  }, [])

  const choose = useCallback((id: PartId | null) => {
    setFocus(id)
    const st = trigger.current
    if (!st) return
    const idx = id ? PARTS.findIndex((p) => p.id === id) : -1
    const span = st.end - st.start
    lock.current = true
    scrollToY(st.start + ((idx + 1.5) / (PARTS.length + 1)) * span)
    window.setTimeout(() => { lock.current = false }, 1500)
  }, [])

  useEffect(() => {
    if (!focus) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && choose(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, choose])

  const setVehicle = (vehicle: VehicleId) => setSpec((s) => ({ ...s, vehicle }))
  const setPart = (id: PartId, patch: Partial<PartChoice>) => setSpec((s) => ({ ...s, parts: { ...s.parts, [id]: { ...s.parts[id], ...patch } } }))

  const idx = focus ? PARTS.findIndex((p) => p.id === focus) + 1 : 0

  return (
    <section ref={section} id="studio" className="on-dark relative bg-obsidian">
      <div className="mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-center px-5 pb-12 pt-24 sm:px-8 lg:pb-6 lg:pt-20">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 lg:mb-4">
          <div className="max-w-2xl">
            <p className="eyebrow">The part explorer</p>
            <h2 className="mt-2 text-[clamp(1.8rem,3.6vw,3rem)] font-bold leading-[1.02] tracking-[-0.03em]">Full car, exploded by work.</h2>
          </div>
          <p className="max-w-sm text-sm text-chrome/80">
            Scroll, or pick a part. We zoom to it, keep the whole car in view, and you choose the material, colour and stitch.
            <span className="ml-2 hidden font-display text-[0.65rem] uppercase tracking-[0.28em] text-white lg:inline" aria-live="polite">
              {idx ? `Zone 0${idx} / 0${PARTS.length}` : 'Overview'}
            </span>
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)] lg:items-center">
          <CarStage spec={spec} focus={focus} onFocus={choose} />
          <PartPanel spec={spec} focus={focus} onFocus={choose} onVehicle={setVehicle} onPart={setPart} onLock={() => openEnquiry(describeSpec(spec), vehicleOf(spec).label)} />
        </div>
      </div>
    </section>
  )
}
